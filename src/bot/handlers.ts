import { BotContext } from "./types";
import { getMainMenuKeyboard } from "./ui";
import { handleDailyReport } from "./daily-report";
import {
  handleStartWork,
  handleFinishWork,
  handleWorkRemote,
  handleWorkOffice,
} from "./work-buttons";
import {
  handleRequestOff,
  handleApproveOff,
  handleRejectOff,
  handleOffDateSelection,
  handleOffDurationSelection,
  handleOffCancel,
  handleOffBackToDates,
  handleOffRequestText,
} from "./off-request";
import {
  handleCreateReminder,
  handleDeleteReminder,
  handleReminderText,
} from "./reminders";

// Helper function to parse callback data
function parseCallbackData(data: string): { action: string; value?: string } {
  const parts = data.split(":");
  return {
    action: parts[0],
    value: parts[1],
  };
}

// Basic command handlers
export async function handleStart(ctx: BotContext) {
  console.log("[Bot] Received /start command from user:", ctx.from?.id);

  const welcomeMessage = `
سلام! 👋

من ربات دستیار کاری یدک دات کام هستم. می‌تونم بهتون کمک کنم:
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
🎯 *راهنمای ربات دستیار کار*

━━━━━━━━━━━━━━━━━━━━

📋 *دستورات اصلی:*
• /start - نمایش منوی اصلی
• /help - نمایش این راهنما

━━━━━━━━━━━━━━━━━━━━

💼 *امکانات کاری:*

🟢 *شروع کار*
از دکمه «شروع به کار» استفاده کنید و محل کار (دورکاری/حضوری) را انتخاب کنید.

🔴 *پایان کار*
از دکمه «پایان کار» استفاده کنید و محل کار را مشخص کنید.

📊 *گزارش روزانه*
از دکمه «گزارش روزانه» برای دریافت گزارش امروز استفاده کنید.

━━━━━━━━━━━━━━━━━━━━

🏖️ *درخواست مرخصی:*
از دکمه «درخواست مرخصی» استفاده کنید:
• تاریخ شروع و پایان را وارد کنید
• توضیحات (اختیاری)
• منتظر تایید ادمین باشید

⏰ *یادآور:*
از دکمه «ایجاد یادآور» استفاده کنید:
• تاریخ و ساعت را مشخص کنید
• توضیحات یادآور را بنویسید
• یادآور ۲ ساعت قبل و در زمان مشخص ارسال می‌شود

━━━━━━━━━━━━━━━━━━━━

⚙️ *تنظیمات مدیریتی (فقط ادمین):*
• /groups - لیست گروه‌ها
• /allow <id> - تایید گروه
• /reject <id> - رد گروه
• /remove <id> - حذف گروه
• /discover - کشف گروه جدید

━━━━━━━━━━━━━━━━━━━━

💡 *نکات:*
• تمام پیام‌های ربات به صورت خودکار پاک می‌شوند
• از دکمه‌های شیشه‌ای استفاده کنید
• یادآورها به وقت تهران تنظیم می‌شوند
  `;

  await ctx.reply(helpMessage, {
    parse_mode: "Markdown",
  });
}

// Callback query handler
export async function handleCallbackQuery(ctx: BotContext) {
  const data = ctx.callbackQuery?.data;

  if (!data) {
    return;
  }

  // Delete the message with the button (welcome message or location selection)
  if (ctx.callbackQuery?.message?.message_id && ctx.chat?.id) {
    try {
      await ctx.api.deleteMessage(
        ctx.chat.id,
        ctx.callbackQuery.message.message_id,
      );
    } catch (error) {
      // Ignore if message already deleted
    }
  }

  // Remove the inline keyboard to prevent multiple clicks
  try {
    await ctx.editMessageReplyMarkup({ reply_markup: undefined });
  } catch (error) {
    // Ignore errors if message was already edited or deleted
  }

  // Route to specific handlers based on callback data
  const { action, value } = parseCallbackData(data);

  switch (action) {
    case "start_work":
      await handleStartWork(ctx);
      break;

    case "finish_work":
      await handleFinishWork(ctx);
      break;

    case "work_remote":
      await handleWorkRemote(ctx);
      break;

    case "work_office":
      await handleWorkOffice(ctx);
      break;

    case "request_off":
      await handleRequestOff(ctx);
      break;

    case "daily_report":
      await handleDailyReport(ctx);
      break;

    case "create_reminder":
      await handleCreateReminder(ctx);
      break;

    case "delete_reminder":
      if (value) {
        await handleDeleteReminder(ctx, parseInt(value));
      }
      break;

    case "delete-reminder":
      if (value) {
        await handleDeleteReminder(ctx, parseInt(value));
      }
      break;

    case "approve_off":
      if (value) {
        await handleApproveOff(ctx, parseInt(value));
      }
      break;

    case "reject_off":
      if (value) {
        await handleRejectOff(ctx, parseInt(value));
      }
      break;

    // Off request date selection
    case "off_date":
      if (value) {
        await handleOffDateSelection(ctx, value);
      }
      break;

    case "off_duration":
      if (value) {
        const parts = value.split(":");
        if (parts.length === 2) {
          await handleOffDurationSelection(ctx, parseInt(parts[0]), parts[1]);
        }
      }
      break;

    case "off_cancel":
      await handleOffCancel(ctx);
      break;

    case "off_back_to_dates":
      await handleOffBackToDates(ctx);
      break;

    default:
      await ctx.answerCallbackQuery("دستور نامعتبر");
      break;
  }
}

// Handle text input for conversation flows
export async function handleTextInput(ctx: BotContext) {
  const text = ctx.message?.text;

  if (!text) return;

  // Check if in off request conversation
  if (ctx.session?.offRequestStep) {
    await handleOffRequestText(ctx);
    return;
  }

  // Check if in reminder conversation
  if (ctx.session?.reminderStep) {
    await handleReminderText(ctx);
    return;
  }

  // Handle commands that were sent as text instead of commands
  if (text.startsWith("/")) {
    const command = text.slice(1).split(" ")[0];
    switch (command) {
      case "start":
        await handleStart(ctx);
        return;
      case "help":
        await handleHelp(ctx);
        return;
    }
  }

  // Ignore all other text messages (no response for random texts)
  return;
}
