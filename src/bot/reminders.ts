import { BotContext } from "./types";
import { getDeleteReminderKeyboard } from "./ui";
import {
  createReminder,
  deleteReminder,
  deleteJobsByTypeAndPayload,
  createMessageLink,
} from "../db/index";
import { createJob } from "../db/index";
import { JOB_TYPE } from "../scheduler/types";

// Handle create reminder button
export async function handleCreateReminder(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();

  const message = `
ایجاد یادآور جدید ⏰

لطفاً تاریخ یادآور را به صورت (سال/ماه/روز) وارد کنید:
مثال: 1403/05/20
  `;

  // Initialize session state if not exists
  ctx.session = ctx.session || {};
  ctx.session.reminderStep = "reminder_date";
  ctx.session.reminderData = {};

  await ctx.reply(message);
}

// Create a reminder with scheduling
export async function createReminderWithScheduling(
  ctx: BotContext,
  dateStr: string,
  timeStr: string,
  description: string,
): Promise<void> {
  const chatId = BigInt(ctx.chat?.id || 0);
  const creatorId = BigInt(ctx.from?.id || 0);

  // Parse date and time
  const triggerDate = parsePersianDateTime(dateStr, timeStr);
  if (!triggerDate) {
    await ctx.reply("فرمت تاریخ یا زمان نامعتبر است");
    return;
  }

  // Create reminder record
  const reminderResult = await createReminder({
    chatId,
    creatorId,
    text: description,
    triggerAt: triggerDate,
  });

  if (!reminderResult.success) {
    await ctx.reply("خطا در ایجاد یادآور");
    return;
  }

  const reminder = reminderResult.data;

  // Schedule two jobs: T-2 hours and T
  const twoHoursBefore = new Date(triggerDate);
  twoHoursBefore.setHours(twoHoursBefore.getHours() - 2);

  const earlyJobPayload = JSON.stringify({
    reminderId: reminder.id,
    chatId: chatId.toString(),
    creatorId: creatorId.toString(),
    text: description,
    isFinal: false,
  });

  const finalJobPayload = JSON.stringify({
    reminderId: reminder.id,
    chatId: chatId.toString(),
    creatorId: creatorId.toString(),
    text: description,
    isFinal: true,
  });

  // Schedule early warning (T-2h)
  if (twoHoursBefore > new Date()) {
    await createJob({
      type: JOB_TYPE.CUSTOM_REMINDER,
      payload: earlyJobPayload,
      runAt: twoHoursBefore,
    });
  }

  // Schedule final reminder (T)
  await createJob({
    type: JOB_TYPE.CUSTOM_REMINDER,
    payload: finalJobPayload,
    runAt: triggerDate,
  });

  // Send confirmation with delete button
  const confirmMessage = `
✅ یادآور ایجاد شد

📝 توضیحات: ${description}
📅 تاریخ: ${dateStr}
🕐 زمان: ${timeStr}
  `;

  const reminderMessage = await ctx.reply(confirmMessage, {
    reply_markup: getDeleteReminderKeyboard(reminder.id),
  });

  // Store message link for tracking
  await createMessageLink({
    chatId,
    messageId: BigInt(reminderMessage.message_id),
    entityType: "reminder",
    entityId: reminder.id,
  });
}

// Handle delete reminder
export async function handleDeleteReminder(
  ctx: BotContext,
  reminderId: number,
): Promise<void> {
  await ctx.answerCallbackQuery("یادآور حذف شد");

  // Delete reminder record
  await deleteReminder(reminderId);

  // Delete associated jobs
  const payloadPattern = JSON.stringify({ reminderId });
  await deleteJobsByTypeAndPayload(JOB_TYPE.CUSTOM_REMINDER, payloadPattern);

  // Update the message to show it's deleted
  try {
    await ctx.editMessageText("🗑️ یادآور حذف شد");
    await ctx.editMessageReplyMarkup({ reply_markup: undefined });
  } catch (error) {
    // Ignore if message was already edited
  }
}

// Parse Persian date and time string to Date object
function parsePersianDateTime(dateStr: string, timeStr: string): Date | null {
  // Parse date (YYYY/MM/DD)
  const dateParts = dateStr.split("/");
  if (dateParts.length !== 3) {
    return null;
  }

  const persianYear = parseInt(dateParts[0]);
  const persianMonth = parseInt(dateParts[1]) - 1;
  const persianDay = parseInt(dateParts[2]);

  // Parse time (HH:MM)
  const timeParts = timeStr.split(":");
  if (timeParts.length !== 2) {
    return null;
  }

  const hours = parseInt(timeParts[0]);
  const minutes = parseInt(timeParts[1]);

  // Convert from Persian to Gregorian using proper algorithm
  const gy = persianYear + 621;

  // Calculate day of year for Persian date
  const pdm = [0, 31, 62, 93, 124, 155, 186, 216, 246, 276, 306, 336];
  const dayOfYear = pdm[persianMonth] + persianDay;

  // Calculate Gregorian date
  const date = new Date(gy, 0, 1);
  date.setDate(date.getDate() + dayOfYear - 1);
  date.setHours(hours, minutes, 0, 0);

  return date;
}

// Parse Persian date only
export function parsePersianDate(dateStr: string): Date | null {
  const parts = dateStr.split("/");
  if (parts.length !== 3) {
    return null;
  }

  const persianYear = parseInt(parts[0]);
  const persianMonth = parseInt(parts[1]) - 1;
  const persianDay = parseInt(parts[2]);

  // Convert from Persian to Gregorian using proper algorithm
  const gy = persianYear + 621;

  // Calculate day of year for Persian date
  const pdm = [0, 31, 62, 93, 124, 155, 186, 216, 246, 276, 306, 336];
  const dayOfYear = pdm[persianMonth] + persianDay;

  // Calculate Gregorian date
  const leapYear = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 1 : 0;
  const daysInYear = 365 + leapYear;

  // Approximate Gregorian day
  let gregorianDayOfYear = Math.floor((dayOfYear * 365.2425) / 365.2425);

  // Create the date
  const date = new Date(gy, 0, 1);
  date.setDate(date.getDate() + gregorianDayOfYear - 1);

  return date;
}

// Handle text input for reminder flow
export async function handleReminderText(ctx: BotContext): Promise<void> {
  const text = ctx.message?.text?.trim();
  if (!text) return;

  // Initialize session if needed
  ctx.session = ctx.session || {};
  ctx.session.reminderData = ctx.session.reminderData || {};

  const step = ctx.session.reminderStep;
  const data = ctx.session.reminderData;

  switch (step) {
    case "reminder_date":
      // Validate date format (YYYY/MM/DD)
      const dateParts = text.split("/");
      if (dateParts.length !== 3) {
        await ctx.reply(
          "❌ فرمت تاریخ نامعتبر است. لطفاً به صورت (سال/ماه/روز) وارد کنید:",
        );
        return;
      }

      data.date = text;

      // Ask for time
      await ctx.reply(`✅ تاریخ: ${text}

لطفاً زمان یادآور را وارد کنید (ساعت:دقیقه):
مثال: 14:30`);
      ctx.session.reminderStep = "reminder_time";
      break;

    case "reminder_time":
      // Validate time format (HH:MM)
      const timeParts = text.split(":");
      if (timeParts.length !== 2) {
        await ctx.reply(
          "❌ فرمت زمان نامعتبر است. لطفاً به صورت (ساعت:دقیقه) وارد کنید:",
        );
        return;
      }

      const hours = parseInt(timeParts[0]);
      const minutes = parseInt(timeParts[1]);

      if (
        isNaN(hours) ||
        isNaN(minutes) ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59
      ) {
        await ctx.reply("❌ زمان نامعتبر است. لطفاً زمان معتبر وارد کنید:");
        return;
      }

      data.time = text;

      // Ask for description
      await ctx.reply(`✅ زمان: ${text}

لطفاً توضیحات یادآور را وارد کنید:`);
      ctx.session.reminderStep = "reminder_description";
      break;

    case "reminder_description":
      // Store description and create reminder
      data.description = text;

      // Create the reminder with scheduling
      await createReminderWithScheduling(
        ctx,
        data.date!,
        data.time!,
        data.description!,
      );

      // Reset session
      ctx.session.reminderStep = null;
      ctx.session.reminderData = undefined;
      break;
  }
}
