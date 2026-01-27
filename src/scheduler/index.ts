import { getDueJobs, lockJob, deleteJob } from "../db/index.js";
import { Job } from "../db/types.js";
import { JobExecutor, JobPayload } from "./types.js";

const POLL_INTERVAL_MS = 30_000; // 30 seconds

// Map of registered job executors
const jobExecutors: Map<string, JobExecutor> = new Map();

// Register a job executor for a specific job type
export function registerJobExecutor(type: string, executor: JobExecutor): void {
  jobExecutors.set(type, executor);
}

// Execute a single job
async function executeJob(job: Job): Promise<void> {
  const { id, type, payload } = job;

  // Get the executor for this job type
  const executor = jobExecutors.get(type);
  if (!executor) {
    console.error(`[Scheduler] No executor registered for job type: ${type}`);
    // Delete job even if no executor - it's invalid
    await deleteJob(id);
    return;
  }

  // Parse payload
  let parsedPayload: JobPayload;
  try {
    parsedPayload = JSON.parse(payload);
  } catch (error) {
    console.error(`[Scheduler] Failed to parse job payload: ${error}`);
    await deleteJob(id);
    return;
  }

  // Execute the job
  try {
    const result = await executor(parsedPayload);
    if (result.success) {
      console.log(`[Scheduler] Job ${id} (${type}) executed successfully`);
    } else {
      console.error(`[Scheduler] Job ${id} (${type}) failed: ${result.error}`);
    }
  } catch (error) {
    console.error(`[Scheduler] Job ${id} (${type}) threw error: ${error}`);
  }

  // Always delete job after execution (regardless of success)
  await deleteJob(id);
}

// Poll for and execute due jobs
async function pollAndExecuteJobs(): Promise<void> {
  try {
    const result = await getDueJobs();
    if (!result.success) {
      console.error(`[Scheduler] Failed to get due jobs: ${result.error}`);
      return;
    }

    const jobs = result.data;
    if (jobs.length === 0) {
      return;
    }

    console.log(`[Scheduler] Found ${jobs.length} due jobs`);

    for (const job of jobs) {
      // Lock the job before execution
      const lockResult = await lockJob(job.id);
      if (!lockResult.success) {
        // Another worker likely got to it first
        continue;
      }

      // Execute the job
      await executeJob(job);
    }
  } catch (error) {
    console.error(`[Scheduler] Poll error: ${error}`);
  }
}

// Main scheduler loop
let isRunning = false;
let pollTimer: ReturnType<typeof setInterval> | null = null;

export function startScheduler(): void {
  if (isRunning) {
    console.log("[Scheduler] Already running");
    return;
  }

  isRunning = true;
  console.log("[Scheduler] Starting scheduler (poll interval: 30s)");

  // Run immediately on start
  pollAndExecuteJobs();

  // Then poll every 30 seconds
  pollTimer = setInterval(pollAndExecuteJobs, POLL_INTERVAL_MS);
}

export function stopScheduler(): void {
  if (!isRunning) {
    return;
  }

  isRunning = false;
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
  console.log("[Scheduler] Scheduler stopped");
}

// Export for testing
export { pollAndExecuteJobs };
