# Off Request Flow Implementation

## Overview

Implement the complete off-day request workflow with approval buttons and reminders.

## Core Logic

Create off request flow: collect dates and mention text, post request with approve/reject buttons, handle approvals with reminder scheduling, and send rejection messages.

## Relations to Code Files

- `src/bot/off-request.ts`: Off request handlers
- `src/bot/ui.ts`: Off request UI components
- `src/scheduler/jobs.ts`: Reminder job scheduling

## Steps

1. Create off request button and form
2. Implement date collection flow
3. Add mention text input
4. Create approval request message with buttons
5. Implement approve/reject handlers
6. Schedule reminder job for approved requests
7. Send confirmation/rejection messages

## Checklist

- [ ] Create off request UI
- [ ] Implement date collection
- [ ] Add mention text input
- [ ] Create approval message
- [ ] Implement approval handler
- [ ] Implement rejection handler
- [ ] Schedule reminder jobs
