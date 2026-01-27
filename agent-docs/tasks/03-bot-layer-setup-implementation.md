# Bot Layer Setup Implementation

## Overview

Set up the core bot layer with grammY bot instance, basic handlers, and message cleanup functionality for the Telegram Work Assistant Bot.

## Core Logic

Initialize the grammY bot with the token from environment variables, set up basic middleware for group access control, and implement message tracking for cleanup and delete actions.

## Relations to Code Files

- `src/bot/index.ts`: Main bot instance and setup
- `src/bot/middleware.ts`: Middleware for access control and message tracking
- `src/bot/handlers.ts`: Basic command and callback handlers
- `src/bot/types.ts`: Bot-related type definitions

## Steps

1. Create src/bot/ directory with README.md
2. Initialize grammY bot instance
3. Implement middleware for group access control
4. Set up message tracking system
5. Create basic command handlers (/start, /help)
6. Implement callback query handling
7. Add message cleanup utilities

## Checklist

- [x] Create src/bot/ directory
- [x] Create README.md for bot folder
- [x] Initialize grammY bot with token
- [x] Implement access control middleware
- [x] Set up message tracking
- [x] Create basic handlers
- [x] Add message cleanup functions
