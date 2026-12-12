const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file));
const html = read("docs/index.html").toString();
const game = read("index.html").toString();
const head = html.split("</head>")[0];
const canonical = head.match(/rel="canonical" href="([^"]+)"/)[1];
const tags = Object.fromEntries(
  [...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g)].map(([, k, v]) => [k, v]),
);

test("the landing page exposes both cards without scripts", () => {
  assert.ok(Buffer.byteLength(html) < 1_000_000);
  assert.match(canonical, /^https:\/\/[^/]+\/omarchy-rogue-signal\/$/);
  assert.equal(tags["og:url"], canonical);
  assert.equal(tags["twitter:card"], "summary_large_image");
  assert.equal(tags["twitter:creator"], "@devsec_ai");
  for (const kind of ["og", "twitter"]) {
    for (const key of ["title", "description", "image", "image:alt"]) {
      const content = tags[kind + ":" + key];
      assert.ok(content?.trim());
      assert.ok(game.includes(content));
    }
  }
  assert.equal(tags["og:image:type"], "image/jpeg");
  assert.equal(tags["og:image:width"], "1200");
  assert.equal(tags["og:image:height"], "630");
  for (const [, file] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (!file.startsWith("https://")) assert.ok(read("docs/" + file).length, file);
  }
});

function sizeOfJPEG(data) {
  assert.equal(data.readUInt16BE(0), 0xffd8);
  for (let i = 2; i < data.length - 9; i += 2 + data.readUInt16BE(i + 2)) {
    const marker = data.readUInt16BE(i);
    if (marker === 0xffc0 || marker === 0xffc2)
      return [data.readUInt16BE(i + 7), data.readUInt16BE(i + 5)];
  }
  assert.fail("No JPEG frame found");
}

test("public image URLs, aspect ratios, sizes and touch icon", () => {
  for (const [suffix, width, height, field] of [
    ["", 1200, 630, "og:image"],
    ["-x", 1280, 640, "twitter:image"],
    ["-story", 1080, 1920],
    ["-feed", 1080, 1350],
  ]) {
    const file = "social/rogue-signal" + suffix + ".jpg";
    if (field) assert.equal(tags[field], new URL(file, canonical).href);
    else assert.ok(html.includes('href="' + file + '" download'));
    const bytes = read("docs/" + file);
    assert.ok(bytes.length < 1_000_000);
    assert.deepEqual(sizeOfJPEG(bytes), [width, height]);
  }
  const icon = read("docs/" + head.match(/rel="apple-touch-icon"[^>]*href="([^"]+)"/)[1]);
  assert.equal(icon.toString("ascii", 1, 4), "PNG");
  assert.deepEqual([icon.readUInt32BE(16), icon.readUInt32BE(20)], [180, 180]);
});

test("native share and copy fallback use the same canonical URL", async () => {
  let shared, copied;
  for (const navigator of [
    { share: async ({ url }) => (shared = url) },
    { clipboard: { writeText: async (url) => (copied = url) } },
    {},
  ]) {
    const button = {
      hidden: true,
      addEventListener(event, handler) {
        this[event] = handler;
      },
    };
    const document = {
      getElementById: (id) => (id === "share" ? button : {}),
      querySelector: () => ({ href: canonical }),
    };
    vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], { navigator, document });
    assert.equal(button.hidden, !navigator.share && !navigator.clipboard);
    if (!button.hidden) await button.click();
  }
  assert.equal(shared, canonical);
  assert.equal(copied, canonical);
});

test("the hosted game equals the standalone file with its license notices intact", () => {
  assert.equal(game, read("docs/play.html").toString());
  assert.doesNotMatch(game, /<script[^>]+src=|<link[^>]+rel="stylesheet"/i);
  for (const file of ["LICENSE", "src/OMARCHY-LICENSE", "src/THREE-LICENSE"]) {
    assert.ok(game.includes(read(file).toString()), file);
  }
});
