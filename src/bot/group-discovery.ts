import { BotContext } from "./types";
import { createMessageLink } from "../db";

// Handle group approval/rejection from callback buttons
export async function handleGroupApproval(ctx: BotContext) {
  const data = ctx.callbackQuery?.data;

  if (
    !data?.startsWith("approve_group:") &&
    !data?.startsWith("reject_group:")
  ) {
    return false;
  }

  const [action, groupIdStr] = data.split(":");
  const groupId = Number(groupIdStr);

  if (isNaN(groupId)) {
    await ctx.answerCallbackQuery("شناسه گروه نامعتبر");
    return true;
  }

  // Import here to avoid circular dependency
  const { updateManagedGroupStatus } = await import("../db");

  const newStatus = action === "approve_group" ? "allowed" : "rejected";
  const result = await updateManagedGroupStatus(groupId, newStatus);

  if (!result.success) {
    await ctx.answerCallbackQuery("خطا در بروزرسانی وضعیت گروه");
    return true;
  }

  const statusText = newStatus === "allowed" ? "تایید شد" : "رد شد";
  const emoji = newStatus === "allowed" ? "✅" : "❌";

  // Update the message
  try {
    await ctx.editMessageText(
      `${ctx.callbackQuery!.message?.text}\n\n${emoji} وضعیت: ${statusText}`,
      { reply_markup: undefined },
    );
  } catch (error) {
    console.error("Failed to update admin message:", error);
  }

  await ctx.answerCallbackQuery(`گروه ${statusText}`);
  return true;
}

// Store message reference for tracking
export async function storeAdminMessageReference(
  chatId: bigint,
  messageId: bigint,
  entityType: string,
  entityId: number,
) {
  const result = await createMessageLink({
    chatId,
    messageId,
    entityType,
    entityId,
  });

  if (!result.success) {
    console.error("Failed to store message reference:", (result as any).error);
  }
}
