import { BotContext } from "./types";
import {
  getOffRequestApprovalKeyboard,
  getDateSelectionKeyboard,
  getDurationKeyboard,
} from "./ui";
import {
  createOffRequest,
  updateOffRequestStatus,
  createMessageLink,
} from "../db/index";
import { createJob } from "../db/index";
import { JOB_TYPE } from "../scheduler/types";

// Handle request off button - shows date selection
export async function handleRequestOff(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();

  const message = `
درخواست مرخصی 📅

لطفاً تاریخ شروع مرخصی را انتخاب کنید:
  `;

  // Initialize session state
  ctx.session = ctx.session || {};
  ctx.session.offRequestStep = "select_date";
  ctx.session.offRequestData = {};

  // Show date selection for next 21 days
  const startDate = new Date();
  await ctx.reply(message, {
    reply_markup: getDateSelectionKeyboard(startDate),
  });
}

// Handle date selection for off request
export async function handleOffDateSelection(
  ctx: BotContext,
  dateStr: string,
): Promise<void> {
  await ctx.answerCallbackQuery();

  // Parse the selected date
  const parts = dateStr.split("-");
  if (parts.length !== 3) {
    await ctx.reply("خطا در پردازش تاریخ");
    return;
  }

  const selectedDate = new Date(
    parseInt(parts[0]),
    parseInt(parts[1]) - 1,
    parseInt(parts[2]),
  );

  // Store start date in session
  ctx.session = ctx.session || {};
  ctx.session.offRequestData = ctx.session.offRequestData || {};
  ctx.session.offRequestData.startDate = dateStr;
  ctx.session.offRequestStep = "select_duration";

  // Format date for display
  const displayDate = formatPersianDate(selectedDate);

  // Show duration selection
  await ctx.reply(
    `✅ تاریخ شروع: ${displayDate}\n\nلطفاً مدت مرخصی را انتخاب کنید:`,
    {
      reply_markup: getDurationKeyboard(dateStr),
    },
  );
}

// Handle duration selection
export async function handleOffDurationSelection(
  ctx: BotContext,
  duration: number,
  startDateStr: string,
): Promise<void> {
  await ctx.answerCallbackQuery();

  // Parse start date
  const parts = startDateStr.split("-");
  const startDate = new Date(
    parseInt(parts[0]),
    parseInt(parts[1]) - 1,
    parseInt(parts[2]),
  );

  // Calculate end date
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + duration);

  // Store in session
  ctx.session = ctx.session || {};
  ctx.session.offRequestData = ctx.session.offRequestData || {};
  ctx.session.offRequestData.endDate = `${endDate.getFullYear()}-${endDate.getMonth() + 1}-${endDate.getDate()}`;
  ctx.session.offRequestStep = "enter_mention";

  // Show confirmation and ask for mention text
  const startDisplay = formatPersianDate(startDate);
  const endDisplay = formatPersianDate(endDate);

  await ctx.reply(
    `✅ مرخصی تنظیم شد:\nاز ${startDisplay} تا ${endDisplay} (${duration} روز)\n\nلطفاً توضیحات مرخصی را وارد کنید (اختیاری):`,
  );
}

// Handle off request cancel
export async function handleOffCancel(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery("درخواست لغو شد");

  // Reset session
  ctx.session = ctx.session || {};
  ctx.session.offRequestStep = null;
  ctx.session.offRequestData = undefined;

  await ctx.reply("درخواست مرخصی لغو شد.");
}

// Handle back to date selection
export async function handleOffBackToDates(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();

  ctx.session = ctx.session || {};
  ctx.session.offRequestStep = "select_date";
  ctx.session.offRequestData = {};

  const message = "لطفاً تاریخ شروع مرخصی را انتخاب کنید:";
  const startDate = new Date();
  await ctx.reply(message, {
    reply_markup: getDateSelectionKeyboard(startDate),
  });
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
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();

  // Jalali date conversion
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

  let sum = gdm[gm - 1] + gd;
  if (gm > 2 && ((gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0)) {
    sum++;
  }

  const d_1 =
    365 * (gy - 1) +
    Math.floor((gy - 1) / 4) -
    Math.floor((gy - 1) / 100) +
    Math.floor((gy - 1) / 400);
  const d_2 = sum + d_1;

  let j_1 = Math.floor(d_2 / 146097);
  let d_3 = Math.floor((d_2 % 146097) / 36524.25);
  let j_2 = 0;
  if (d_3 !== 0) {
    j_2 = Math.floor(d_3 / 365.25);
  }

  let j_3 = Math.floor((d_2 - 146097 * j_1 - 36524.25 * d_3) / 365.25);
  let jy = 365 * j_3 + Math.floor(j_3 / 4);

  let j_4 = 0;
  if (d_3 === 0 && j_3 > 0) {
    j_4 = -1;
  }

  let jm = jy + j_4;
  if (jm < 0) {
    jm = 0;
  }

  let jd = 0;
  if (jm > 0) {
    jd =
      gdm[Math.floor((jm + 0.5) / 30.6)] +
      Math.floor(((jm + 0.5) % 30.6) / 30.6);
  }

  let jd_1 = d_2 - (jy + jd);

  if (jd_1 === 0 && ((gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0)) {
    jd_1 = 1;
  }

  const jy_final = j_1 + j_2 + j_3;
  let jm_final = Math.floor((jd_1 + 0.5) / 30.6) + 1;
  let jd_final = Math.floor((jd_1 + 0.5) % 30.6) + 1;

  return `${jy_final}/${jm_final}/${jd_final}`;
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

  // Handle the new button-based flow's mention text step
  if (step === "enter_mention") {
    // Store mention text and create request
    data.mentionText = text;

    // Parse stored dates
    const startParts = data.startDate?.split("-") || [];
    const endParts = data.endDate?.split("-") || [];

    if (startParts.length === 3 && endParts.length === 3) {
      const startDate = new Date(
        parseInt(startParts[0]),
        parseInt(startParts[1]) - 1,
        parseInt(startParts[2]),
      );
      const endDate = new Date(
        parseInt(endParts[0]),
        parseInt(endParts[1]) - 1,
        parseInt(endParts[2]),
      );

      await createOffRequestWithApproval(ctx, startDate, endDate, text);
    } else {
      await ctx.reply("خطا در پردازش تاریخ‌ها");
    }

    // Reset session
    ctx.session.offRequestStep = null;
    ctx.session.offRequestData = undefined;
    return;
  }
}
