import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const src = (f) => readFileSync("src/" + f, "utf8");
const icon = readFileSync("icon.svg").toString("base64");
const sharePage = readFileSync("docs/index.html", "utf8");
const meta = sharePage.match(/<!-- share:start -->([\s\S]*?)<!-- share:end -->/);
if (!meta) throw new Error("Missing sharing metadata in docs/index.html");
const notices = [
  "Rogue Signal\n" + readFileSync("LICENSE", "utf8"),
  "Omarchy Game Vibes\n" + src("OMARCHY-LICENSE"),
  "Three.js r180\n" + src("THREE-LICENSE"),
].join("\n");
const thumbnails = readdirSync("src/maps")
  .filter((name) => name.endsWith(".jpg"))
  .sort()
  .map((name) => {
    const data = readFileSync("src/maps/" + name).toString("base64");
    return [name.slice(0, -4), "data:image/jpeg;base64," + data];
  });
const game = src("game.html")
  .replace(
    "</title>",
    () =>
      "</title>" +
      meta[1].trimEnd() +
      '\n<link rel="icon" href="data:image/svg+xml;base64,' +
      icon +
      '">',
  )
  .replace("<!-- interface -->", () => src("interface.html"))
  .replace("/* @menus */", () => src("menus.css"))
  .replace("// @game", () =>
    [
      "graphics",
      "districts",
      "posters",
      "city",
      "landmarks",
      "models",
      "arsenal",
      "audio",
      "agentfx",
      "movement",
      "setup",
      "settings",
      "mission",
      "interface",
    ]
      .map((f) => src(f + ".js"))
      .join("\n"),
  )
  .replace("/* @thumbnails */ {}", () => JSON.stringify(Object.fromEntries(thumbnails)))
  .replace(
    '<script src="../three.min.js"></script>',
    () => "<script>/*\n" + notices + "*/\n" + src("three.min.js") + "</script>",
  );
writeFileSync("index.html", game);
writeFileSync("docs/play.html", game);
