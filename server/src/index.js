// server/src/index.js
import { createApp } from "./app.js";
import { connectDb } from "./db.js";
import { config } from "./config.js";

await connectDb();

createApp().listen(config.port, () => {
  console.log(`Burnrate API listening on port ${config.port}`);
});