import { BotContext } from "./types";
import { getOffRequestApprovalKeyboard } from "./ui";
import {
  createOffRequest,
  updateOffRequestStatus,
  createMessageLink,
} from "../db/index.js";
import { createJob } from "../db/index.js";
import { JOB_TYPE } from "../scheduler/types.js";

// Conversation states
export interface OffRequestState {
  step: "start_date" | "end_date" | "mention_text" | "confirm";
  data: {
    startDate?: Date;
    endDate?: Date;
    mentionText?: string;
  };
}

// Handle request off button
export async function handleRequestOff(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();

  const message = `
درخواست مرخصی 📅

لطفاً تاریخ شروع مرخصی را به صورت (سال/ماه/روز) وارد کنید:
مثال: 1403/05/15
  `;

  // Initialize session state if not exists
  ctx.session = ctx.session || {};

  await ctx.reply(message);
}

// Handle off request approval
export async function handleApproveOff(
  ctx: BotContext,
  requestId: number,
): Promise<void> {
  await ctx.answerCallbackQuery("درخواست تایید شد");

  // Update off request status
  const approverId = BigInt(ctx.from?.id || 0);
  const updateResult = await updateOffRequestStatus(
    requestId,
    "approved",
    approverId,
  );

  if (!updateResult.success) {
    await ctx.reply("خطا در تایید درخواست");
    return;
  }

  const offRequest = updateResult.data;

  // Send confirmation to requester
  try {
    await ctx.api.sendMessage(
      Number(offRequest.requesterId),
      "✅ درخواست مرخصی شما تایید شد",
    );
  } catch (error) {
    // Ignore if can't send to user
  }

  // Schedule reminder for 1 day before start date
  const reminderDate = new Date(offRequest.startDate);
  reminderDate.setDate(reminderDate.getDate() - 1); // 1 day before

  const jobPayload = JSON.stringify({
    offRequestId: requestId,
    chatId: offRequest.chatId,
    userId: offRequest.requesterId,
    mentionText: (offRequest as { mentionText?: string }).mentionText || "",
  });

  await createJob({
    type: JOB_TYPE.OFF_REMINDER,
    payload: jobPayload,
    runAt: reminderDate,
  });
}

// Handle off request rejection
export async function handleRejectOff(
  ctx: BotContext,
  requestId: number,
): Promise<void> {
  await ctx.answerCallbackQuery("درخواست رد شد");

  // Update off request status
  const updateResult = await updateOffRequestStatus(requestId, "rejected");

  if (!updateResult.success) {
    await ctx.reply("خطا در رد درخواست");
    return;
  }

  const offRequest = updateResult.data;

  // Send rejection message to requester
  try {
    await ctx.api.sendMessage(
      Number(offRequest.requesterId),
      "❌ درخواست مرخصی شما رد شد",
    );
  } catch (error) {
    // Ignore if can't send to user
  }
}

// Create off request and post approval message
export async function createOffRequestWithApproval(
  ctx: BotContext,
  startDate: Date,
  endDate: Date,
  mentionText: string,
): Promise<void> {
  const userId = BigInt(ctx.from?.id || 0);
  const chatId = BigInt(ctx.chat?.id || 0);

  // Create off request
  const result = await createOffRequest({
    requesterId: userId,
    chatId,
    startDate,
    endDate,
    mentionText,
    status: "pending",
  });

  if (!result.success) {
    await ctx.reply("خطا در ایجاد درخواست مرخصی");
    return;
  }

  const offRequest = result.data;

  // Create approval message
  const message = `
درخواست مرخصی 📋

کاربر: ${ctx.from?.first_name || "کاربر"}
تاریخ شروع: ${formatPersianDate(startDate)}
تاریخ پایان: ${formatPersianDate(endDate)}
توضیحات: ${mentionText || "بدون توضیحات"}
  `;

  // Send to super admin for approval
  // For now, we'll use the current chat (group) for approval
  const approvalMessage = await ctx.reply(message, {
    reply_markup: getOffRequestApprovalKeyboard(offRequest.id),
  });

  // Store message link for tracking
  await createMessageLink({
    chatId,
    messageId: BigInt(approvalMessage.message_id),
    entityType: "off_request",
    entityId: offRequest.id,
  });

  // Notify user
  await ctx.reply("درخواست مرخصی شما ثبت شد و منتظر تایید است");
}

// Helper function to format Persian date
function formatPersianDate(date: Date): string {
  const persianYear = date.getFullYear() + 621;
  const persianMonth = date.getMonth() + 1;
  const persianDay = date.getDate();
  return `${persianYear}/${persianMonth}/${persianDay}`;
}

// Parse Persian date string to Date object
export function parsePersianDate(dateStr: string): Date | null {
  const parts = dateStr.split("/");
  if (parts.length !== 3) {
    return null;
  }

  const year = parseInt(parts[0]);
  const month = parseInt(parts[1]) - 1; // JavaScript months are 0-indexed
  const day = parseInt(parts[2]);

  // Convert from Persian to Gregorian
  const gregorianYear = year - 621;
  const date = new Date(gregorianYear, month, day);

  return date;
}

// Handle text input for off request flow
export async function handleOffRequestText(ctx: BotContext): Promise<void> {
  const text = ctx.message?.text?.trim();
  if (!text) return;

  // Initialize session if needed
  ctx.session = ctx.session || {};
  ctx.session.offRequestData = ctx.session.offRequestData || {};

  const step = ctx.session.offRequestStep;
  const data = ctx.session.offRequestData;

  switch (step) {
    case "off_request_start_date":
      // Validate and store start date
      const startDate = parsePersianDate(text);
      if (!startDate || startDate < new Date()) {
        await ctx.reply(
          "❌ تاریخ نامعتبر است. لطفاً تاریخ معتبر وارد کنید (سال/ماه/روز):",
        );
        return;
      }
      data.startDate = text;

      // Ask for end date
      await ctx.reply(`✅ تاریخ شروع: ${text}

لطفاً تاریخ پایان مرخصی را وارد کنید (سال/ماه/روز):`);
      ctx.session.offRequestStep = "off_request_end_date";
      break;

    case "off_request_end_date":
      // Validate and store end date
      const endDate = parsePersianDate(text);
      if (!endDate) {
        await ctx.reply("❌ تاریخ نامعتبر است. لطفاً تاریخ معتبر وارد کنید:");
        return;
      }
      if (data.startDate) {
        const start = parsePersianDate(data.startDate);
        if (endDate < start!) {
          await ctx.reply("❌ تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد:");
          return;
        }
      }
      data.endDate = text;

      // Ask for mention text
      await ctx.reply(`✅ تاریخ پایان: ${text}

لطفاً توضیحات مرخصی را وارد کنید (اختیاری):`);
      ctx.session.offRequestStep = "off_request_mention";
      break;

    case "off_request_mention":
      // Store mention text and create request
      data.mentionText = text;

      // Create the off request
      const start = parsePersianDate(data.startDate!);
      const end = parsePersianDate(data.endDate!);

      await createOffRequestWithApproval(
        ctx,
        start!,
        end!,
        data.mentionText || "",
      );

      // Reset session
      ctx.session.offRequestStep = null;
      ctx.session.offRequestData = undefined;
      break;
  }
}
