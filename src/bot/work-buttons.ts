import { BotContext } from "./types";
import { getLocationKeyboard } from "./ui";

// Handle start work button
export async function handleStartWork(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();

  const message = `
لطفاً محل کار خود را انتخاب کنید:
  `;

  const sentMessage = await ctx.reply(message, {
    reply_markup: getLocationKeyboard(),
  });

  // Store the message ID in session for later deletion
  if (ctx.session) {
    ctx.session.lastLocationMessageId = sentMessage.message_id;
  }
}

// Handle finish work button
export async function handleFinishWork(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();

  const message = `
لطفاً محل کار امروز خود را انتخاب کنید:
  `;

  const sentMessage = await ctx.reply(message, {
    reply_markup: getLocationKeyboard(),
  });

  // Store the message ID in session for later deletion
  if (ctx.session) {
    ctx.session.lastLocationMessageId = sentMessage.message_id;
  }
}

// Handle remote work selection
export async function handleWorkRemote(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();

  // Delete the location selection message
  if (ctx.session?.lastLocationMessageId && ctx.chat?.id) {
    try {
      await ctx.api.deleteMessage(
        ctx.chat.id,
        ctx.session.lastLocationMessageId,
      );
      ctx.session.lastLocationMessageId = undefined;
    } catch (error) {
      // Ignore if message already deleted
    }
  }

  // Check if this is start or finish work based on callback message
  const isFinishWork = ctx.callbackQuery?.message?.reply_markup === undefined;
  await sendWorkAnnouncement(ctx, "remote", isFinishWork ? "finish" : "start");
}

// Handle office work selection
export async function handleWorkOffice(ctx: BotContext): Promise<void> {
  await ctx.answerCallbackQuery();

  // Delete the location selection message
  if (ctx.session?.lastLocationMessageId && ctx.chat?.id) {
    try {
      await ctx.api.deleteMessage(
        ctx.chat.id,
        ctx.session.lastLocationMessageId,
      );
      ctx.session.lastLocationMessageId = undefined;
    } catch (error) {
      // Ignore if message already deleted
    }
  }

  // Check if this is start or finish work based on callback message
  const isFinishWork = ctx.callbackQuery?.message?.reply_markup === undefined;
  await sendWorkAnnouncement(ctx, "office", isFinishWork ? "finish" : "start");
}

// Send formatted work announcement
async function sendWorkAnnouncement(
  ctx: BotContext,
  location: "remote" | "office",
  workType: "start" | "finish" = "start",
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
  const actionText = workType === "start" ? "آغاز کرد" : "به پایان برد";

  const announcement = `
📢 ${userName}
 کار خود را ${locationText} ${actionText}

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

// Convert Gregorian date to Persian (Jalali) date
function getPersianDate(date: Date): string {
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();

  // Jalali date conversion algorithm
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

  // Adjust for leap year
  if (jd_1 === 0 && ((gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0)) {
    jd_1 = 1;
  }

  const jy_final = j_1 + j_2 + j_3;
  let jm_final = Math.floor((jd_1 + 0.5) / 30.6) + 1;
  let jd_final = Math.floor((jd_1 + 0.5) % 30.6) + 1;

  return `${jy_final}/${jm_final}/${jd_final}`;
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
