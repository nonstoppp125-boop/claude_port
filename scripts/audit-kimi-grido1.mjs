import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const read = (path) => readFileSync(path, "utf8");
const html = read("kimi-grido1.html");
const part01 = read("reference/kimi-grido1/part-01-head-tokens-base.html");
const part02 = read("reference/kimi-grido1/part-02-layout-css.html");
const part03 = read("reference/kimi-grido1/part-03-html-markup.html");
const part04 = read("reference/kimi-grido1/part-04-js-engine.html");
const part05 = read("reference/kimi-grido1/part-05-hero-ui.html");
const part07 = read("reference/kimi-grido1/part-07-hero-scene-b.html");
const part08d = read("reference/kimi-grido1/part-08d-season-map-lap-halftone-dissolve.html");
const part08a = read("reference/kimi-grido1/part-08a-season-css-map-vectors.html");
const part10 = read("reference/kimi-grido1/part-10-hero-wrapper-boot.html");
const part08b = read("reference/kimi-grido1/part-08b-season-circuit-path.ts");
const part08c = read("reference/kimi-grido1/part-08c-season-map-dots.ts");

function count(source, token) {
  return source.split(token).length - 1;
}

function assertBalanced(source, open, close, label) {
  let depth = 0;
  let quote = "";
  let escaped = false;
  let comment = false;

  for (let i = 0; i < source.length; i += 1) {
    const c = source[i];
    const next = source[i + 1];

    if (comment) {
      if (c === "*" && next === "/") {
        comment = false;
        i += 1;
      }
      continue;
    }

    if (quote) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (c === "\\") {
        escaped = true;
        continue;
      }
      if (c === quote) quote = "";
      continue;
    }

    if (c === "/" && next === "*") {
      comment = true;
      i += 1;
      continue;
    }
    if (c === "'" || c === '"') {
      quote = c;
      continue;
    }
    if (c === open) depth += 1;
    if (c === close) {
      depth -= 1;
      assert.ok(depth >= 0, label + ": unexpected " + close);
    }
  }

  assert.equal(depth, 0, label + ": unbalanced " + open + close);
  assert.equal(quote, "", label + ": unterminated string");
  assert.equal(comment, false, label + ": unterminated comment");
}

const requiredParts = [
  "part-01-head-tokens-base.html",
  "part-02-layout-css.html",
  "part-03-html-markup.html",
  "part-04-js-engine.html",
  "part-05-hero-ui.html",
  "part-06-hero-scene-a.html",
  "part-07-hero-scene-b.html",
  "part-08a-season-css-map-vectors.html",
  "part-08b-season-circuit-path.ts",
  "part-08c-season-map-dots.ts",
  "part-08d-season-map-lap-halftone-dissolve.html",
  "part-09-timeline-paddock-footer.html",
  "part-09b-timeline-paddock-calendar-footer.js",
  "part-10-hero-wrapper-boot.html",
];

for (const file of requiredParts) {
  read("reference/kimi-grido1/" + file);
}
console.log("PASS: all " + requiredParts.length + " source parts exist");

assert.ok(part07.includes("Promise.allSettled(["), "Hero asset requests must settle together so partial successes can be released");
assert.ok(part07.includes("dracoLoader.dispose();"), "DRACO decoder resources must be released after asset requests settle");
assert.ok(part07.includes("if (failed)") && part07.includes("disposeDetached(result.value)"), "Successful assets must be disposed when a parallel request fails");
assert.ok(part07.includes("if (this.disposed)") && part07.includes("...headMaps, helmetGltf, noise"), "Late asset success after timeout must release detached resources");
assert.ok(html.includes("Promise.allSettled(["), "Assembled page must include settled hero asset loading");
console.log("PASS: hero asset failure and late-resolution cleanup guards");

assert.ok(part07.includes("if (this.disposed) return;") && part07.includes("collectTexture(this.scene.environment);"), "Hero disposal must be idempotent and release the PMREM environment texture");
assert.ok(part07.includes("this.revealUniforms") && part07.includes("material.uniforms"), "Hero disposal must collect textures held by shader uniforms");
console.log("PASS: idempotent hero disposal includes scene and shader textures");



assert.ok(part03.includes("<!-- SCRIPTS: Part 4 onward go here -->"), "Part 03 script marker must be closed");
assert.ok(html.includes("<!-- SCRIPTS: Part 4 onward go here -->"), "assembled script marker must be closed");
assert.equal(count(part03, "<!--"), count(part03, "-->"), "Part 03 HTML comments must be balanced");
assert.equal(count(html, "<!--"), count(html, "-->"), "assembled HTML comments must be balanced");
console.log("PASS: HTML comment markers are balanced");

assert.ok(part04.includes("rootMargin = el.dataset.margin || rootMargin;"), "Part 04 bindGate margin override missing");
assert.ok(html.includes("rootMargin = el.dataset.margin || rootMargin;"), "assembled bindGate margin override missing");
console.log("PASS: bindGate margin override is present in source and page");

const circuitMatch = part08b.match(/const CIRCUIT_PATH\s*=\s*\[([\s\S]*?)\n\];/);
assert.ok(circuitMatch, "CIRCUIT_PATH array not found");
const points = [...circuitMatch[1].matchAll(/\[\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\]/g)];
assert.equal(points.length, 907, "CIRCUIT_PATH sample count changed; review before updating this assertion");
assert.equal(points[0][1], points.at(-1)[1], "CIRCUIT_PATH must close at its starting X");
assert.equal(points[0][2], points.at(-1)[2], "CIRCUIT_PATH must close at its starting Y");
console.log("PASS: CIRCUIT_PATH has 907 closed samples");

assert.ok(part08c.includes("Rebuilt runtime fallback"), "Part 08C fallback provenance must remain documented");
assert.ok(part08c.includes("TRACK_RIBBON"), "Part 08C must derive its fallback from TRACK_RIBBON");
assert.ok(part08c.includes("count: columns.length"), "Part 08C runtime dot count must be computed from generated points");
console.log("PASS: Part 08C fallback is documented and count is runtime-derived");

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
assert.equal(new Set(ids).size, ids.length, "Duplicate HTML id found");
const idSet = new Set(ids);
const anchors = [...new Set([...html.matchAll(/\bhref=["']#([^"']+)["']/g)].map((match) => match[1]))];
for (const anchor of anchors) {
  assert.ok(idSet.has(anchor), "Missing internal anchor target: #" + anchor);
}
console.log("PASS: " + ids.length + " unique IDs and " + anchors.length + " valid internal anchors");

assert.ok(html.includes('class="skip-link" href="#main-content"'), "Keyboard skip link missing");
assert.ok(html.includes('<main id="main-content" tabindex="-1">'), "Main landmark missing");
assert.ok(part02.includes(".skip-link:focus") && html.includes(".skip-link:focus"), "Skip link CSS missing from source or page");
assert.ok(part03.includes('<main id="main-content" tabindex="-1">'), "Main landmark missing from Part 03");
assert.ok(part10.includes("scene asset load timed out after 15 seconds"), "Hero loading watchdog missing from Part 10");
assert.ok(html.includes("scene asset load timed out after 15 seconds"), "Hero loading watchdog missing from assembled page");
assert.ok(html.includes("Unofficial fan-made concept."), "Fan concept disclaimer missing");
assert.ok(!html.includes('href="https://instagram.com"') && !html.includes('href="https://x.com"') && !html.includes('href="https://youtube.com"'), "Generic social placeholder URL remains");
const blankLinks = [...html.matchAll(/<a\b(?=[^>]*target="_blank")[^>]*>/g)].map((match) => match[0]);
assert.ok(blankLinks.every((link) => /rel="[^"]*noopener/.test(link)), "External new-tab link missing noopener");
console.log("PASS: accessibility landmarks, hero timeout fallback, disclaimer and official links");
assert.ok(part03.includes('href="https://www.formula1.com/en/drivers/kimi-antonelli"'), "Official Formula 1 driver profile link missing");
assert.ok(part03.includes('href="https://www.instagram.com/kimi.antonelli/"') && part03.includes('aria-label="Kimi Antonelli on Instagram"'), "Kimi Instagram link or label missing");
assert.ok(part03.includes('href="https://x.com/MercedesAMGF1"') && part03.includes('aria-label="Mercedes-AMG F1 on X"'), "Mercedes X link or explicit team label missing");
assert.ok(part03.includes('href="https://www.youtube.com/@mercedesamgf1"') && part03.includes('aria-label="Mercedes-AMG F1 on YouTube"'), "Mercedes YouTube link or explicit team label missing");
console.log("PASS: official driver profile and clearly labelled social destinations");
assert.ok(!/\beval\s*\(/.test(html) && !/new\s+Function\s*\(/.test(html) && !/document\.write\s*\(/.test(html), "Unsafe dynamic code execution pattern found");
assert.ok(!/href=["']javascript:/i.test(html) && !/\son(?:click|load|error|mouseover|keydown)=/i.test(html), "Unsafe URL or inline event handler found");
console.log("PASS: no eval/Function/document.write, javascript URLs or inline event handlers");
assert.ok(part01.includes('<meta property="og:title" content="Kimi Antonelli — GRIDO1 Racing Systems">'), "Open Graph title missing from source head");
assert.ok(html.includes('<meta property="og:title" content="Kimi Antonelli — GRIDO1 Racing Systems">'), "Open Graph title missing from assembled page");
assert.ok(part01.includes('<meta name="twitter:card" content="summary">') && html.includes('<meta name="twitter:card" content="summary">'), "Twitter summary metadata missing");
assert.ok(part01.includes('<link rel="icon" href="data:image/svg+xml,' ) && html.includes('<link rel="icon" href="data:image/svg+xml,'), "Inline SVG favicon missing");
const realHtml = html.replace(/<!--[\s\S]*?-->/g, "");
const imageTags = [...realHtml.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]).filter((tag) => !tag.includes('data-asset="path"'));
assert.ok(imageTags.length > 0, "No image elements found for alt audit");
assert.ok(imageTags.every((tag) => /\balt\s*=/.test(tag)), "An image element is missing its alt attribute");
console.log("PASS: Open Graph/Twitter metadata, inline favicon and " + imageTags.length + " image alt attributes");
const buttonElements = [...realHtml.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)];
assert.ok(buttonElements.every((match) => /\baria-label\s*=|\btitle\s*=/.test(match[1]) || match[2].replace(/<[^>]+>/g, "").trim().length > 0), "A button is missing an accessible name");
console.log("PASS: " + buttonElements.length + " button controls have accessible names");
const anchorElements = [...realHtml.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
assert.ok(anchorElements.every((match) => /\baria-label\s*=/.test(match[1]) || match[2].replace(/<[^>]+>/g, "").trim().length > 0 || /<img\b[^>]*\balt=["'][^"']+["']/i.test(match[2])), "A link is missing an accessible name");
assert.equal([...realHtml.matchAll(/<main\b/gi)].length, 1, "The page must contain exactly one main landmark");
console.log("PASS: " + anchorElements.length + " links have accessible names and one main landmark");
const svgElements = [...realHtml.matchAll(/<svg\b([^>]*)>/gi)];
assert.ok(svgElements.every((match) => /aria-hidden="true"|role="img"|aria-label=|aria-labelledby=/.test(match[1])), "An SVG is missing an accessible name or decorative hidden state");
assert.ok(part03.includes('<canvas id="hero-canvas" aria-hidden="true">') && part03.includes('class="season__frame" id="season-frame" aria-hidden="true"'), "Decorative canvas content must be hidden from assistive technology");
console.log("PASS: " + svgElements.length + " SVGs and decorative canvas accessibility");
assert.ok(part05.includes('el.setAttribute("role", "dialog")') && part05.includes('el.setAttribute("aria-modal", "true")'), "Mobile menu dialog semantics missing");
assert.ok(part05.includes('closeBtn.setAttribute("aria-label", "Close menu")'), "Mobile menu close button accessible name missing");
assert.ok(part05.includes('if (e.key === "Escape")') && part05.includes('if (e.key === "Tab" && sheet)'), "Mobile menu Escape and Tab keyboard handling missing");
assert.ok(part05.includes("sheet.closeBtn.focus()") && part05.includes('burger.focus({ preventScroll: true })'), "Mobile menu focus entry/return missing");
console.log("PASS: mobile menu dialog semantics, keyboard handling and focus restoration");
assert.ok(part08d.includes("if (w >= 1024)") && part08d.includes("s = w / TRACK_BOX.width"), "Season stage must retain desktop cover-fit and narrow-screen track-fit paths");
assert.ok(part08d.includes("new ResizeObserver(fitStage).observe(frame)"), "Season stage must refit when its frame resizes");
console.log("PASS: responsive season stage fit paths and resize observer");
assert.ok(part08a.includes("@media (max-width: 1023px)") && part08a.includes("@media (max-width: 639px)"), "Season responsive CSS breakpoints missing");
assert.ok(part02.includes("@media (prefers-reduced-motion: reduce)") && part04.includes('const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;'), "Reduced-motion preference handling missing");
assert.ok(part04.includes("if (!REDUCED)") && part04.includes("if (REDUCED)"), "Reduced-motion animation bypass missing");
console.log("PASS: mobile CSS breakpoints and reduced-motion behavior");

const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((match) => match[1]);
assert.ok(styles.length > 0, "No CSS style blocks found");
for (let i = 0; i < styles.length; i += 1) {
  assertBalanced(styles[i], "{", "}", "CSS block " + (i + 1) + " braces");
  assertBalanced(styles[i], "(", ")", "CSS block " + (i + 1) + " parentheses");
}
console.log("PASS: " + styles.length + " CSS blocks have balanced braces and parentheses");

const moduleMatch = html.match(/<script type="module">([\s\S]*?)<\/script>/i);
assert.ok(moduleMatch, "Inline module script not found");
const tempDir = mkdtempSync(join(tmpdir(), "kimi-grido1-audit-"));
try {
  const modulePath = join(tempDir, "page.mjs");
  writeFileSync(modulePath, moduleMatch[1], "utf8");
  execFileSync(process.execPath, ["--check", modulePath], { stdio: "inherit" });
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
console.log("PASS: assembled JavaScript module syntax");
console.log("NOTE: browser rendering, WebGL, network assets and interaction tests require a browser and are not covered by this static audit.");
