import { Bot, Context } from "grammy";
import {
  registerJobExecutor,
  JobExecutor,
  JOB_TYPE,
  OffReminderPayload,
  CustomReminderPayload,
  DailyReportPayload,
  JobPayload,
} from "./types.js";

// Bot instance for sending messages
let botInstance: Bot<Context> | null = null;

// Initialize with bot instance
export function initJobExecutors<C extends Context>(bot: Bot<C>): void {
  botInstance = bot as unknown as Bot<Context>;

  // Register job executors
  registerJobExecutor(JOB_TYPE.OFF_REMINDER, offReminderExecutor);
  registerJobExecutor(JOB_TYPE.CUSTOM_REMINDER, customReminderExecutor);
  registerJobExecutor(JOB_TYPE.DAILY_REPORT, dailyReportExecutor);
}

// OFF_REMINDER job executor
const offReminderExecutor: JobExecutor = async (
  payload: JobPayload,
): Promise<{ success: boolean; error?: string }> => {
  const offPayload = payload as OffReminderPayload;

  if (!botInstance) {
    return { success: false, error: "Bot not initialized" };
  }

  try {
    const message = `یادآوری مرخصی:\n${offPayload.mentionText}`;

    await botInstance.api.sendMessage(Number(offPayload.chatId), message, {
      parse_mode: "HTML",
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: `Failed to send off reminder: ${error}` };
  }
};

// CUSTOM_REMINDER job executor
const customReminderExecutor: JobExecutor = async (
  payload: JobPayload,
): Promise<{ success: boolean; error?: string }> => {
  const remPayload = payload as CustomReminderPayload;

  if (!botInstance) {
    return { success: false, error: "Bot not initialized" };
  }

  try {
    let message: string;
    const options: Record<string, unknown> = {
      parse_mode: "HTML",
    };

    if (remPayload.isFinal) {
      // Final reminder at T
      message = `🔔 یادآوری: ${remPayload.text}`;
    } else {
      // Early warning at T-2 hours
      message = `⏰ یادآوری (۲ ساعت دیگر): ${remPayload.text}`;
      // Add delete button for early reminder
      options.reply_markup = {
        inline_keyboard: [
          [
            {
              text: "🗑️ حذف یادآوری",
              callback_data: `delete-reminder-${remPayload.reminderId}`,
            },
          ],
        ],
      };
    }

    await botInstance.api.sendMessage(
      Number(remPayload.chatId),
      message,
      options,
    );

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: `Failed to send custom reminder: ${error}`,
    };
  }
};

// DAILY_REPORT job executor
const dailyReportExecutor: JobExecutor = async (
  payload: JobPayload,
): Promise<{ success: boolean; error?: string }> => {
  const reportPayload = payload as DailyReportPayload;

  if (!botInstance) {
    return { success: false, error: "Bot not initialized" };
  }

  try {
    // Get Persian date
    const now = new Date();
    const persianDate = getPersianDateString(now);
    const message = `گزارش ${persianDate}`;

    await botInstance.api.sendMessage(Number(reportPayload.chatId), message, {
      parse_mode: "HTML",
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: `Failed to send daily report: ${error}` };
  }
};

// Helper function to format Persian date
function getPersianDateString(date: Date): string {
  // Persian calendar calculation (approximate)
  const persianYear = date.getFullYear() + 621;
  const persianMonth = date.getMonth() + 1;
  const persianDay = date.getDate();

  // Use Persian numerals
  const toPersianNum = (num: number): string => {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    return num
      .toString()
      .split("")
      .map((d) => persianDigits[parseInt(d)])
      .join("");
  };

  return `${toPersianNum(persianYear)}/${toPersianNum(persianMonth)}/${toPersianNum(persianDay)}`;
}

// Export for creating scheduled jobs
export { JOB_TYPE };
export type { OffReminderPayload, CustomReminderPayload, DailyReportPayload };
