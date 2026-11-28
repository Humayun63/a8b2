import app from "./app";
import { initDB } from "./config/db";
import envConfig from "./config/env";

const main = () => {
  initDB();
  app.listen(envConfig.port, () => {
    console.log(`EventHive is running on port ${envConfig.port}`);
  });
};

main();
