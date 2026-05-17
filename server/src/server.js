require("dotenv").config();

const app = require("./app");
const { connectDatabase } = require("./config/database");

const port = Number(process.env.PORT || 5000);

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(port, () => {
      console.log(`API server listening on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  process.exit(1);
});

startServer();
