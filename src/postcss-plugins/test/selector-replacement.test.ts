import { afterAll, expect, mock, spyOn, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import postcss from "postcss";
import type { Page } from "../../scripts/api.js";

mock.module("../../scripts/api.js", () => ({
	getClassMap: async () => {
		return {
			htmlpopupdialog: {
				HTMLPopupDialog: "stuff",
			},
		};
	},
}));

const CONTENT = `#HTMLPopupDialog { color: red; }`;
const PAGE: Page = "steamclient";

const pathForMap = (map: string) =>
	join(tmpDir, "src", "steam", map, "htmlpopupdialog.css");
const tmpDir = await mkdtemp(join(tmpdir(), "wacm-postcss-test-"));
const cwdSpy = spyOn(process, "cwd");
cwdSpy.mockReturnValue(tmpDir);

const originalArgv = process.argv.slice();
process.argv = ["bun", "postcss", "--base=src"];
const { getClassMap } = await import("../../scripts/api.js");
const { selectorReplacementPlugin } = await import(
	"../selector-replacement.js"
);
process.argv = originalArgv;

afterAll(async () => {
	await rm(tmpDir, { force: true, recursive: true });
	cwdSpy.mockRestore();
});

test("swaps #id selectors using the matching class map module", async () => {
	const file = pathForMap("client");
	const result = await postcss([selectorReplacementPlugin()]).process(CONTENT, {
		from: file,
	});
	const classMap = await getClassMap(PAGE);
	expect(result.css).toStartWith(
		`.${classMap.htmlpopupdialog.HTMLPopupDialog}`,
	);
});

test("does not swap #id selectors without a matching class map module", async () => {
	const file = pathForMap("unrelated_map");
	const result = await postcss([selectorReplacementPlugin()]).process(CONTENT, {
		from: file,
	});
	expect(result.css).toStartWith("#HTMLPopupDialog");
});

test("respects options.ignore", async () => {
	const file = pathForMap("client");
	const result = await postcss([
		selectorReplacementPlugin({ ignore: ["steam/client"] }),
	]).process(CONTENT, { from: file });
	expect(result.css).toStartWith("#HTMLPopupDialog");
});
