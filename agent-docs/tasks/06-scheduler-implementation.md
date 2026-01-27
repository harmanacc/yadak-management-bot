# Scheduler Implementation

## Overview

Implement the internal polling job scheduler that runs every 30 seconds and executes due jobs.

## Core Logic

Create a scheduler that polls the Job table for due jobs, locks them before execution, runs them safely, and deletes completed jobs. Must be restart-safe.

## Relations to Code Files

- `src/scheduler/index.ts`: Main scheduler module
- `src/scheduler/jobs.ts`: Job execution logic
- `src/scheduler/types.ts`: Job-related types

## Steps

1. Create scheduler directory with README.md
2. Implement polling loop (30 second interval)
3. Add job fetching logic (runAt <= now, lockedAt null)
4. Implement job locking mechanism
5. Create job execution framework
6. Add job deletion after success
7. Handle job failures gracefully
8. Make scheduler restart-safe

## Checklist

- [x] Create scheduler directory
- [x] Implement polling loop
- [x] Add job fetching
- [x] Implement job locking
- [x] Create job execution
- [x] Add job deletion
- [x] Handle failures
- [x] Ensure restart safety
