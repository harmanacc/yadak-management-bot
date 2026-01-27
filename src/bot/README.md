# Bot Layer

This directory contains the core bot layer implementation for the Telegram Work Assistant Bot.

## Purpose

The bot layer handles all interactions with Telegram via the grammY framework. It includes command handlers, middleware for access control, and message management.

## Files

- `index.ts`: Main bot instance and setup
- `handlers.ts`: Command and callback query handlers
- `middleware.ts`: Middleware for access control and message management
- `types.ts`: Type definitions for bot operations
- `README.md`: This documentation file

## Architecture

### Middleware Stack

1. **ensureUserMiddleware**: Ensures user exists in database
2. **groupAccessMiddleware**: Controls access to approved groups only
3. **deleteCommandMiddleware**: Removes command messages for clean UI
4. **messageTrackingMiddleware**: Tracks bot messages for cleanup

### Command Handlers

- `/start`: Shows main menu with inline buttons
- `/help`: Displays help information

### Callback Query Handlers

Handles button clicks from inline keyboards for various bot functions.

## Group Access Control

- Private chats: Always allowed
- Group chats: Only allowed groups can interact
- Unknown groups: Trigger discovery flow and notify admin

## Message Management

- Command messages are automatically deleted
- Bot responses remain visible until explicitly cleaned up
- Message tracking enables cleanup of related messages

## Usage

Import and start the bot:

```typescript
import { startBot } from "./bot";

startBot();
```
