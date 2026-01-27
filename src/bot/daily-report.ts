import { format } from "date-fns";
import { faIR } from "date-fns/locale";

// Convert Gregorian date to Persian (Jalali) date string
function toPersianDate(date: Date): string {
  // For simplicity, we'll use a basic conversion
  // In production, you might want to use a proper Persian calendar library
  const gregorianYear = date.getFullYear();
  const gregorianMonth = date.getMonth();
  const gregorianDay = date.getDate();

  // Simple approximation for Persian date
  // This is not accurate for all dates, but works for demonstration
  const persianYear = gregorianYear - 621;
  const persianMonth = gregorianMonth + 1; // Approximate
  const persianDay = gregorianDay;

  return `${persianYear}/${persianMonth}/${persianDay}`;
}

// Get daily report button for UI
export function getDailyReportButton() {
  return { text: "گزارش روزانه 📊", callback_data: "daily_report" };
}

// Handle daily report callback
export async function handleDailyReport(ctx: any) {
  try {
    const now = new Date();
    const persianDate = toPersianDate(now);
    const reportMessage = `گزارش ${persianDate}`;

    await ctx.reply(reportMessage);
    await ctx.answerCallbackQuery("گزارش روزانه ارسال شد");
  } catch (error) {
    console.error("Error generating daily report:", error);
    await ctx.answerCallbackQuery("خطا در تولید گزارش");
  }
}
