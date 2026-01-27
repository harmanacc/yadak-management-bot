import { Bot } from "grammy";
import { BOT_TOKEN } from "../../config";
import { BotContext } from "./types";
import {
  handleStart,
  handleHelp,
  handleCallbackQuery,
  handleTextInput,
} from "./handlers";
import {
  ensureUserMiddleware,
  groupAccessMiddleware,
  deleteCommandMiddleware,
  messageTrackingMiddleware,
} from "./middleware";
import {
  adminOnlyMiddleware,
  handleGroupsCommand,
  handleAllowCommand,
  handleRejectCommand,
  handleRemoveCommand,
  handleDiscoverCommand,
} from "./admin";

// Initialize bot with session support
const bot = new Bot<BotContext>(BOT_TOKEN!);

// Apply middleware
bot.use(ensureUserMiddleware);
bot.use(groupAccessMiddleware);
bot.use(deleteCommandMiddleware);
bot.use(messageTrackingMiddleware);

// Command handlers
bot.command("start", handleStart);
bot.command("help", handleHelp);

// Admin commands (only in private chat)
bot.command("groups", adminOnlyMiddleware, handleGroupsCommand);
bot.command("allow", adminOnlyMiddleware, handleAllowCommand);
bot.command("reject", adminOnlyMiddleware, handleRejectCommand);
bot.command("remove", adminOnlyMiddleware, handleRemoveCommand);
bot.command("discover", adminOnlyMiddleware, handleDiscoverCommand);

// Callback query handler
bot.on("callback_query:data", handleCallbackQuery);

// Text message handler for conversation flows
bot.on("message:text", handleTextInput);

// Error handling
bot.catch((err) => {
  console.error("Bot error:", err);
});

// Export bot instance
export { bot };

// Function to start the bot
export async function startBot() {
  console.log("Starting Telegram Work Assistant Bot...");
  await bot.start();
}

// Function to stop the bot
export async function stopBot() {
  console.log("Stopping bot...");
  await bot.stop();
}
