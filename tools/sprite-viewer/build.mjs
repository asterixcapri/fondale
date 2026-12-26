import { build } from "vite";
import { readFileSync, mkdirSync, writeFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const project = process.argv[2];
if (!project?.trim() || project === "--help" || project === "-h") {
  console.error("Usage: npm run sprite-viewer -- <project-directory-or-module> [output.html]");
  process.exit(project?.trim() ? 0 : 1);
}
const source = resolve(project);
const entry = statSync(source).isDirectory() ? resolve(source, "src/game.ts") : source;
const output = resolve(process.argv[3] ?? "dist/sprite-viewer.html");
if (!output.endsWith(".html") || output === resolve(here, "index.html")) {
  throw Error("Choose an output HTML file separate from the viewer template.");
}

// Import the project's own definitions and resolve its assets through Vite. Library
// mode inlines assets, so the resulting HTML can be inspected without a server.
const bundle = await build({
  configFile: false,
  root: here,
  publicDir: false,
  resolve: { alias: { "fondale-project": entry } },
  build: {
    target: "esnext", write: false, minify: false,
    lib: { entry: resolve(here, "viewer.js"), formats: ["es"] },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const chunks = [bundle].flat().flatMap(result => result.output).filter(item => item.type === "chunk");
if (chunks.length !== 1) throw Error("Expected one viewer module");
const html = readFileSync(resolve(here, "index.html"), "utf8");
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, html.replace("/*VIEWER*/", () => chunks[0].code.replace(/<\/script/gi, "<\\/script")));
console.log(output);
