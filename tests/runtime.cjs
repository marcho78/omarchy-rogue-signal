// A small DOM facade for fixed-step tests. Evaluate the two actual bundled scripts.
const fs = require("node:fs"),
  vm = require("node:vm"),
  path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const [three, game] = Array.from(html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g), (m) => m[1]);
const listeners = {},
  els = {},
  storage = global.gameStorage ?? {};
function element(tag = "") {
  const callbacks = {};
  const attributes = {};
  const classes = new Set();
  return {
    tagName: tag.toUpperCase(),
    width: 1280,
    height: 720,
    style: { setProperty() {} },
    classList: {
      toggle(k, on) {
        on ? classes.add(k) : classes.delete(k);
      },
      contains(k) {
        return classes.has(k);
      },
    },
    append() {},
    prepend() {},
    remove() {},
    setAttribute(name, value) {
      attributes[name] = String(value);
    },
    getAttribute(name) {
      return attributes[name];
    },
    click() {
      if (!this.disabled) this.onclick?.();
    },
    blur() {
      env.document.activeElement = null;
    },
    focus() {
      env.document.activeElement = this;
    },
    firstElementChild: { style: {} },
    addEventListener(type, fn) {
      (callbacks[type] ??= []).push(fn);
    },
    dispatchEvent(event) {
      for (const fn of callbacks[event.type] ?? []) fn(event);
    },
    getContext: () => global.gl,
  };
}
const selectors = { "[data-home]": [], "[data-help]": [] };
for (const [, tag, attrs] of html
  .split("<body>")[1]
  .split("<script")[0]
  .matchAll(/<(\w+)([^>]*)>/g)) {
  const id = attrs.match(/\bid="([^"]+)"/)?.[1];
  const item = element(tag);
  if (id) els[id] = item;
  if (attrs.includes("screen show")) item.classList.toggle("show", true);
  for (const key in selectors) if (attrs.includes(key.slice(1, -1))) selectors[key].push(item);
}
const env = {
  console,
  AbortController,
  performance,
  URLSearchParams,
  location: { hash: "#seed=23" },
  history: { length: 1 },
  innerWidth: global.w || 1280,
  innerHeight: global.h || 720,
  devicePixelRatio: 1,
  addEventListener: (type, f) => (listeners[type] ??= []).push(f),
  emit: (type, e) => {
    for (const f of listeners[type] ?? []) f({ preventDefault() {}, ...e });
  },
  localStorage: { getItem: (k) => storage[k], setItem: (k, v) => (storage[k] = v) },
  document: {
    ...element(),
    documentElement: element(),
    body: element(),
    getElementById: (k) => els[k] ?? null,
    querySelectorAll: (k) => selectors[k] ?? [],
    createElement: element,
    createElementNS: (_, tag) => element(tag),
  },
  requestAnimationFrame() {},
  cancelAnimationFrame() {},
};
env.self = env.window = env;
vm.createContext(env);
vm.runInContext(three, env, { filename: "three.min.js" });
if (!global.gl)
  env.THREE.WebGLRenderer = class {
    constructor() {
      this.domElement = element();
      this.extensions = { has: () => true };
      this.shadowMap = {};
    }
    setPixelRatio() {}
    setSize() {}
    setAnimationLoop() {}
    setRenderTarget() {}
    clear() {}
    clearDepth() {}
    render() {}
  };
vm.runInContext(game, env, { filename: "game.js" });
module.exports = (src) => vm.runInContext(src, env, { filename: "case.js" });
