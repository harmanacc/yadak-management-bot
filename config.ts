import { config } from "dotenv";

// Load environment variables
config();

// Bot configuration
export const BOT_TOKEN = process.env.BOT_TOKEN;
export const BOT_ADMIN_TELEGRAM_ID = process.env.BOT_ADMIN_TELEGRAM_ID;

// Validate required environment variables
if (!BOT_TOKEN) {
  throw new Error("BOT_TOKEN environment variable is required");
}

if (!BOT_ADMIN_TELEGRAM_ID) {
  throw new Error("BOT_ADMIN_TELEGRAM_ID environment variable is required");
}
