// Job type constants
export const JOB_TYPE = {
  OFF_REMINDER: "OFF_REMINDER",
  CUSTOM_REMINDER: "CUSTOM_REMINDER",
  DAILY_REPORT: "DAILY_REPORT",
} as const;

export type JobType = (typeof JOB_TYPE)[keyof typeof JOB_TYPE];

// Payload interfaces for different job types
export interface OffReminderPayload {
  offRequestId: number;
  chatId: bigint;
  userId: bigint;
  mentionText: string;
}

export interface CustomReminderPayload {
  reminderId: number;
  chatId: bigint;
  creatorId: bigint;
  text: string;
  isFinal: boolean; // false for T-2h, true for T
}

export interface DailyReportPayload {
  chatId: bigint;
  userId: bigint;
}

// Union type for all job payloads
export type JobPayload =
  | OffReminderPayload
  | CustomReminderPayload
  | DailyReportPayload;

// Job execution result
export interface JobResult {
  success: boolean;
  error?: string;
}

// Job executor function type
export type JobExecutor = (payload: JobPayload) => Promise<JobResult>;

// Map of job types to executors
const jobExecutors: Map<string, JobExecutor> = new Map();

// Register a job executor for a specific job type
export function registerJobExecutor(type: string, executor: JobExecutor): void {
  jobExecutors.set(type, executor);
}

// Get a registered job executor
export function getJobExecutor(type: string): JobExecutor | undefined {
  return jobExecutors.get(type);
}
