import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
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
const template = src("game.html")
  .replace("<!-- interface -->", () =>
    src("interface.html").replace("<!-- protocol -->", () => src("protocol.html")),
  )
  .replace("/* @menus */", () => src("menus.css") + "\n" + src("protocol.css"))
  .replace("// @game", () =>
    [
      "graphics",
      "districts",
      "protocol",
      "posters",
      "city",
      "landmarks",
      "lighting",
      "worlds",
      "scenery",
      "landscapes",
      "models",
      "arsenal",
      "audio",
      "agentfx",
      "movement",
      "encounters",
      "desktop",
      "setup",
      "settings",
      "mission",
      "interface",
    ]
      .map((f) => src(f + ".js"))
      .join("\n"),
  )
  .replace("/* @thumbnails */ {}", () => JSON.stringify(Object.fromEntries(thumbnails)));

const engine = "/*\n" + notices + "*/\n" + src("three.min.js");
const engineTag = '<script src="../three.min.js"></script>';
const game = template
  .replace(
    "</title>",
    () =>
      "</title>" +
      meta[1].trimEnd() +
      '\n<link rel="icon" href="data:image/svg+xml;base64,' +
      icon +
      '">',
  )
  .replace(engineTag, () => "<script>" + engine + "</script>");
writeFileSync("index.html", game);
writeFileSync("docs/play.html", game);

// Keep the web entry small for link previews. Both builds run the same game.
const moduleTag = /<script type="module">([\s\S]*?)<\/script>/;
const moduleSource = template.match(moduleTag)?.[1];
if (!moduleSource || !template.includes(engineTag)) throw new Error("Missing game scripts");
const hosted = template
  .replace(/<title>.*?<\/title>/, () => src("web-head.html").trimEnd())
  .replace(engineTag, '<script src="/three.min.js"></script>')
  .replace(moduleTag, '<script type="module" src="/game.js"></script>');
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", hosted);
writeFileSync("dist/game.js", moduleSource);
writeFileSync("dist/three.min.js", engine);
copyFileSync("icon.svg", "dist/icon.svg");
copyFileSync("docs/social/apple-touch-icon.png", "dist/apple-touch-icon.png");
