import dotenv from "dotenv";
import app from "./app.js";
import pool from "./config/db.js";

dotenv.config();

const port = Number(process.env.PORT || 4000);

async function startServer() {
  try {
    await pool.query("SELECT 1");
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`API running on http://localhost:${port}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Could not start API:", error.message);
    process.exit(1);
  }
}

startServer();
