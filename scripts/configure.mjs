import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, "campaign.config.json");
const PHOTOS_DIR = path.join(ROOT, "content", "photos");
const DOCS_DIR = path.join(ROOT, "content", "documents");

const PHOTO_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const DOC_EXTS = new Set([".pdf", ".jpg", ".jpeg", ".png", ".webp"]);

function listMediaFiles(dir, allowedExts) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && allowedExts.has(path.extname(d.name).toLowerCase()))
    .map((d) => d.name);
}

function cleanPathInput(raw) {
  return raw.trim().replace(/^["']|["']$/g, "");
}

async function main() {
  const rl = readline.createInterface({ input, output });
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));

  console.log("\n=== Emergency Medical Fundraising Setup ===\n");
  console.log("Enter only verified facts from medical documents & ImpactGuru. Press Enter to keep current value.\n");

  const impactguruUrl = await rl.question(`Official ImpactGuru campaign URL [${config.impactguruUrl || "none"}]: `);
  if (impactguruUrl.trim()) config.impactguruUrl = impactguruUrl.trim();

  const siteUrl = await rl.question(`Cloudflare site URL for SEO/og tags (e.g. https://help-her.pages.dev) [${config.siteUrl || "none"}]: `);
  if (siteUrl.trim()) config.siteUrl = siteUrl.trim();

  const childNameEn = await rl.question(`Child display name (English) [${config.child?.displayName?.en || ""}]: `);
  if (childNameEn.trim()) {
    config.child.displayName.en = childNameEn.trim();
    const childNameHi = await rl.question(`Child display name (Hindi) [${config.child.displayName.hi || childNameEn.trim()}]: `);
    const childNameMr = await rl.question(`Child display name (Marathi) [${config.child.displayName.mr || childNameEn.trim()}]: `);
    config.child.displayName.hi = childNameHi.trim() || childNameEn.trim();
    config.child.displayName.mr = childNameMr.trim() || childNameEn.trim();
  }

  const ageEn = await rl.question(`Age (e.g. 6 years) [${config.child?.age?.en || ""}]: `);
  if (ageEn.trim()) {
    config.child.age.en = ageEn.trim();
    const ageHi = await rl.question(`Age in Hindi [${config.child.age.hi || ""}]: `);
    const ageMr = await rl.question(`Age in Marathi [${config.child.age.mr || ""}]: `);
    if (ageHi.trim()) config.child.age.hi = ageHi.trim();
    if (ageMr.trim()) config.child.age.mr = ageMr.trim();
  }

  const condEn = await rl.question(`Verified medical condition (English) [${config.medical?.conditionTitle?.en || ""}]: `);
  if (condEn.trim()) {
    config.medical.conditionTitle.en = condEn.trim();
    const condHi = await rl.question(`Verified medical condition (Hindi) [${config.medical.conditionTitle.hi || ""}]: `);
    const condMr = await rl.question(`Verified medical condition (Marathi) [${config.medical.conditionTitle.mr || ""}]: `);
    if (condHi.trim()) config.medical.conditionTitle.hi = condHi.trim();
    if (condMr.trim()) config.medical.conditionTitle.mr = condMr.trim();
  }

  const hospitalEn = await rl.question(`Hospital name & city (English) [${config.medical?.hospitalName?.en || ""}]: `);
  if (hospitalEn.trim()) {
    config.medical.hospitalName.en = hospitalEn.trim();
    const hospitalHi = await rl.question(`Hospital name & city (Hindi) [${config.medical.hospitalName.hi || ""}]: `);
    const hospitalMr = await rl.question(`Hospital name & city (Marathi) [${config.medical.hospitalName.mr || ""}]: `);
    if (hospitalHi.trim()) config.medical.hospitalName.hi = hospitalHi.trim();
    if (hospitalMr.trim()) config.medical.hospitalName.mr = hospitalMr.trim();
  }

  const amountEn = await rl.question(`Verified treatment estimate amount (e.g. ₹12,00,000) [${config.fundraising?.targetAmountFormatted?.en || ""}]: `);
  if (amountEn.trim()) {
    config.fundraising.targetAmountFormatted.en = amountEn.trim();
    config.fundraising.targetAmountFormatted.hi = amountEn.trim();
    config.fundraising.targetAmountFormatted.mr = amountEn.trim();
  }

  // Optional photo copy
  while (true) {
    const addPhoto = await rl.question("\nPaste path to a child photo to copy into content/photos/ (or press Enter to skip): ");
    const cleaned = cleanPathInput(addPhoto);
    if (!cleaned) break;
    if (fs.existsSync(cleaned)) {
      fs.mkdirSync(PHOTOS_DIR, { recursive: true });
      const base = path.basename(cleaned);
      fs.copyFileSync(cleaned, path.join(PHOTOS_DIR, base));
      console.log(`Copied photo: ${base}`);
    } else {
      console.log(`File not found: ${cleaned}`);
    }
  }

  // Register any photos currently in content/photos/
  const existingPhotos = new Set((config.photos || []).map((p) => p.file));
  for (const file of listMediaFiles(PHOTOS_DIR, PHOTO_EXTS)) {
    if (!existingPhotos.has(file)) {
      config.photos.push({
        file,
        alt: { en: "", hi: "", mr: "" },
        caption: { en: "", hi: "", mr: "" }
      });
    }
  }

  // Optional medical report copy
  while (true) {
    const addDoc = await rl.question("\nPaste path to an original medical report/estimate (PDF or image) to copy into content/documents/ (or press Enter to skip): ");
    const cleaned = cleanPathInput(addDoc);
    if (!cleaned) break;
    if (fs.existsSync(cleaned)) {
      fs.mkdirSync(DOCS_DIR, { recursive: true });
      const base = path.basename(cleaned);
      fs.copyFileSync(cleaned, path.join(DOCS_DIR, base));
      console.log(`Copied medical document: ${base}`);
    } else {
      console.log(`File not found: ${cleaned}`);
    }
  }

  // Register any documents currently in content/documents/
  const existingDocs = new Set((config.documents || []).map((d) => d.file));
  for (const file of listMediaFiles(DOCS_DIR, DOC_EXTS)) {
    if (!existingDocs.has(file)) {
      const title = await rl.question(`Short title for document "${file}" (English): `);
      const origLang = await rl.question(`Original language of "${file}" [English]: `);
      const summaryEn = await rl.question(`Optional translated/plain summary (English, or Enter to skip): `);
      const summaryHi = summaryEn.trim() ? await rl.question(`Optional translated summary (Hindi, or Enter to skip): `) : "";
      const summaryMr = summaryEn.trim() ? await rl.question(`Optional translated summary (Marathi, or Enter to skip): `) : "";
      config.documents.push({
        file,
        originalLanguage: origLang.trim() || "English",
        issuedBy: { en: "", hi: "", mr: "" },
        date: "",
        title: {
          en: title.trim() || file,
          hi: title.trim() || file,
          mr: title.trim() || file
        },
        translatedSummary: {
          en: summaryEn.trim(),
          hi: summaryHi.trim(),
          mr: summaryMr.trim()
        }
      });
    }
  }

  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + "\n", "utf8");
  rl.close();

  console.log("\nUpdated campaign.config.json. Rebuilding static site...\n");
  execSync("node scripts/build.mjs", { stdio: "inherit" });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
