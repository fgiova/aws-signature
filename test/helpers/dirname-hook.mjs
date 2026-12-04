import { register } from "node:module";
import { isMainThread } from "node:worker_threads";

// Node loads src/*.ts as ESM, where __dirname/__filename do not exist.
// Apply the same rewrite the ESM build applies (cjs-esm-ts-builder).
const src = new URL("../../src/", import.meta.url).href;

export async function load(url, context, nextLoad) {
	const result = await nextLoad(url, context);
	if (!url.startsWith(src) || result.format !== "module-typescript") {
		return result;
	}
	const source = String(result.source)
		.replaceAll(/(?<!\))__dirname(?!\()/g, "import.meta.dirname")
		.replaceAll(/(?<!\))__filename(?!\()/g, "import.meta.filename");
	return { ...result, source };
}

// The same file is imported again in the hooks thread to read `load`.
if (isMainThread) register(import.meta.url);
