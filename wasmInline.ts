import { readFile } from "node:fs/promises";
import type { Plugin } from "vite";

/**
 * Embeds imported .wasm files. Bundlers normally load them with top-level await,
 * which the CommonJS format Obsidian needs does not allow, so this instantiates
 * them synchronously.
 */
export function wasmInline(): Plugin {
	return {
		name: "wasm-inline",
		enforce: "pre",
		async load(id) {
			if (!id.endsWith(".wasm")) return null;
			const bytes = await readFile(id);
			const module = new WebAssembly.Module(bytes);
			const imports = [...new Set(WebAssembly.Module.imports(module).map((entry) => entry.module))];
			return [
				...imports.map((source, i) => `import * as import${i} from ${JSON.stringify(source)};`),
				`const bytes = Uint8Array.from(atob("${bytes.toString("base64")}"), (c) => c.charCodeAt(0));`,
				`const { exports } = new WebAssembly.Instance(new WebAssembly.Module(bytes), {`,
				...imports.map((source, i) => `${JSON.stringify(source)}: import${i},`),
				`});`,
				...WebAssembly.Module.exports(module).map(
					({ name }, i) => `const export${i} = exports[${JSON.stringify(name)}]; export { export${i} as ${name} };`,
				),
			].join("\n");
		},
	};
}
