import { BotContext } from "./types";
import { getLocationKeyboard } from "./ui";

// Handle start work button
export async function handleStartWork(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();

  const message = `
لطفاً محل کار خود را انتخاب کنید:
  `;

  await ctx.reply(message, {
    reply_markup: getLocationKeyboard(),
  });
}

// Handle finish work button
export async function handleFinishWork(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();

  const message = `
لطفاً محل کار امروز خود را انتخاب کنید:
  `;

  await ctx.reply(message, {
    reply_markup: getLocationKeyboard(),
  });
}

// Handle remote work selection
export async function handleWorkRemote(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();
  await sendWorkAnnouncement(ctx, "remote");
}

// Handle office work selection
export async function handleWorkOffice(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();
  await sendWorkAnnouncement(ctx, "office");
}

// Send formatted work announcement
async function sendWorkAnnouncement(
  ctx: BotContext,
  location: "remote" | "office",
): Promise<void> {
  const now = new Date();
  const user = ctx.from;

  if (!user) {
    await ctx.reply("خطا: اطلاعات کاربر یافت نشد");
    return;
  }

  const userName = user.first_name || "کاربر";
  const date = getPersianDate(now);
  const time = formatTime(now);
  const weekday = getPersianWeekday(now);
  const locationText = location === "remote" ? "دورکاری" : "حضوری";

  const announcement = `
📢 ${userName} کار خود را ${locationText} آغاز کرد

📅 تاریخ: ${date}
🕐 ساعت: ${time}
📆 روز: ${weekday}
🏢 محل: ${locationText}
  `;

  // Get chat ID (could be group or private)
  const chatId = ctx.chat?.id;

  if (chatId) {
    await ctx.api.sendMessage(chatId, announcement, {
      parse_mode: "HTML",
    });
  }
}

// Get Persian date string
function getPersianDate(date: Date): string {
  const persianYear = date.getFullYear() + 621;
  const persianMonth = date.getMonth() + 1;
  const persianDay = date.getDate();

  return `${persianYear}/${persianMonth}/${persianDay}`;
}

// Format time as HH:MM
function formatTime(date: Date): string {
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

// Get Persian weekday name
function getPersianWeekday(date: Date): string {
  const weekdays = [
    "یکشنبه",
    "دوشنبه",
    "سه‌شنبه",
    "چهارشنبه",
    "پنج‌شنبه",
    "جمعه",
    "شنبه",
  ];
  return weekdays[date.getDay()];
}

// Export for routing in handlers
export const workButtonHandlers = {
  start_work: handleStartWork,
  finish_work: handleFinishWork,
  work_remote: handleWorkRemote,
  work_office: handleWorkOffice,
};
