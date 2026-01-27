import { Bot, Api } from "grammy";
import { session, SessionFlavor } from "grammy";
import { BOT_TOKEN } from "../../config";
import { BotContext, BotSession } from "./types";
import {
  handleStart,
  handleHelp,
  handleCallbackQuery,
  handleTextInput,
} from "./handlers";
import { getMainMenuKeyboard } from "./ui";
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

// Test API connection on startup
async function testApiConnection(): Promise<boolean> {
  try {
    console.log("[Debug] Testing API connection...");
    const api = new Api(BOT_TOKEN!);
    const me = await api.getMe();
    console.log("[Debug] Bot connected successfully:", me.username);
    console.log("[Debug] Bot ID:", me.id);
    console.log(
      "[Debug] Bot supports inline queries:",
      me.supports_inline_queries,
    );
    return true;
  } catch (error) {
    console.error("[Debug] API connection failed:", error);
    return false;
  }
}

// Apply middleware
bot.use(
  session({
    initial: (): BotSession => ({}),
  }),
);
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

// Catch-all handler for any other message types (for debugging)
bot.on("message", async (ctx) => {
  console.log(
    "[Debug] Received message type:",
    ctx.message?.photo ? "photo" : ctx.message?.voice ? "voice" : "other",
  );

  // Handle non-text messages
  if (!ctx.message?.text) {
    await ctx.reply(
      "متوجه نشدم. لطفاً از دکمه‌ها استفاده کنید یا پیام متنی ارسال کنید.",
      {
        reply_markup: getMainMenuKeyboard(),
      },
    );
  }
});

// Debug: Log all incoming updates
bot.use(async (ctx, next) => {
  console.log(
    "[Debug] Update received, type:",
    ctx.update?.message
      ? "message"
      : ctx.update?.callback_query
        ? "callback"
        : "other",
    "chat:",
    ctx.chat?.type,
    "user:",
    ctx.from?.id,
  );
  await next();
});

// Error handling
bot.catch((err) => {
  console.error("Bot error:", err.error);
  if (err.message) {
    console.error("Error message:", err.message);
  }
});

// Export bot instance
export { bot };

// Function to start the bot
export async function startBot() {
  console.log("Starting Telegram Work Assistant Bot...");

  // Test API connection first
  const connected = await testApiConnection();
  if (!connected) {
    console.error(
      "Failed to connect to Telegram API. Please check your network connection and bot token.",
    );
    throw new Error("Failed to connect to Telegram API");
  }

  try {
    console.log("Starting bot polling...");
    await bot.start();
    console.log("Bot started successfully - waiting for updates...");
  } catch (error) {
    console.error("Failed to start bot:", error);
    throw error;
  }
}

// Function to stop the bot
export async function stopBot() {
  console.log("Stopping bot...");
  await bot.stop();
}
