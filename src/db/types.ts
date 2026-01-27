import {
  PrismaClient,
  ManagedGroup,
  User,
  OffRequest,
  Reminder,
  Job,
  MessageLink,
} from "@prisma/client";

// Re-export Prisma types for convenience
export type { ManagedGroup, User, OffRequest, Reminder, Job, MessageLink };

// Custom types for database operations
export interface CreateManagedGroupData {
  telegramId: bigint;
  title?: string;
  status?: string;
}

export interface CreateUserData {
  telegramId: bigint;
  username?: string;
  firstName?: string;
}

export interface CreateOffRequestData {
  requesterId: bigint;
  chatId: bigint;
  startDate: Date;
  endDate: Date;
  mentionText?: string;
  status?: string;
  requestMsgId?: bigint;
}

export interface CreateReminderData {
  chatId: bigint;
  creatorId: bigint;
  text: string;
  triggerAt: Date;
  fired?: boolean;
}

export interface CreateJobData {
  type: string;
  payload: string;
  runAt: Date;
}

export interface CreateMessageLinkData {
  chatId: bigint;
  messageId: bigint;
  entityType: string;
  entityId: number;
}

// Database operation result types
export type DbResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
    };

// Prisma client type
export type DatabaseClient = PrismaClient;
