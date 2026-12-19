import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SRC_PATH = dirname(fileURLToPath(import.meta.url));

export const CDP_FILES_PATH = join(dirname(dirname(SRC_PATH)), "dist", "cdp");
export const CLASS_MAP_URL_PART =
	"https://raw.githubusercontent.com/ricewind012/web-app-class-maps/refs/heads/data";
export const SCRIPT_PATH = join(SRC_PATH, "lib");
