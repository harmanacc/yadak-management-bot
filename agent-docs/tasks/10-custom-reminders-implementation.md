# Custom Reminders Implementation

## Overview

Implement custom reminder creation with date, time, and description, including scheduling and deletion.

## Core Logic

Allow users to create reminders with specific date/time and description. Schedule two jobs: one at T-2 hours and one at T. Include reminder deletion functionality.

## Relations to Code Files

- `src/bot/reminders.ts`: Reminder creation and management
- `src/bot/ui.ts`: Reminder UI components
- `src/scheduler/jobs.ts`: Reminder job scheduling

## Steps

1. Create reminder creation UI
2. Implement date/time input collection
3. Add description input
4. Schedule reminder jobs (T-2h and T)
5. Implement reminder message sending
6. Add delete reminder functionality
7. Handle job cleanup on deletion

## Checklist

- [x] Create reminder UI
- [x] Implement input collection
- [x] Schedule jobs
- [x] Send reminder messages
- [x] Implement deletion
- [x] Clean up jobs
