import { getDailyReportButton } from "./daily-report";

// Main menu keyboard
export function getMainMenuKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: "شروع کار 🏢", callback_data: "start_work" },
        { text: "پایان کار 🏠", callback_data: "finish_work" },
      ],
      [
        { text: "درخواست مرخصی 📅", callback_data: "request_off" },
        getDailyReportButton(),
      ],
      [{ text: "یادآور جدید ⏰", callback_data: "create_reminder" }],
    ],
  };
}

// Work location selection keyboard
export function getLocationKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: "دورکاری 🏠", callback_data: "work_remote" },
        { text: "دفتر 🏢", callback_data: "work_office" },
      ],
    ],
  };
}

// Off request approval keyboard
export function getOffRequestApprovalKeyboard(requestId: number) {
  return {
    inline_keyboard: [
      [
        { text: "✅ تایید", callback_data: `approve_off:${requestId}` },
        { text: "❌ رد", callback_data: `reject_off:${requestId}` },
      ],
    ],
  };
}

// Reminder creation keyboard
export function getReminderKeyboard() {
  return {
    inline_keyboard: [
      [{ text: "ایجاد یادآور", callback_data: "create_reminder_confirm" }],
      [{ text: "انصراف", callback_data: "cancel_reminder" }],
    ],
  };
}

// Delete reminder keyboard
export function getDeleteReminderKeyboard(reminderId: number) {
  return {
    inline_keyboard: [
      [
        {
          text: "🗑️ حذف یادآور",
          callback_data: `delete_reminder:${reminderId}`,
        },
      ],
    ],
  };
}

// Get date selection keyboard for next 21 days
export function getDateSelectionKeyboard(startDate: Date) {
  const keyboard: { text: string; callback_data: string }[][] = [];

  // Create rows of 7 days each
  let row: { text: string; callback_data: string }[] = [];

  for (let i = 0; i < 21; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);

    // Format date as YYYY/MM/DD
    const dateStr = formatPersianDateForDisplay(date);

    row.push({
      text: dateStr,
      callback_data: `off_date:${formatDateForCallback(date)}`,
    });

    // New row every 7 days
    if (row.length === 7) {
      keyboard.push(row);
      row = [];
    }
  }

  // Add remaining days
  if (row.length > 0) {
    keyboard.push(row);
  }

  // Add cancel button
  keyboard.push([{ text: "انصراف", callback_data: "off_cancel" }]);

  return { inline_keyboard: keyboard };
}

// Get duration selection keyboard
export function getDurationKeyboard(startDateStr: string) {
  return {
    inline_keyboard: [
      [
        { text: "۱ روز", callback_data: `off_duration:1:${startDateStr}` },
        { text: "۲ روز", callback_data: `off_duration:2:${startDateStr}` },
        { text: "۳ روز", callback_data: `off_duration:3:${startDateStr}` },
      ],
      [{ text: "بازگشت", callback_data: "off_back_to_dates" }],
      [{ text: "انصراف", callback_data: "off_cancel" }],
    ],
  };
}

// Format Persian date for display (YYYY/MM/DD)
function formatPersianDateForDisplay(date: Date): string {
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();

  // Simple conversion: year - 621 is approximate but good for display
  const jy = gy - 621;
  return `${jy}/${gm}/${gd}`;
}

// Format date for callback (YYYY-MM-DD)
function formatDateForCallback(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}
