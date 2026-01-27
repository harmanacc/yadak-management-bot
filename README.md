# Telegram Work Assistant Bot

A production-grade internal Telegram bot with persistent storage, job scheduling, and button-driven workflows.

## Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and add your credentials:

```bash
cp .env.example .env
```

Edit `.env`:

- `BOT_TOKEN` - Telegram bot token from @BotFather
- `BOT_ADMIN_TELEGRAM_ID` - Your Telegram user ID
- `DATABASE_URL` - SQLite database path (default: `file:./dev.db`)

### 3. Setup Database

Generate Prisma client and create the database:

```bash
pnpm run db:generate
pnpm run db:push
```

Or use the combined setup command:

```bash
pnpm run setup
```

### 4. Start the Bot

```bash
# Development mode (uses ts-node)
pnpm run dev

# Production mode (requires build first)
pnpm run build
pnpm start
```

## Available Scripts

| Command                | Description                              |
| ---------------------- | ---------------------------------------- |
| `pnpm run build`       | Compile TypeScript to JavaScript         |
| `pnpm start`           | Start production bot                     |
| `pnpm run dev`         | Start bot in development mode            |
| `pnpm run db:generate` | Generate Prisma client                   |
| `pnpm run db:push`     | Push schema to database (creates tables) |
| `pnpm run db:migrate`  | Run database migrations                  |
| `pnpm run db:studio`   | Open Prisma Studio (GUI)                 |
| `pnpm run setup`       | Generate client and push database        |

## Project Structure

```
├── prisma/
│   └── schema.prisma      # Database schema
├── src/
│   ├── bot/               # Telegram bot handlers
│   │   ├── admin.ts       # Admin commands
│   │   ├── daily-report.ts # Daily report button
│   │   ├── group-discovery.ts # Group approval flow
│   │   ├── handlers.ts    # Command & callback handlers
│   │   ├── index.ts       # Bot initialization
│   │   ├── middleware.ts  # Access control middleware
│   │   ├── off-request.ts # Off request flow
│   │   ├── reminders.ts   # Custom reminders
│   │   ├── types.ts       # Bot context types
│   │   ├── ui.ts          # Inline keyboards
│   │   └── work-buttons.ts # Start/Finish work buttons
│   ├── db/                # Database layer
│   │   ├── index.ts       # Prisma client & CRUD functions
│   │   └── types.ts       # Database types
│   ├── scheduler/         # Job scheduler
│   │   ├── index.ts       # Polling scheduler
│   │   ├── jobs.ts        # Job executors
│   │   └── types.ts       # Job type definitions
│   └── index.ts           # Main entry point
├── .env.example           # Environment variables template
└── package.json           # Dependencies & scripts
```

## Features

- **Start/Finish Work** - Announce work start/finish with location (remote/office)
- **Off Requests** - Request time off with approval workflow
- **Custom Reminders** - Set reminders with date, time, and description
- **Daily Reports** - Generate Persian date reports
- **Group Management** - Admin-controlled group approval system
- **Persistent Scheduling** - Jobs survive bot restarts

## Database

Uses SQLite for persistent storage. The database file is created at the path specified in `DATABASE_URL` (default: `./dev.db`).
