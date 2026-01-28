import { Context, SessionFlavor } from "grammy";

// Conversation step types
export type ConversationStep =
  | "reminder_date"
  | "reminder_time"
  | "reminder_description"
  | "select_date"
  | "select_duration"
  | "enter_mention"
  | null;

// Bot session data
export interface BotSession {
  // Conversation state for off request flow
  offRequestStep?: ConversationStep;
  offRequestData?: {
    startDate?: string;
    endDate?: string;
    mentionText?: string;
  };

  // Conversation state for reminder flow
  reminderStep?: ConversationStep;
  reminderData?: {
    date?: string;
    time?: string;
    description?: string;
  };

  // Message tracking for deletion
  lastLocationMessageId?: number;
}

// Extend Context with session
export type BotContext = Context & SessionFlavor<BotSession>;

// Callback query data types
export interface CallbackData {
  action: string;
  payload?: string;
}

// Message tracking types
export interface MessageReference {
  chatId: bigint;
  messageId: bigint;
}

// User info for work announcements
export interface WorkAnnouncementData {
  userName: string;
  date: string;
  time: string;
  weekday: string;
  location: "remote" | "office";
}

// Persian date format
export interface PersianDate {
  year: number;
  month: number;
  day: number;
}

// Reminder creation data
export interface ReminderData {
  date: string;
  time: string;
  description: string;
}

// Off request data
export interface OffRequestData {
  startDate: Date;
  endDate: Date;
  mentionText: string;
}
