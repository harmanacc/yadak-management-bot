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
