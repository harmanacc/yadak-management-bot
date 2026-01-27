# Main Entry Point Implementation

## Overview

Create the main application entry point that initializes all modules and starts the bot and scheduler.

## Core Logic

Set up the main index.ts file that imports and initializes the database, bot, and scheduler modules, then starts the application.

## Relations to Code Files

- `src/index.ts`: Main application entry point
- `src/config.ts`: Configuration loading

## Steps

1. Create main index.ts file
2. Import all modules
3. Initialize database connection
4. Start bot
5. Start scheduler
6. Add graceful shutdown handling

## Checklist

- [x] Create main index.ts
- [x] Import modules
- [x] Initialize database
- [x] Start bot
- [x] Start scheduler
- [x] Add shutdown handling
