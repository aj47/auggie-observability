import os from "os";
import path from "path";

export const SESSIONS_DIR =
  process.env.AUGMENT_SESSIONS_DIR ||
  path.join(os.homedir(), ".augment", "sessions");

export const DB_PATH = path.join(process.cwd(), "data", "analytics.sqlite");

