# Scheduler Module

This module implements the internal polling job scheduler for the Telegram Work Assistant Bot.

## Overview

The scheduler polls the Job table every 30 seconds for due jobs, executes them safely, and deletes completed jobs. It is designed to be restart-safe.

## Files

- `index.ts` - Main scheduler with polling loop
- `types.ts` - Job-related type definitions
- `jobs.ts` - Job execution handlers for different job types

## Job Types

- `OFF_REMINDER` - Reminder for off requests (1 day before start date)
- `CUSTOM_REMINDER` - Custom user reminders (T-2h and T triggers)
- `DAILY_REPORT` - Daily report reminders

## Usage

Import and start the scheduler in the main entry point:

```typescript
import { startScheduler } from "./scheduler";

startScheduler();
```

## Restart Safety

The scheduler uses a locking mechanism:

1. Fetch jobs where `runAt <= now` and `lockedAt IS NULL`
2. Lock job by setting `lockedAt = now()` before execution
3. Execute job
4. Delete job after successful execution

This ensures no job is executed more than once even if the bot restarts during execution.
