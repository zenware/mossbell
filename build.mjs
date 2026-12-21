import { icon } from "./src/icons.mjs";
import { createHash } from "node:crypto";
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const { outputFiles } = await build({
  entryPoints: ["src/game.ts"],
  bundle: true,
  write: false,
  target: "es2020",
  minify: true,
});
writeFileSync(
  "index.html",
  readFileSync("src/shell.html", "utf8").replace(
    "/*GAME*/",
    () => outputFiles[0].text,
  ),
);
const manifest =
  JSON.stringify(
    {
      id: "./",
      name: "Mossbell",
      short_name: "Mossbell",
      start_url: "./",
      scope: "./",
      display: "standalone",
      background_color: "#24203e",
      theme_color: "#24203e",
      icons: [192, 512].map(icon),
    },
    null,
    2,
  ) + "\n";
writeFileSync("manifest.webmanifest", manifest);
const version = createHash("sha256")
  .update(readFileSync("index.html"))
  .update(manifest)
  .digest("hex")
  .slice(0, 16);
writeFileSync(
  "sw.js",
  readFileSync("src/worker.js", "utf8").replace("BUILD_ID", version),
);
