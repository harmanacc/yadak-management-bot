import { BotContext } from "./types";
import { BOT_ADMIN_TELEGRAM_ID } from "../../config";
import {
  getAllManagedGroups,
  updateManagedGroupStatus,
  deleteManagedGroup,
  getManagedGroupByTelegramId,
  createManagedGroup,
} from "../db";
import { storeAdminMessageReference } from "./group-discovery";

// Check if user is admin
function isAdmin(userId: bigint): boolean {
  return userId.toString() === BOT_ADMIN_TELEGRAM_ID;
}

// Middleware to ensure only admin can use these commands
export async function adminOnlyMiddleware(
  ctx: BotContext,
  next: () => Promise<void>,
) {
  const user = ctx.from;

  if (!user || !isAdmin(BigInt(user.id))) {
    await ctx.reply("دسترسی غیرمجاز. این دستور فقط برای ادمین است.");
    return;
  }

  // Only allow in private chat
  if (ctx.chat?.type !== "private") {
    await ctx.reply("این دستور فقط در چت خصوصی قابل استفاده است.");
    return;
  }

  await next();
}

// /groups command - list all groups by status
export async function handleGroupsCommand(ctx: BotContext) {
  const result = await getAllManagedGroups();

  if (!result.success) {
    await ctx.reply("خطا در دریافت لیست گروه‌ها");
    return;
  }

  const groups = result.data;

  if (groups.length === 0) {
    await ctx.reply("هیچ گروهی یافت نشد.");
    return;
  }

  // Group by status
  const grouped = groups.reduce(
    (acc, group) => {
      const status = group.status;
      if (!acc[status]) acc[status] = [];
      acc[status].push(group);
      return acc;
    },
    {} as Record<string, typeof groups>,
  );

  let message = "📋 لیست گروه‌ها:\n\n";

  for (const [status, statusGroups] of Object.entries(grouped)) {
    const statusEmoji =
      {
        pending: "⏳",
        allowed: "✅",
        rejected: "❌",
      }[status] || "❓";

    const statusText =
      {
        pending: "در انتظار تایید",
        allowed: "تایید شده",
        rejected: "رد شده",
      }[status] || status;

    message += `${statusEmoji} ${statusText}:\n`;

    for (const group of statusGroups) {
      message += `  • ${group.title || "بدون نام"} (ID: ${group.id}, Telegram: ${group.telegramId})\n`;
    }
    message += "\n";
  }

  await ctx.reply(message);
}

// /allow <groupId> command
export async function handleAllowCommand(ctx: BotContext) {
  const args = ctx.message?.text?.split(" ").slice(1);
  const groupId = args?.[0];

  if (!groupId || isNaN(Number(groupId))) {
    await ctx.reply("استفاده: /allow <groupId>");
    return;
  }

  const result = await updateManagedGroupStatus(Number(groupId), "allowed");

  if (!result.success) {
    await ctx.reply("خطا در تایید گروه");
    return;
  }

  await ctx.reply(`✅ گروه ${result.data.title || "بدون نام"} تایید شد.`);
}

// /reject <groupId> command
export async function handleRejectCommand(ctx: BotContext) {
  const args = ctx.message?.text?.split(" ").slice(1);
  const groupId = args?.[0];

  if (!groupId || isNaN(Number(groupId))) {
    await ctx.reply("استفاده: /reject <groupId>");
    return;
  }

  const result = await updateManagedGroupStatus(Number(groupId), "rejected");

  if (!result.success) {
    await ctx.reply("خطا در رد گروه");
    return;
  }

  await ctx.reply(`❌ گروه ${result.data.title || "بدون نام"} رد شد.`);
}

// /remove <groupId> command
export async function handleRemoveCommand(ctx: BotContext) {
  const args = ctx.message?.text?.split(" ").slice(1);
  const groupId = args?.[0];

  if (!groupId || isNaN(Number(groupId))) {
    await ctx.reply("استفاده: /remove <groupId>");
    return;
  }

  const result = await deleteManagedGroup(Number(groupId));

  if (!result.success) {
    await ctx.reply("خطا در حذف گروه");
    return;
  }

  await ctx.reply("🗑️ گروه حذف شد.");
}

// /discover command - forward message to discover group
export async function handleDiscoverCommand(ctx: BotContext) {
  // This command expects a forwarded message from a group
  const forwardOrigin = ctx.message?.forward_origin;

  if (!forwardOrigin || forwardOrigin.type !== "chat") {
    await ctx.reply("لطفاً یک پیام از گروه را فوروارد کنید تا گروه کشف شود.");
    return;
  }

  const forwardedChat = forwardOrigin.sender_chat;

  if (
    !forwardedChat ||
    (forwardedChat.type !== "group" && forwardedChat.type !== "supergroup")
  ) {
    await ctx.reply("لطفاً یک پیام از گروه را فوروارد کنید تا گروه کشف شود.");
    return;
  }

  const groupId = BigInt(forwardedChat.id);
  const groupTitle = forwardedChat.title;

  // Check if group already exists
  const existingResult = await getManagedGroupByTelegramId(groupId);

  if (existingResult.success && existingResult.data) {
    await ctx.reply(
      `گروه "${groupTitle}" قبلاً ثبت شده است. وضعیت: ${existingResult.data.status}`,
    );
    return;
  }

  // Create pending group
  const createResult = await createManagedGroup({
    telegramId: groupId,
    title: groupTitle,
    status: "pending",
  });

  if (!createResult.success) {
    await ctx.reply("خطا در ثبت گروه جدید");
    return;
  }

  // Send approval message with buttons
  const approvalMessage = await ctx.reply(
    `گروه جدید کشف شد:\n\n📋 نام گروه: ${groupTitle}\n🆔 شناسه گروه: ${groupId}\n\nلطفاً اقدام کنید:`,
    {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "✅ تایید",
              callback_data: `approve_group:${createResult.data.id}`,
            },
            {
              text: "❌ رد",
              callback_data: `reject_group:${createResult.data.id}`,
            },
          ],
        ],
      },
    },
  );

  // Store message reference
  await storeAdminMessageReference(
    BigInt(ctx.chat!.id),
    BigInt(approvalMessage.message_id),
    "group_request",
    createResult.data.id,
  );

  await ctx.reply("✅ درخواست گروه ثبت شد و به ادمین ارسال گردید.");
}
