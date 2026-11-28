import dotenv from "dotenv";
import type { StringValue } from "ms";
import path from "path";

dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const envConfig = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET as string,
  jwt_expired_in: process.env.JWT_EXPIRES_IN as StringValue,
};

export default envConfig;
