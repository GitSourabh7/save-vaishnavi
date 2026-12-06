import fs from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";
import { execSync } from "node:child_process";

const DIST = path.join(process.cwd(), "dist");

const checks = [
  {
    file: "index.html",
    lang: "en",
    h1: "Help Save Her Life. Give Her a Fighting Chance.",
    support: "She is fighting a serious medical condition.",
    cta: "DONATE NOW – HELP SAVE HER LIFE"
  },
  {
    file: "en/index.html",
    lang: "en",
    h1: "Help Save Her Life. Give Her a Fighting Chance.",
    support: "She is fighting a serious medical condition.",
    cta: "DONATE NOW – HELP SAVE HER LIFE"
  },
  {
    file: "hi/index.html",
    lang: "hi",
    h1: "उसकी ज़िंदगी बचाने में मदद करें। उसे जीने का एक और मौका दें।",
    support: "वह एक गंभीर बीमारी से जूझ रही है।",
    cta: "अभी दान करें – उसकी जान बचाने में मदद करें"
  },
  {
    file: "mr/index.html",
    lang: "mr",
    h1: "तिचे प्राण वाचवण्यासाठी मदतीचा हात द्या. तिला जगण्याची आणखी एक संधी द्या.",
    support: "ती एका गंभीर आजाराशी झुंज देत आहे.",
    cta: "आत्ताच मदत करा – तिचे प्राण वाचवण्यासाठी योगदान द्या"
  }
];

for (const c of checks) {
  const html = fs.readFileSync(path.join(DIST, c.file), "utf8");
  assert.ok(html.includes(`<html lang="${c.lang}">`), `${c.file} missing <html lang>`);
  assert.ok(html.includes(c.h1), `${c.file} missing exact headline`);
  assert.ok(html.includes(c.support), `${c.file} missing supporting message`);
  assert.ok(html.includes(c.cta), `${c.file} missing exact primary CTA`);
  assert.ok(html.includes('hreflang="en"'), `${c.file} missing hreflang en`);
  assert.ok(html.includes('hreflang="hi"'), `${c.file} missing hreflang hi`);
  assert.ok(html.includes('hreflang="mr"'), `${c.file} missing hreflang mr`);
  assert.ok(html.includes('hreflang="x-default"'), `${c.file} missing hreflang x-default`);
  assert.ok(html.includes('http://impactguru.com/s/GVhdJM'), `${c.file} missing ImpactGuru URL`);
  assert.ok(!html.includes('<aside class="setup-banner"'), `${c.file} should not show setup banner`);
  assert.ok(html.includes('vaishnavi-portrait-2.jpg'), `${c.file} missing primary photo`);
  assert.ok(html.includes('shanti-pathology-lab-reports.pdf'), `${c.file} missing PDF document`);
  assert.ok(html.includes('https://sourabh.indevs.in'), `${c.file} missing footer credit link`);
  assert.ok(html.includes('data-wa-variant="en"') && html.includes('data-wa-variant="hi"') && html.includes('data-wa-variant="mr"'), `${c.file} missing WhatsApp language variants`);
  assert.ok(!html.includes('id="share-whatsapp-btn"') && !html.includes('id="hero-whatsapp-btn"'), `${c.file} should not contain redundant Share on WhatsApp button`);
  assert.ok(html.includes('class="btn-icon"'), `${c.file} missing social icons`);
}

assert.ok(fs.existsSync(path.join(DIST, "_headers")), "Missing dist/_headers for Cloudflare Pages");
assert.ok(fs.existsSync(path.join(DIST, "404.html")), "Missing dist/404.html");
assert.ok(fs.existsSync(path.join(DIST, "assets", "main.css")), "Missing dist/assets/main.css");
assert.ok(fs.existsSync(path.join(DIST, "assets", "app.js")), "Missing dist/assets/app.js");

execSync("node --check dist/assets/app.js", { stdio: "inherit" });
execSync("node --check scripts/build.mjs", { stdio: "inherit" });
execSync("node --check scripts/configure.mjs", { stdio: "inherit" });

console.log("Verified all static HTML routes (/ , /en/ , /hi/ , /mr/), exact localized copy, hreflang tags, JS syntax, and Cloudflare _headers.");
