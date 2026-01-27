# Admin Commands Implementation

## Overview

Implement admin-only commands for group management and approval workflow.

## Core Logic

Create handlers for admin commands that work only in private chat: /groups, /allow, /reject, /remove, /discover. Include group discovery flow and approval buttons.

## Relations to Code Files

- `src/bot/admin.ts`: Admin command handlers
- `src/bot/group-discovery.ts`: Group discovery and approval flow

## Steps

1. Create admin command handlers
2. Implement /groups command (list all groups by status)
3. Implement /allow, /reject, /remove commands
4. Implement /discover command with message forwarding
5. Create group discovery flow
6. Add approval/rejection button handlers
7. Store admin message references

## Checklist

- [x] Create admin handlers
- [x] Implement /groups command
- [x] Implement /allow command
- [x] Implement /reject command
- [x] Implement /remove command
- [x] Implement /discover command
- [x] Create group discovery flow
- [x] Add approval buttons
