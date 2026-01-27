# Database Layer

This directory contains the database layer implementation for the Telegram Work Assistant Bot.

## Purpose

The database layer provides a clean, typed interface to all database operations using Prisma ORM. It wraps the Prisma client and provides consistent error handling and result types.

## Files

- `index.ts`: Main database module with all CRUD operations
- `types.ts`: Type definitions for database operations and results
- `users.ts`: User-specific database functions
- `README.md`: This documentation file

## Database Models

The following models are supported:

- **ManagedGroup**: Groups managed by the bot with approval status
- **User**: Telegram users interacting with the bot
- **OffRequest**: Off-day requests with approval workflow
- **Reminder**: Custom reminders with scheduling
- **Job**: Scheduled jobs for the internal scheduler
- **MessageLink**: Links between bot messages and entities for cleanup

## Usage

Import functions from the main module:

```typescript
import { createUser, getManagedGroupByTelegramId } from "./db";
```

All functions return a `DbResult<T>` type which is either:

- `{ success: true, data: T }` on success
- `{ success: false, error: string }` on failure

## Connection Management

The module exports `connect()` and `disconnect()` functions for managing the database connection. These should be called at application startup and shutdown.

## Error Handling

All database operations include try-catch blocks and return structured error results. Check the `success` field before accessing `data`.
