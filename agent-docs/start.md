# initial note

this document is the general system prompt for the agent and how the agent should behave and what are the rules of the agent.
it is not part of a task nor a file to be edited by the agent.
you must follow the rules of the agent strictly.

this project builds a production-grade internal telegram bot with persistent storage, job scheduling, and button-driven workflows.

prioritize simplicity, reliability, and correctness over abstraction.

---

# Project Name

Telegram Work Assistant Bot

---

# Overview

This project is an internal Telegram bot used by a development organization.

The bot operates inside approved Telegram groups and provides:

- Start work and finish work announcements using buttons.
- Off-day requests with approval workflow using inline buttons.
- Automatic off-day reminder scheduling.
- Custom reminders with date, time, and description.
- Reminder deletion.
- Daily report message generation.
- Persistent scheduling that survives restarts.
- Super-admin controlled group approval system.

No external services are required. All state lives in SQLite.

---

# Tech Stack

- Language: TypeScript (Node.js)
- Telegram Library: grammY
- Database ORM: Prisma
- Database: SQLite (Docker volume)
- Scheduler: Internal polling job runner (database-backed)
- Date handling: dayjs or date-fns
- Config: dotenv

No HTTP server or web framework is used.

---

# Architecture

## Core Modules

1. Bot Layer
   - grammY bot instance
   - Handlers for commands and callback queries
   - Message cleanup and UI interactions

2. Database Layer
   - Prisma client wrapper
   - All DB access must live in a dedicated db module

3. Scheduler
   - Polls Job table every 30 seconds
   - Executes due jobs
   - Deletes completed jobs
   - Must be restart-safe

4. Message Tracking
   - Stores bot message references for cleanup and delete actions

---

To get started, follow these steps:

1.to start doing any task , you need to make a task of what you want to do. and make the proper relations to code files (without expicitly writing the code in the task file)
the task file should be bare minimum , just the core logics , the steps of the task and a checklist of steps to do which after the task is done gets checked . under the /agent-docs/tasks folder .
example of task header sections :

- Overview
- Core Logic
- Relations to Code Files
- Steps
- Checklist

2-check the task with me and confirm .
3- start doing the task .  
4- check the task list and confirm with me that the task is done .
5- i will test it myself and confirm that it is done , do not run the server yourself as it is running on my server and i will test it myself .
6- do not build the project .

to get started , always read package.json and the readme.md file . to understand the projects .
try to follow the conventions of the project .
do not create test files . ask me to test if you need to .
do not attempt to run the server yourself .

## How to create new files .

when you want to create a new file , the files should be bite sized and have one or few logic . a file should be one purpose only and if you are getting big in the file should be broken into smaller files .

# important note

under each chunk of code , big folders have a readme.md file that explains the purpose of the folder and the files inside it .and how to use or create them .
also if you make a new folder there should be a readme.md file that explains the purpose of the folder and how to use it .
like `/app/db/README.md` .

---

# Environment Variables

BOT_TOKEN=<telegram bot token>
BOT_ADMIN_TELEGRAM_ID=<telegram id of super admin>

---

# Group Access Control

Groups are stored in the ManagedGroup table.

Group statuses:

- pending
- allowed
- rejected

Rules:

- Only groups with status = allowed may use the bot.
- Pending and rejected groups are ignored by default.
- The super admin controls group approval.

---

# Group Discovery Flow

When the bot receives any update from a group that does not exist in ManagedGroup:

1. Insert group with:
   - telegramId
   - title
   - status = pending
2. Notify super admin in private chat.
3. Send approval message containing:
   - Group name
   - Group ID
   - Inline buttons: Approve / Reject
4. Store the admin message reference for tracking.

The bot ignores all interactions from the group until approved.

---

# Super Admin

The super admin is identified using BOT_ADMIN_TELEGRAM_ID.

Only the super admin may:

- Approve or reject group requests
- View all managed groups
- Manually override group status
- Remove group records

Admin commands are accepted only in private chat.

---

# Admin Commands

/private chat only

/groups  
Lists all groups grouped by status.

/allow <groupId>  
Marks a group as allowed manually.

/reject <groupId>  
Marks a group as rejected manually.

/remove <groupId>  
Deletes a group record.

/discover  
Admin may forward a message from a group. The bot extracts the group ID and proposes approval using buttons.

---

# Middleware Rules

For every incoming update:

- If update is from private chat and user is admin → allow.
- If update is from group:
  - Load ManagedGroup by telegramId.
  - If not found → trigger Group Discovery Flow.
  - If status !== allowed → ignore update.
  - If allowed → process normally.

---

# Bot Behavior Rules

## General

- Prefer inline buttons over text commands.
- Delete user command messages when possible.
- Only informational bot messages should remain in chat.
- Always validate callback payloads.
- Never crash on malformed input.

---

## Start Work Button

- Sends a formatted message including:
  - User name
  - Date
  - Time
  - Weekday
  - Remote / Office flag

---

## Finish Work Button

Same behavior as Start Work.

---

## Daily Report Button

Sends formatted Persian date string.

Example:
گزارش ۱۴۰۳/۵/۶

---

## Off Request Flow

1. User clicks Request Off.
2. Bot collects:
   - Start date
   - End date
   - Mention text (free text)
3. Bot posts a request message with inline buttons:
   - Approve
   - Reject

4. Approval:
   - Update OffRequest status to approved.
   - Record approver telegram id.
   - Schedule a Job to send reminder one day before start date.
   - Send confirmation message.

5. Rejection:
   - Update OffRequest status to rejected.
   - Send rejection message.

---

## Off Reminder

- Triggered one day before off start date.
- Mentions stored mention text.
- Message includes delete reminder button.

---

## Custom Reminder

Users may create reminders with:

- Date
- Time
- Description

Two jobs are scheduled:

- Trigger at T - 2 hours
- Trigger at T

---

## Delete Reminder

- Removes reminder record.
- Deletes any scheduled jobs.
- Deletes the reminder message.

---

# Scheduler Rules

- Poll interval: 30 seconds.
- Fetch jobs where:
  - runAt <= now
  - lockedAt is null
- Lock job before execution.
- Execute safely.
- Delete job after success.
- Never block m

---

# End of Document

```md
generator client {
provider = "prisma-client-js"
}

datasource db {
provider = "sqlite"
url = "file:./data.db"
}

model ManagedGroup {
id Int @id @default(autoincrement())
telegramId BigInt @unique
title String?
status String // pending | allowed | rejected
requestedAt DateTime @default(now())
updatedAt DateTime @updatedAt
}

model User {
id Int @id @default(autoincrement())
telegramId BigInt @unique
username String?
firstName String?
createdAt DateTime @default(now())
}

model OffRequest {
id Int @id @default(autoincrement())
requesterId BigInt
chatId BigInt
startDate DateTime
endDate DateTime
status String // pending | approved | rejected
approverId BigInt?
requestMsgId BigInt?
createdAt DateTime @default(now())
}

model Reminder {
id Int @id @default(autoincrement())
chatId BigInt
creatorId BigInt
text String
triggerAt DateTime
fired Boolean @default(false)
createdAt DateTime @default(now())
}

model Job {
id Int @id @default(autoincrement())
type String
payload String // JSON string
runAt DateTime
lockedAt DateTime?
createdAt DateTime @default(now())
}

model MessageLink {
id Int @id @default(autoincrement())
chatId BigInt
messageId BigInt
entityType String // off_request | reminder | group_request
entityId Int
createdAt DateTime @default(now())
}
```
