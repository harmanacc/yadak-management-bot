import { PrismaClient } from "@prisma/client";
import {
  CreateManagedGroupData,
  CreateUserData,
  CreateOffRequestData,
  CreateReminderData,
  CreateJobData,
  CreateMessageLinkData,
  DbResult,
  ManagedGroup,
  User,
  OffRequest,
  Reminder,
  Job,
  MessageLink,
} from "./types";

// Initialize Prisma client
const prisma = new PrismaClient({
  log: ["error", "warn"],
});

// ManagedGroup operations
export async function createManagedGroup(
  data: CreateManagedGroupData,
): Promise<DbResult<ManagedGroup>> {
  try {
    const group = await prisma.managedGroup.create({
      data: {
        telegramId: data.telegramId,
        title: data.title,
        status: data.status || "pending",
      },
    });
    return { success: true, data: group };
  } catch (error) {
    return {
      success: false,
      error: `Failed to create managed group: ${error}`,
    };
  }
}

export async function getManagedGroupByTelegramId(
  telegramId: bigint,
): Promise<DbResult<ManagedGroup | null>> {
  try {
    const group = await prisma.managedGroup.findUnique({
      where: { telegramId },
    });
    return { success: true, data: group };
  } catch (error) {
    return { success: false, error: `Failed to get managed group: ${error}` };
  }
}

export async function updateManagedGroupStatus(
  id: number,
  status: string,
): Promise<DbResult<ManagedGroup>> {
  try {
    const group = await prisma.managedGroup.update({
      where: { id },
      data: { status },
    });
    return { success: true, data: group };
  } catch (error) {
    return {
      success: false,
      error: `Failed to update managed group status: ${error}`,
    };
  }
}

export async function getAllManagedGroups(): Promise<DbResult<ManagedGroup[]>> {
  try {
    const groups = await prisma.managedGroup.findMany({
      orderBy: { requestedAt: "desc" },
    });
    return { success: true, data: groups };
  } catch (error) {
    return {
      success: false,
      error: `Failed to get all managed groups: ${error}`,
    };
  }
}

export async function deleteManagedGroup(id: number): Promise<DbResult<void>> {
  try {
    await prisma.managedGroup.delete({
      where: { id },
    });
    return { success: true, data: undefined };
  } catch (error) {
    return {
      success: false,
      error: `Failed to delete managed group: ${error}`,
    };
  }
}

// User operations
export async function createUser(
  data: CreateUserData,
): Promise<DbResult<User>> {
  try {
    const user = await prisma.user.create({
      data: {
        telegramId: data.telegramId,
        username: data.username,
        firstName: data.firstName,
      },
    });
    return { success: true, data: user };
  } catch (error) {
    return { success: false, error: `Failed to create user: ${error}` };
  }
}

export async function getUserByTelegramId(
  telegramId: bigint,
): Promise<DbResult<User | null>> {
  try {
    const user = await prisma.user.findUnique({
      where: { telegramId },
    });
    return { success: true, data: user };
  } catch (error) {
    return { success: false, error: `Failed to get user: ${error}` };
  }
}

export async function getOrCreateUser(
  data: CreateUserData,
): Promise<DbResult<User>> {
  try {
    let user = await prisma.user.findUnique({
      where: { telegramId: data.telegramId },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          telegramId: data.telegramId,
          username: data.username,
          firstName: data.firstName,
        },
      });
    }

    return { success: true, data: user };
  } catch (error) {
    return { success: false, error: `Failed to get or create user: ${error}` };
  }
}

// OffRequest operations
export async function createOffRequest(
  data: CreateOffRequestData,
): Promise<DbResult<OffRequest>> {
  try {
    const offRequest = await prisma.offRequest.create({
      data: {
        requesterId: data.requesterId,
        chatId: data.chatId,
        startDate: data.startDate,
        endDate: data.endDate,
        status: data.status || "pending",
        requestMsgId: data.requestMsgId,
      },
    });
    return { success: true, data: offRequest };
  } catch (error) {
    return { success: false, error: `Failed to create off request: ${error}` };
  }
}

export async function updateOffRequestStatus(
  id: number,
  status: string,
  approverId?: bigint,
): Promise<DbResult<OffRequest>> {
  try {
    const offRequest = await prisma.offRequest.update({
      where: { id },
      data: {
        status,
        approverId,
      },
    });
    return { success: true, data: offRequest };
  } catch (error) {
    return {
      success: false,
      error: `Failed to update off request status: ${error}`,
    };
  }
}

export async function getOffRequestById(
  id: number,
): Promise<DbResult<OffRequest | null>> {
  try {
    const offRequest = await prisma.offRequest.findUnique({
      where: { id },
    });
    return { success: true, data: offRequest };
  } catch (error) {
    return { success: false, error: `Failed to get off request: ${error}` };
  }
}

// Reminder operations
export async function createReminder(
  data: CreateReminderData,
): Promise<DbResult<Reminder>> {
  try {
    const reminder = await prisma.reminder.create({
      data: {
        chatId: data.chatId,
        creatorId: data.creatorId,
        text: data.text,
        triggerAt: data.triggerAt,
        fired: data.fired || false,
      },
    });
    return { success: true, data: reminder };
  } catch (error) {
    return { success: false, error: `Failed to create reminder: ${error}` };
  }
}

export async function getReminderById(
  id: number,
): Promise<DbResult<Reminder | null>> {
  try {
    const reminder = await prisma.reminder.findUnique({
      where: { id },
    });
    return { success: true, data: reminder };
  } catch (error) {
    return { success: false, error: `Failed to get reminder: ${error}` };
  }
}

export async function deleteReminder(id: number): Promise<DbResult<void>> {
  try {
    await prisma.reminder.delete({
      where: { id },
    });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: `Failed to delete reminder: ${error}` };
  }
}

// Job operations
export async function createJob(data: CreateJobData): Promise<DbResult<Job>> {
  try {
    const job = await prisma.job.create({
      data: {
        type: data.type,
        payload: data.payload,
        runAt: data.runAt,
      },
    });
    return { success: true, data: job };
  } catch (error) {
    return { success: false, error: `Failed to create job: ${error}` };
  }
}

export async function getDueJobs(): Promise<DbResult<Job[]>> {
  try {
    const jobs = await prisma.job.findMany({
      where: {
        runAt: {
          lte: new Date(),
        },
        lockedAt: null,
      },
      orderBy: {
        runAt: "asc",
      },
    });
    return { success: true, data: jobs };
  } catch (error) {
    return { success: false, error: `Failed to get due jobs: ${error}` };
  }
}

export async function lockJob(id: number): Promise<DbResult<Job>> {
  try {
    const job = await prisma.job.update({
      where: { id },
      data: {
        lockedAt: new Date(),
      },
    });
    return { success: true, data: job };
  } catch (error) {
    return { success: false, error: `Failed to lock job: ${error}` };
  }
}

export async function deleteJob(id: number): Promise<DbResult<void>> {
  try {
    await prisma.job.delete({
      where: { id },
    });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: `Failed to delete job: ${error}` };
  }
}

export async function getJobsByTypeAndPayload(
  type: string,
  payload: string,
): Promise<DbResult<Job[]>> {
  try {
    const jobs = await prisma.job.findMany({
      where: {
        type,
        payload,
      },
    });
    return { success: true, data: jobs };
  } catch (error) {
    return {
      success: false,
      error: `Failed to get jobs by type and payload: ${error}`,
    };
  }
}

export async function deleteJobsByTypeAndPayload(
  type: string,
  payload: string,
): Promise<DbResult<void>> {
  try {
    await prisma.job.deleteMany({
      where: {
        type,
        payload,
      },
    });
    return { success: true, data: undefined };
  } catch (error) {
    return {
      success: false,
      error: `Failed to delete jobs by type and payload: ${error}`,
    };
  }
}

// MessageLink operations
export async function createMessageLink(
  data: CreateMessageLinkData,
): Promise<DbResult<MessageLink>> {
  try {
    const messageLink = await prisma.messageLink.create({
      data: {
        chatId: data.chatId,
        messageId: data.messageId,
        entityType: data.entityType,
        entityId: data.entityId,
      },
    });
    return { success: true, data: messageLink };
  } catch (error) {
    return { success: false, error: `Failed to create message link: ${error}` };
  }
}

export async function getMessageLinksByEntity(
  entityType: string,
  entityId: number,
): Promise<DbResult<MessageLink[]>> {
  try {
    const messageLinks = await prisma.messageLink.findMany({
      where: {
        entityType,
        entityId,
      },
    });
    return { success: true, data: messageLinks };
  } catch (error) {
    return {
      success: false,
      error: `Failed to get message links by entity: ${error}`,
    };
  }
}

export async function deleteMessageLink(id: number): Promise<DbResult<void>> {
  try {
    await prisma.messageLink.delete({
      where: { id },
    });
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: `Failed to delete message link: ${error}` };
  }
}

// Database connection management
export async function connect(): Promise<void> {
  await prisma.$connect();
}

export async function disconnect(): Promise<void> {
  await prisma.$disconnect();
}

export { prisma };
