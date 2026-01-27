import { connect as dbConnect, disconnect as dbDisconnect } from "./db/index";
import { startBot, stopBot, bot } from "./bot/index";
import { startScheduler, stopScheduler } from "./scheduler/index";
import { initJobExecutors } from "./scheduler/jobs";
import { BOT_TOKEN, BOT_ADMIN_TELEGRAM_ID } from "../config";

// Debug: Log environment variables
console.log(
  "[Debug] BOT_TOKEN:",
  BOT_TOKEN ? "LOADED (" + BOT_TOKEN.substring(0, 10) + "...)" : "NOT LOADED",
);
console.log(
  "[Debug] BOT_ADMIN_TELEGRAM_ID:",
  BOT_ADMIN_TELEGRAM_ID || "NOT LOADED",
);

// Graceful shutdown handler
function setupGracefulShutdown(): void {
  const shutdown = async (signal: string) => {
    console.log(`\nReceived ${signal}. Starting graceful shutdown...`);

    // Stop accepting new updates
    stopBot();

    // Stop scheduler
    stopScheduler();

    // Disconnect from database
    await dbDisconnect();

    console.log("Shutdown complete. Goodbye!");
    process.exit(0);
  };

  // Handle various termination signals
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGUSR2", () => shutdown("SIGUSR2")); // For nodemon restarts
}

// Main application entry point
async function main(): Promise<void> {
  console.log("===========================================");
  console.log("  Telegram Work Assistant Bot");
  console.log("===========================================");

  // Setup graceful shutdown
  setupGracefulShutdown();

  try {
    // Connect to database
    console.log("Connecting to database...");
    await dbConnect();
    console.log("Database connected successfully.");

    // Initialize job executors with bot instance
    console.log("Initializing job executors...");
    initJobExecutors(bot);

    // Start scheduler
    console.log("Starting scheduler...");
    startScheduler();

    // Start bot
    console.log("Starting bot...");
    await startBot();

    console.log("===========================================");
    console.log("  Bot is running! Press Ctrl+C to stop.");
    console.log("===========================================");
  } catch (error) {
    console.error("Failed to start application:", error);

    // Cleanup on failure
    await dbDisconnect();
    stopBot();
    stopScheduler();

    process.exit(1);
  }
}

// Run the application
main();
