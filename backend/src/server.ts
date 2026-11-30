import { createApp } from "./app.js";
import { config } from "./config.js";
import { connectDb } from "./db.js";

await connectDb(config.mongoUri);
createApp({ frontendUrl: config.frontendUrl }).listen(config.port, () => {
  console.log(`API RadioLien : http://localhost:${config.port}/api/health`);
});
