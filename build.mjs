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
