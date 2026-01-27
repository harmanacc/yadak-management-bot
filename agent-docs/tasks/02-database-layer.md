# Database Layer Implementation

## Overview

Implement the database layer with Prisma client wrapper and all database access functions.

## Core Logic

Create a dedicated db module that wraps Prisma client and provides typed functions for all database operations on ManagedGroup, User, OffRequest, Reminder, Job, and MessageLink models.

## Relations to Code Files

- `src/db/index.ts`: Main database module with Prisma client and access functions
- `src/db/types.ts`: Type definitions for database operations
- `prisma/schema.prisma`: Database schema (already created)

## Steps

1. Create src/db/ directory with README.md
2. Initialize Prisma client in db module
3. Implement CRUD functions for ManagedGroup
4. Implement CRUD functions for User
5. Implement CRUD functions for OffRequest
6. Implement CRUD functions for Reminder
7. Implement CRUD functions for Job
8. Implement CRUD functions for MessageLink
9. Add error handling and connection management

## Checklist

- [ ] Create src/db/ directory
- [ ] Create README.md for db folder
- [ ] Initialize Prisma client wrapper
- [ ] Implement ManagedGroup functions
- [ ] Implement User functions
- [ ] Implement OffRequest functions
- [ ] Implement Reminder functions
- [ ] Implement Job functions
- [ ] Implement MessageLink functions
- [ ] Add proper error handling
