import { BotContext } from "./types";
import { getMainMenuKeyboard } from "./ui";
import { handleDailyReport } from "./daily-report";

// Basic command handlers
export async function handleStart(ctx: BotContext) {
  const welcomeMessage = `
سلام! 👋

من ربات دستیار کاری هستم. می‌تونم بهتون کمک کنم:
• شروع و پایان کار رو اعلام کنید
• درخواست مرخصی بدهید
• یادآورهای روزانه تنظیم کنید
• گزارش روزانه بسازید

از دکمه‌های زیر استفاده کنید:
  `;

  await ctx.reply(welcomeMessage, {
    reply_markup: getMainMenuKeyboard(),
  });
}

export async function handleHelp(ctx: BotContext) {
  const helpMessage = `
راهنمای استفاده از ربات:

📋 دستورات اصلی:
• /start - نمایش منوی اصلی
• /help - نمایش این راهنما

🎯 قابلیت‌ها:
• اعلام شروع و پایان کار با جزئیات زمان و مکان
• درخواست مرخصی با تاییدیه
• یادآورهای شخصی‌سازی شده
• گزارش روزانه خودکار

⚙️ تنظیمات مدیریتی (فقط برای ادمین):
• /groups - لیست گروه‌ها
• /allow <id> - تایید گروه
• /reject <id> - رد گروه
• /remove <id> - حذف گروه
• /discover - کشف گروه جدید

💡 نکات:
• تمام پیام‌های ربات به صورت خودکار پاک می‌شوند
• از دکمه‌های شیشه‌ای استفاده کنید
• یادآورها به وقت تهران تنظیم می‌شوند
  `;

  await ctx.reply(helpMessage);
}

// Callback query handler
export async function handleCallbackQuery(ctx: BotContext) {
  const data = ctx.callbackQuery?.data;

  if (!data) {
    return;
  }

  // Remove the inline keyboard to prevent multiple clicks
  try {
    await ctx.editMessageReplyMarkup({ reply_markup: undefined });
  } catch (error) {
    // Ignore errors if message was already edited or deleted
  }

  // Route to specific handlers based on callback data
  switch (data) {
    case "start_work":
      // Will be implemented in work-buttons module
      await ctx.answerCallbackQuery("شروع کار");
      break;

    case "finish_work":
      // Will be implemented in work-buttons module
      await ctx.answerCallbackQuery("پایان کار");
      break;

    case "request_off":
      // Will be implemented in off-request module
      await ctx.answerCallbackQuery("درخواست مرخصی");
      break;

    case "daily_report":
      await handleDailyReport(ctx);
      break;

    case "create_reminder":
      // Will be implemented in reminders module
      await ctx.answerCallbackQuery("یادآور جدید");
      break;

    default:
      await ctx.answerCallbackQuery("دستور نامعتبر");
      break;
  }
}
