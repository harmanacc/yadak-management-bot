import { BotContext } from "./types";
import {
  getOrCreateUser,
  getManagedGroupByTelegramId,
  createManagedGroup,
  createMessageLink,
} from "../db";
import { BOT_ADMIN_TELEGRAM_ID } from "../../config";

// Ensure user exists in database
export async function ensureUserMiddleware(
  ctx: BotContext,
  next: () => Promise<void>,
) {
  const user = ctx.from;
  console.log("[Middleware] ensureUserMiddleware - user:", user?.id);

  if (!user) {
    console.log("[Middleware] No user, calling next()");
    return next();
  }

  const result = await getOrCreateUser({
    telegramId: BigInt(user.id),
    username: user.username,
    firstName: user.first_name,
  });

  if (!result.success) {
    console.error("Failed to ensure user exists:", (result as any).error);
  }

  console.log("[Middleware] User ensured, calling next()");
  return next();
}

// Group access control middleware
export async function groupAccessMiddleware(
  ctx: BotContext,
  next: () => Promise<void>,
) {
  const chat = ctx.chat;
  console.log("[Middleware] groupAccessMiddleware - chat type:", chat?.type);

  // Allow private chats
  if (chat?.type === "private") {
    console.log("[Middleware] Private chat, allowing");
    return next();
  }

  // For group chats, check if allowed
  if (chat?.type === "group" || chat?.type === "supergroup") {
    const result = await getManagedGroupByTelegramId(BigInt(chat.id));

    if (!result.success) {
      console.error("Failed to check group access:", (result as any).error);
      return; // Ignore update
    }

    const group = result.data;

    if (!group) {
      // Trigger group discovery
      await triggerGroupDiscovery(ctx);
      return; // Ignore update until approved
    }

    if (group.status !== "allowed") {
      return; // Ignore update
    }
  }

  console.log("[Middleware] Access granted, calling next()");
  return next();
}

// Delete command messages middleware
export async function deleteCommandMiddleware(
  ctx: BotContext,
  next: () => Promise<void>,
) {
  await next();

  // Delete command message if it's a command
  if (ctx.message?.text?.startsWith("/")) {
    try {
      await ctx.deleteMessage();
    } catch (error) {
      // Ignore errors if message already deleted or can't be deleted
    }
  }
}

// Message tracking middleware
export async function messageTrackingMiddleware(
  ctx: BotContext,
  next: () => Promise<void>,
) {
  await next();

  // Track bot messages for cleanup
  // Bot message tracking can be handled in handlers when messages are sent
}

// Trigger group discovery flow
async function triggerGroupDiscovery(ctx: BotContext) {
  const chat = ctx.chat;
  if (!chat || (chat.type !== "group" && chat.type !== "supergroup")) return;

  // Create pending group
  const result = await createManagedGroup({
    telegramId: BigInt(chat.id),
    title: chat.title,
    status: "pending",
  });

  if (!result.success) {
    console.error("Failed to create pending group:", (result as any).error);
    return;
  }

  // Notify admin (this would be implemented in admin module)
  // For now, just log
  console.log(`New group discovered: ${chat.title} (${chat.id})`);
}
