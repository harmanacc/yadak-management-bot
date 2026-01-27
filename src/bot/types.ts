import { Context, SessionFlavor } from "grammy";

// Bot session data
export interface BotSession {
  // Add session data as needed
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
