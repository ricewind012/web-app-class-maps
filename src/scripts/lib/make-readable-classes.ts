import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Page } from "../api.js";
import { connection, run, runCdpFile } from "../api.js";
import { cachePath, createWebConnection } from "../shared.js";

export async function execute(page: Page) {
	const isClient = page === "steamclient";
	const webConn = isClient ? null : await createWebConnection(page);
	const conn = isClient ? connection : webConn;

	const classMap = await readFile(join(cachePath, `${page}.json`), "utf8");
	const code = `classModules = JSON.parse(${JSON.stringify(classMap)}); `;
	await run(code);

	if (isClient) {
		console.log("Waiting for focus...");
	}
	await runCdpFile("make-readable-classes.js", conn);
}
