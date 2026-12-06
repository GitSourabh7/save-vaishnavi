import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");
const LOCALES_DIR = path.join(ROOT, "src", "locales");
const CONFIG_PATH = path.join(ROOT, "campaign.config.json");
const PHOTOS_SRC = path.join(ROOT, "content", "photos");
const DOCS_SRC = path.join(ROOT, "content", "documents");

const LANGS = ["en", "hi", "mr"];

const ICONS = {
  whatsapp: `<svg class="btn-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.77 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.15-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.82 2.02.89 2.17.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.64-.08.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.34.08.13.08.74-.16 1.42z"/></svg>`,
  facebook: `<svg class="btn-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.24-1.46 1.49-1.46H16.7V4.94c-.3-.04-1.33-.13-2.53-.13-2.5 0-4.22 1.53-4.22 4.34V11H7.2v3h2.75v8h3.55z"/></svg>`,
  copy: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  share: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>`,
  doc: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function pickLocalized(field, lang, fallback = "") {
  if (!field) return fallback;
  if (typeof field === "string") return field.trim() || fallback;
  const val = field[lang] || field.en || "";
  return String(val).trim() || fallback;
}

function normalizeSiteUrl(url) {
  if (!url) return "";
  return String(url).trim().replace(/\/+$/, "");
}

function absoluteOrRelative(siteUrl, routePath) {
  if (!siteUrl) return routePath;
  return `${siteUrl}${routePath}`;
}

function ensureCleanDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function copyMediaDir(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  if (!fs.existsSync(srcDir)) return;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (entry.name.toLowerCase() === "readme.txt" || entry.name.startsWith(".")) continue;
    fs.copyFileSync(path.join(srcDir, entry.name), path.join(destDir, entry.name));
  }
}

function isPdf(fileName) {
  return path.extname(fileName || "").toLowerCase() === ".pdf";
}

function normalizeImpactGuruUrl(url) {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}

function renderPage({ lang, t, locales, config, isRootHome }) {
  const siteUrl = normalizeSiteUrl(config.siteUrl);
  const impactguruUrl = normalizeImpactGuruUrl(config.impactguruUrl);
  const routePath = isRootHome ? "/" : `/${lang}/`;
  const canonicalUrl = absoluteOrRelative(siteUrl, isRootHome ? "/en/" : `/${lang}/`);
  const enUrl = absoluteOrRelative(siteUrl, "/en/");
  const hiUrl = absoluteOrRelative(siteUrl, "/hi/");
  const mrUrl = absoluteOrRelative(siteUrl, "/mr/");
  const defaultUrl = absoluteOrRelative(siteUrl, "/");

  const photos = Array.isArray(config.photos) ? config.photos.filter((p) => p && p.file) : [];
  const documents = Array.isArray(config.documents) ? config.documents.filter((d) => d && d.file) : [];
  const primaryPhoto = photos[0] || null;
  const ogImageUrl = primaryPhoto ? absoluteOrRelative(siteUrl, `/media/photos/${encodeURIComponent(primaryPhoto.file)}`) : "";

  const childName = pickLocalized(config.child?.displayName, lang);
  const childAge = pickLocalized(config.child?.age, lang);
  const childLocation = pickLocalized(config.child?.location, lang);
  const whoText = [childName, childAge, childLocation].filter(Boolean).join(" • ");

  const conditionTitle = pickLocalized(config.medical?.conditionTitle, lang);
  const verifiedSummary = pickLocalized(config.medical?.verifiedSummary, lang);
  const hospitalName = pickLocalized(config.medical?.hospitalName, lang);
  const treatmentPlan = pickLocalized(config.medical?.treatmentPlan, lang);
  const urgencyReason = pickLocalized(config.medical?.urgencyReason, lang);
  const targetAmount = pickLocalized(config.fundraising?.targetAmountFormatted, lang);
  const estimateDate = String(config.fundraising?.estimateDate || "").trim();
  const breakdown = Array.isArray(config.fundraising?.costBreakdown) ? config.fundraising.costBreakdown : [];

  const contact = config.familyContact || {};
  const contactName = String(contact.contactName || "").trim();
  const contactRel = pickLocalized(contact.relationship, lang);
  const contactPhone = String(contact.phone || "").trim();
  const contactWa = String(contact.whatsappNumber || "").trim();
  const contactEmail = String(contact.email || "").trim();
  const contactCity = pickLocalized(contact.cityState, lang);
  const hasContact = Boolean(contactName || contactPhone || contactWa || contactEmail || contactCity);

  const missingItems = [];
  if (!impactguruUrl) missingItems.push(t.errors.setupBannerItems.url);
  if (!childName && !conditionTitle) missingItems.push(t.errors.setupBannerItems.child);
  if (photos.length === 0) missingItems.push(t.errors.setupBannerItems.photos);
  if (documents.length === 0) missingItems.push(t.errors.setupBannerItems.documents);

  const setupBannerHtml = missingItems.length
    ? `<aside class="setup-banner" role="note">
        <div class="container">
          <strong>${escapeHtml(t.errors.setupBannerTitle)}</strong>
          <ul>${missingItems.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </div>
      </aside>`
    : "";

  const donateHref = impactguruUrl || "#official-campaign";
  const donateTargetAttrs = impactguruUrl ? `target="_blank" rel="noopener noreferrer"` : "";
  const donateAriaLabel = impactguruUrl
    ? `${t.hero.primaryCta} (${t.a11y.externalLinkNote})`
    : t.hero.primaryCta;

  const photoMarkup = primaryPhoto
    ? `<img id="hero-main-photo" src="/media/photos/${encodeURIComponent(primaryPhoto.file)}" alt="${escapeHtml(
        pickLocalized(primaryPhoto.alt, lang, t.hero.photoAltFallback)
      )}" fetchpriority="high" decoding="async">`
    : `<div class="photo-placeholder">
        <div class="photo-placeholder-title">${escapeHtml(t.hero.photoPendingTitle)}</div>
        <div>${escapeHtml(t.hero.photoPendingDesc)}</div>
      </div>`;

  const thumbsMarkup =
    photos.length > 1
      ? `<div class="photo-thumbs" role="group" aria-label="${escapeHtml(t.a11y.selectPhoto)}">
          ${photos
            .map((p, idx) => {
              const pSrc = `/media/photos/${encodeURIComponent(p.file)}`;
              const pAlt = pickLocalized(p.alt, lang, t.hero.photoAltFallback);
              const pCap = pickLocalized(p.caption, lang, "");
              return `<button type="button" class="photo-thumb-btn ${idx === 0 ? "is-active" : ""}" data-photo-index="${idx}" data-photo-src="${escapeHtml(
                pSrc
              )}" data-photo-alt="${escapeHtml(pAlt)}" data-photo-caption="${escapeHtml(pCap)}" aria-label="${escapeHtml(
                `${t.a11y.selectPhoto} ${idx + 1}`
              )}" aria-pressed="${idx === 0 ? "true" : "false"}">
                <img src="${escapeHtml(pSrc)}" alt="" loading="lazy" decoding="async">
              </button>`;
            })
            .join("")}
        </div>`
      : "";

  const primaryCaption = primaryPhoto ? pickLocalized(primaryPhoto.caption, lang, "") : "";

  const breakdownHtml =
    breakdown.length > 0
      ? `<ul class="breakdown-list">
          ${breakdown
            .map(
              (row) => `<li class="breakdown-item">
                <span>${escapeHtml(pickLocalized(row.label, lang))}</span>
                <strong>${escapeHtml(pickLocalized(row.amountFormatted, lang))}</strong>
              </li>`
            )
            .join("")}
        </ul>`
      : `<p>${escapeHtml(t.fundraising.breakdownFallback)}</p>`;

  const documentsHtml =
    documents.length > 0
      ? `<div class="doc-grid">
          ${documents
            .map((doc) => {
              const docSrc = `/media/documents/${encodeURIComponent(doc.file)}`;
              const pdf = isPdf(doc.file);
              const docTitle = pickLocalized(doc.title, lang, doc.file);
              const docSummary = pickLocalized(doc.translatedSummary, lang, "");
              const docIssuedBy = pickLocalized(doc.issuedBy, lang, "");
              const docDate = String(doc.date || "").trim();
              const docOrigLang = String(doc.originalLanguage || "English").trim();

              return `<article class="doc-card">
                <div class="doc-preview-box">
                  ${
                    pdf
                      ? `<div class="doc-pdf-badge">
                          <span class="doc-pdf-icon">PDF</span>
                          <span>${escapeHtml(docTitle)}</span>
                        </div>`
                      : `<img src="${escapeHtml(docSrc)}" alt="${escapeHtml(docTitle)}" loading="lazy" decoding="async">`
                  }
                </div>
                <div class="doc-body">
                  <h3 class="doc-title">${escapeHtml(docTitle)}</h3>
                  <div class="doc-meta">
                    <span><strong>${escapeHtml(t.documents.originalLanguageLabel)}:</strong> ${escapeHtml(docOrigLang)}</span>
                    ${docIssuedBy ? `<span><strong>${escapeHtml(t.documents.issuedByLabel)}:</strong> ${escapeHtml(docIssuedBy)}</span>` : ""}
                    ${docDate ? `<span><strong>${escapeHtml(t.documents.dateLabel)}:</strong> ${escapeHtml(docDate)}</span>` : ""}
                  </div>
                  ${
                    docSummary
                      ? `<span class="translation-badge">${escapeHtml(t.documents.translatedSummaryBadge)}</span>
                         <p class="doc-summary">${escapeHtml(docSummary)}</p>`
                      : ""
                  }
                  <div class="doc-actions">
                    <button type="button" class="btn btn-primary-soft" data-open-doc data-doc-src="${escapeHtml(
                      docSrc
                    )}" data-doc-type="${pdf ? "pdf" : "image"}" data-doc-title="${escapeHtml(docTitle)}">
                      ${escapeHtml(pdf ? t.documents.openPdfBtn : t.documents.viewDocumentBtn)}
                    </button>
                    <a class="btn btn-secondary" href="${escapeHtml(docSrc)}" target="_blank" rel="noopener noreferrer" download>
                      ${escapeHtml(t.documents.downloadBtn)}
                    </a>
                  </div>
                </div>
              </article>`;
            })
            .join("")}
        </div>`
      : `<div class="card">
          <h3>${escapeHtml(t.documents.pendingTitle)}</h3>
          <p>${escapeHtml(t.documents.pendingDesc)}</p>
        </div>`;

  const contactHtml = hasContact
    ? `<div class="contact-grid">
        ${contactName ? `<div><strong>${escapeHtml(t.trust.contactPersonLabel)}:</strong> ${escapeHtml(contactName)}</div>` : ""}
        ${contactRel ? `<div><strong>${escapeHtml(t.trust.relationshipLabel)}:</strong> ${escapeHtml(contactRel)}</div>` : ""}
        ${
          contactPhone
            ? `<div><strong>${escapeHtml(t.trust.phoneLabel)}:</strong> <a href="tel:${escapeHtml(
                contactPhone.replace(/\s+/g, "")
              )}">${escapeHtml(contactPhone)}</a></div>`
            : ""
        }
        ${
          contactWa
            ? `<div><strong>${escapeHtml(t.trust.whatsappLabel)}:</strong> <a href="https://wa.me/${escapeHtml(
                contactWa.replace(/[^\d]/g, "")
              )}" target="_blank" rel="noopener noreferrer">${escapeHtml(contactWa)}</a></div>`
            : ""
        }
        ${
          contactEmail
            ? `<div><strong>${escapeHtml(t.trust.emailLabel)}:</strong> <a href="mailto:${escapeHtml(contactEmail)}">${escapeHtml(
                contactEmail
              )}</a></div>`
            : ""
        }
        ${contactCity ? `<div><strong>${escapeHtml(t.trust.cityLabel)}:</strong> ${escapeHtml(contactCity)}</div>` : ""}
      </div>`
    : `<p>${escapeHtml(t.trust.contactPending)}</p>`;

  const uiPayload = JSON.stringify({
    lang,
    siteUrl,
    impactguruUrl,
    missingUrlError: t.errors.missingImpactGuruUrl,
    copySuccess: t.share.copySuccess,
    copyError: t.share.copyError,
    shareFailed: t.share.shareFailed,
    modalTitleFallback: t.documents.modalTitleFallback,
    docUnavailable: t.a11y.documentUnavailable,
    shareMessages: {
      en: locales.en.shareMessages.en,
      hi: locales.hi.shareMessages.hi,
      mr: locales.mr.shareMessages.mr
    }
  }).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(t.seo.title)}</title>
  <meta name="description" content="${escapeHtml(t.seo.description)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}">
  <link rel="alternate" hreflang="hi" href="${escapeHtml(hiUrl)}">
  <link rel="alternate" hreflang="mr" href="${escapeHtml(mrUrl)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(defaultUrl)}">

  <meta property="og:type" content="website">
  <meta property="og:locale" content="${escapeHtml(t.locale)}">
  <meta property="og:locale:alternate" content="en_IN">
  <meta property="og:locale:alternate" content="hi_IN">
  <meta property="og:locale:alternate" content="mr_IN">
  <meta property="og:title" content="${escapeHtml(t.seo.ogTitle)}">
  <meta property="og:description" content="${escapeHtml(t.seo.ogDescription)}">
  <meta property="og:url" content="${escapeHtml(absoluteOrRelative(siteUrl, routePath))}">
  ${ogImageUrl ? `<meta property="og:image" content="${escapeHtml(ogImageUrl)}">` : ""}

  <meta name="twitter:card" content="${ogImageUrl ? "summary_large_image" : "summary"}">
  <meta name="twitter:title" content="${escapeHtml(t.seo.ogTitle)}">
  <meta name="twitter:description" content="${escapeHtml(t.seo.ogDescription)}">
  ${ogImageUrl ? `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">` : ""}

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/main.css">
</head>
<body>
  <a class="skip-link" href="#main-content">${escapeHtml(t.a11y.skipToContent)}</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand-mark" href="${escapeHtml(routePath)}">
        <span class="brand-dot" aria-hidden="true"></span>
        <span>${escapeHtml(t.nav.brandBadge)}</span>
      </a>

      <nav class="header-nav" aria-label="${escapeHtml(t.a11y.mainNav)}">
        <a href="#story">${escapeHtml(t.nav.story)}</a>
        <a href="#medical-documents">${escapeHtml(t.nav.documents)}</a>
        <a href="#treatment-cost">${escapeHtml(t.nav.requirement)}</a>
        <a href="#share-appeal">${escapeHtml(t.nav.share)}</a>
        <a href="#faq">${escapeHtml(t.nav.faq)}</a>
        <a href="#family-contact">${escapeHtml(t.nav.contact)}</a>
      </nav>

      <nav class="lang-switcher" aria-label="${escapeHtml(t.a11y.languageSwitcher)}">
        <a class="lang-link ${lang === "en" ? "is-active" : ""}" href="/en/" hreflang="en" data-lang-choice="en" ${
          lang === "en" ? 'aria-current="page"' : ""
        }>English</a>
        <a class="lang-link ${lang === "hi" ? "is-active" : ""}" href="/hi/" hreflang="hi" data-lang-choice="hi" ${
          lang === "hi" ? 'aria-current="page"' : ""
        }>हिंदी</a>
        <a class="lang-link ${lang === "mr" ? "is-active" : ""}" href="/mr/" hreflang="mr" data-lang-choice="mr" ${
          lang === "mr" ? 'aria-current="page"' : ""
        }>मराठी</a>
      </nav>
    </div>
    <nav class="container mobile-quick-nav" aria-label="${escapeHtml(t.a11y.mainNav)}">
      <a href="#medical-documents">${escapeHtml(t.nav.documents)}${documents.length ? ` (${documents.length})` : ""}</a>
      <a href="#treatment-cost">${escapeHtml(t.nav.requirement)}</a>
      <a href="#story">${escapeHtml(t.nav.story)}</a>
      <a href="#share-appeal">${escapeHtml(t.nav.share)}</a>
      <a href="#family-contact">${escapeHtml(t.nav.contact)}</a>
    </nav>
  </header>

  ${setupBannerHtml}

  <main id="main-content">
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-lead">
          <div class="urgent-pill">${escapeHtml(t.hero.urgentTag)}</div>
          <h1>${escapeHtml(t.hero.headline)}</h1>
          <p class="hero-support">${escapeHtml(t.hero.supportingMessage)}</p>
        </div>

        <div class="hero-media-card">
          <div class="hero-photo-frame">${photoMarkup}</div>
          ${thumbsMarkup}
          <p id="hero-photo-caption" class="photo-caption" ${primaryCaption ? "" : "hidden"}>${escapeHtml(primaryCaption)}</p>
        </div>

        <div class="hero-actions-col">
          <div class="facts-card">
            <div class="fact-item">
              <span class="fact-label">${escapeHtml(t.hero.whoLabel)}</span>
              <span class="fact-value ${whoText ? "" : "is-pending"}">${escapeHtml(whoText || t.hero.whoFallback)}</span>
            </div>
            <div class="fact-item">
              <span class="fact-label">${escapeHtml(t.hero.conditionLabel)}</span>
              <span class="fact-value ${conditionTitle ? "" : "is-pending"}">${escapeHtml(conditionTitle || t.hero.conditionFallback)}</span>
            </div>
            <div class="fact-item">
              <span class="fact-label">${escapeHtml(t.hero.hospitalLabel)}</span>
              <span class="fact-value ${hospitalName ? "" : "is-pending"}">${escapeHtml(hospitalName || t.hero.hospitalFallback)}</span>
            </div>
            <div class="fact-item">
              <span class="fact-label">${escapeHtml(t.hero.goalLabel)}</span>
              <span class="fact-value ${targetAmount ? "is-goal" : "is-pending"}">${escapeHtml(targetAmount || t.hero.goalFallback)}</span>
            </div>
          </div>

          <div class="cta-stack">
            <a class="btn btn-donate ${impactguruUrl ? "" : "is-disabled"}" href="${escapeHtml(
              donateHref
            )}" ${donateTargetAttrs} data-donate-cta aria-label="${escapeHtml(donateAriaLabel)}">
              ${escapeHtml(t.hero.primaryCta)}
            </a>
            <div id="cta-error-note" class="inline-warning" role="alert" ${impactguruUrl ? "hidden" : ""}>
              ${escapeHtml(t.hero.ctaPendingNote)}
            </div>
            <div class="btn-row">
              <a class="btn btn-secondary" href="#medical-documents">${ICONS.doc}<span>${escapeHtml(t.hero.secondaryDocumentsCta)}</span></a>
              <a class="btn btn-share-jump" href="#share-appeal">${ICONS.share}<span>${escapeHtml(
                t.hero.secondaryShareCta
              )}</span></a>
            </div>
          </div>
          <p class="redirect-note">${escapeHtml(t.hero.redirectNote)}</p>
        </div>
      </div>
    </section>

    <section id="story" class="section section-tint">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${escapeHtml(t.story.eyebrow)}</span>
          <h2>${escapeHtml(t.story.title)}</h2>
          <p>${escapeHtml(t.story.subtitle)}</p>
        </div>

        <div class="cards-grid-2">
          <article class="card">
            <h3>${escapeHtml(t.story.treatmentPlanTitle)}</h3>
            <p>${escapeHtml(verifiedSummary || treatmentPlan || t.story.treatmentPlanFallback)}</p>
          </article>
          <article class="card">
            <h3>${escapeHtml(t.story.urgencyTitle)}</h3>
            <p>${escapeHtml(urgencyReason || t.story.urgencyFallback)}</p>
          </article>
        </div>

        <h3 style="margin: 26px 0 14px;">${escapeHtml(t.story.howToHelpTitle)}</h3>
        <div class="cards-grid-3">
          <article class="card">
            <span class="step-num">1</span>
            <h3>${escapeHtml(t.story.step1Title)}</h3>
            <p>${escapeHtml(t.story.step1Desc)}</p>
          </article>
          <article class="card">
            <span class="step-num">2</span>
            <h3>${escapeHtml(t.story.step2Title)}</h3>
            <p>${escapeHtml(t.story.step2Desc)}</p>
          </article>
          <article class="card">
            <span class="step-num">3</span>
            <h3>${escapeHtml(t.story.step3Title)}</h3>
            <p>${escapeHtml(t.story.step3Desc)}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="treatment-cost" class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${escapeHtml(t.fundraising.eyebrow)}</span>
          <h2>${escapeHtml(t.fundraising.title)}</h2>
          <p>${escapeHtml(t.fundraising.subtitle)}</p>
        </div>

        <div class="finance-panel">
          <div class="finance-highlight" id="official-campaign">
            <span class="eyebrow">${escapeHtml(t.fundraising.requiredLabel)}</span>
            <div class="finance-amount">${escapeHtml(targetAmount || t.hero.goalFallback)}</div>

            <div class="finance-meta">
              ${
                estimateDate
                  ? `<div class="finance-meta-row">
                      <span class="finance-meta-label">${escapeHtml(t.fundraising.estimateDateLabel)}</span>
                      <strong>${escapeHtml(estimateDate)}</strong>
                    </div>`
                  : ""
              }
              <div class="finance-meta-row">
                <span class="finance-meta-label">${escapeHtml(t.fundraising.platformLabel)}</span>
                <strong>${escapeHtml(t.fundraising.platformValue)}</strong>
              </div>
              <div class="finance-meta-row">
                <span class="finance-meta-label">${escapeHtml(t.fundraising.officialLinkLabel)}</span>
                <span class="official-url-box">${escapeHtml(impactguruUrl || t.fundraising.linkPending)}</span>
              </div>
            </div>

            <a class="btn btn-donate ${impactguruUrl ? "" : "is-disabled"}" style="width:100%;" href="${escapeHtml(
              donateHref
            )}" ${donateTargetAttrs} data-donate-cta>
              ${escapeHtml(t.hero.primaryCta)}
            </a>
          </div>

          <div class="card">
            <h3>${escapeHtml(t.fundraising.breakdownTitle)}</h3>
            ${breakdownHtml}
            <div class="notice-box" style="margin-top:18px;margin-bottom:0;">
              <strong>${escapeHtml(t.fundraising.noDirectPaymentTitle)}</strong>
              <p>${escapeHtml(t.fundraising.noDirectPaymentDesc)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="medical-documents" class="section section-tint">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${escapeHtml(t.documents.eyebrow)}</span>
          <h2>${escapeHtml(t.documents.title)}</h2>
          <p>${escapeHtml(t.documents.subtitle)}</p>
        </div>

        <div class="notice-box">
          <strong>${escapeHtml(t.documents.originalLanguageNoticeTitle)}</strong>
          <p>${escapeHtml(t.documents.originalLanguageNoticeBody)}</p>
        </div>

        ${documentsHtml}
      </div>
    </section>

    <section id="share-appeal" class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${escapeHtml(t.share.eyebrow)}</span>
          <h2>${escapeHtml(t.share.title)}</h2>
          <p>${escapeHtml(t.share.subtitle)}</p>
        </div>

        <div class="share-panel">
          <strong>${escapeHtml(t.share.chooseMessageLang)}</strong>
          <div class="share-lang-tabs" role="group" aria-label="${escapeHtml(t.share.chooseMessageLang)}">
            <button type="button" class="share-lang-btn ${lang === "en" ? "is-active" : ""}" data-share-lang="en" aria-pressed="${
              lang === "en" ? "true" : "false"
            }">English</button>
            <button type="button" class="share-lang-btn ${lang === "hi" ? "is-active" : ""}" data-share-lang="hi" aria-pressed="${
              lang === "hi" ? "true" : "false"
            }">हिंदी</button>
            <button type="button" class="share-lang-btn ${lang === "mr" ? "is-active" : ""}" data-share-lang="mr" aria-pressed="${
              lang === "mr" ? "true" : "false"
            }">मराठी</button>
          </div>

          <div class="share-preview-box">
            <span class="share-preview-label">${escapeHtml(t.share.previewLabel)}</span>
            <div id="share-preview-text" style="white-space:pre-line;"></div>
          </div>
          <p id="share-localhost-note" class="inline-warning" style="margin:0 0 14px;" hidden>${escapeHtml(t.share.localhostNotice)}</p>

          <div class="share-group">
            <strong class="share-group-title">${escapeHtml(t.share.whatsappVariantsTitle)}</strong>
            <div class="wa-variants-grid">
              <a class="btn btn-whatsapp" data-wa-variant="en" href="#" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp}<span>${escapeHtml(
                t.share.whatsappEnBtn
              )}</span></a>
              <a class="btn btn-whatsapp" data-wa-variant="hi" href="#" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp}<span>${escapeHtml(
                t.share.whatsappHiBtn
              )}</span></a>
              <a class="btn btn-whatsapp" data-wa-variant="mr" href="#" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp}<span>${escapeHtml(
                t.share.whatsappMrBtn
              )}</span></a>
            </div>
          </div>

          <div class="share-group">
            <strong class="share-group-title">${escapeHtml(t.share.otherPlatformsTitle)}</strong>
            <div class="share-buttons-grid">
              <a id="share-facebook-btn" class="btn btn-facebook" href="#" target="_blank" rel="noopener noreferrer">${ICONS.facebook}<span>${escapeHtml(
                t.share.facebookBtn
              )}</span></a>
              <button id="share-copy-btn" type="button" class="btn btn-secondary">${ICONS.copy}<span>${escapeHtml(t.share.copyLinkBtn)}</span></button>
              <button id="share-native-btn" type="button" class="btn btn-secondary" hidden>${ICONS.share}<span>${escapeHtml(t.share.nativeShareBtn)}</span></button>
            </div>
          </div>
          <div id="share-status" class="share-status" role="status" aria-live="polite"></div>
        </div>
      </div>
    </section>

    <section id="family-contact" class="section section-tint">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${escapeHtml(t.trust.eyebrow)}</span>
          <h2>${escapeHtml(t.trust.title)}</h2>
          <p>${escapeHtml(t.trust.subtitle)}</p>
        </div>

        <div class="cards-grid-4">
          <article class="card">
            <h3>${escapeHtml(t.trust.card1Title)}</h3>
            <p>${escapeHtml(t.trust.card1Desc)}</p>
          </article>
          <article class="card">
            <h3>${escapeHtml(t.trust.card2Title)}</h3>
            <p>${escapeHtml(t.trust.card2Desc)}</p>
          </article>
          <article class="card">
            <h3>${escapeHtml(t.trust.card3Title)}</h3>
            <p>${escapeHtml(t.trust.card3Desc)}</p>
          </article>
          <article class="card">
            <h3>${escapeHtml(t.trust.card4Title)}</h3>
            <p>${escapeHtml(t.trust.card4Desc)}</p>
          </article>
        </div>

        <div class="contact-box">
          <h3 style="margin:0 0 6px;">${escapeHtml(t.trust.contactTitle)}</h3>
          ${contactHtml}
        </div>
      </div>
    </section>

    <section id="faq" class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${escapeHtml(t.faq.eyebrow)}</span>
          <h2>${escapeHtml(t.faq.title)}</h2>
        </div>
        <div class="faq-list">
          ${t.faq.items
            .map(
              (item) => `<details class="faq-item">
                <summary>${escapeHtml(item.q)}</summary>
                <p class="faq-answer">${escapeHtml(item.a)}</p>
              </details>`
            )
            .join("")}
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <h3>${escapeHtml(t.nav.brandBadge)}</h3>
          <p>${escapeHtml(t.footer.dignityNote)}</p>
          <p>${escapeHtml(t.footer.disclaimer)}</p>
        </div>
        <div>
          <h3>${escapeHtml(t.footer.languagesTitle)}</h3>
          <ul class="footer-links">
            <li><a href="/en/" data-lang-choice="en">English</a></li>
            <li><a href="/hi/" data-lang-choice="hi">हिंदी</a></li>
            <li><a href="/mr/" data-lang-choice="mr">मराठी</a></li>
          </ul>
        </div>
        <div>
          <h3>${escapeHtml(t.footer.quickLinksTitle)}</h3>
          <ul class="footer-links">
            <li><a href="#medical-documents">${escapeHtml(t.nav.documents)}</a></li>
            <li><a href="#treatment-cost">${escapeHtml(t.nav.requirement)}</a></li>
            <li><a href="#share-appeal">${escapeHtml(t.nav.share)}</a></li>
            ${
              impactguruUrl
                ? `<li><a href="${escapeHtml(impactguruUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                    t.footer.officialCampaignLink
                  )}</a></li>`
                : ""
            }
          </ul>
        </div>
      </div>

      <div class="footer-credit">
        <span>${escapeHtml(t.footer.designedByText)}</span>
        <a href="https://sourabh.indevs.in" target="_blank" rel="noopener noreferrer">https://sourabh.indevs.in</a>
      </div>
    </div>
  </footer>

  <div class="mobile-sticky-cta" role="region" aria-label="${escapeHtml(t.a11y.mobileStickyBar)}">
    <a class="btn btn-donate ${impactguruUrl ? "" : "is-disabled"}" href="${escapeHtml(donateHref)}" ${donateTargetAttrs} data-donate-cta>
      ${escapeHtml(t.hero.primaryCta)}
    </a>
    <a class="mobile-sticky-share" href="#share-appeal" aria-label="${escapeHtml(t.hero.secondaryShareCta)}">
      ${ICONS.share}
    </a>
  </div>

  <div id="doc-modal" class="doc-modal" role="dialog" aria-modal="true" aria-labelledby="doc-modal-title" aria-hidden="true">
    <div class="doc-modal-header">
      <h2 id="doc-modal-title" class="doc-modal-title">${escapeHtml(t.documents.modalTitleFallback)}</h2>
      <div class="doc-modal-controls">
        <button id="doc-zoom-out" type="button" class="modal-btn" aria-label="${escapeHtml(t.a11y.zoomOut)}">−</button>
        <button id="doc-zoom-reset" type="button" class="modal-btn" aria-label="${escapeHtml(t.a11y.zoomReset)}">100%</button>
        <button id="doc-zoom-in" type="button" class="modal-btn" aria-label="${escapeHtml(t.a11y.zoomIn)}">+</button>
        <a id="doc-modal-download" class="modal-btn" href="#" target="_blank" rel="noopener noreferrer" download>${escapeHtml(
          t.documents.downloadBtn
        )}</a>
        <button id="doc-modal-close" type="button" class="modal-btn modal-btn-close" aria-label="${escapeHtml(t.a11y.closeModal)}">✕</button>
      </div>
    </div>
    <div id="doc-modal-body" class="doc-modal-body"></div>
  </div>

  <script>window.__CAMPAIGN_UI__ = ${uiPayload};</script>
  <script src="/assets/app.js" defer></script>
</body>
</html>
`;
}

function render404Page() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page Not Found – Emergency Medical Appeal</title>
  <link rel="stylesheet" href="/assets/main.css">
</head>
<body>
  <main class="container" style="padding: 56px 16px; max-width: 680px; text-align: center;">
    <h1>Page Not Found</h1>
    <p>Please choose your preferred language to view the urgent medical appeal:</p>
    <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-top:20px;">
      <a class="btn btn-donate" href="/en/">English</a>
      <a class="btn btn-secondary" href="/hi/">हिंदी</a>
      <a class="btn btn-secondary" href="/mr/">मराठी</a>
    </div>
  </main>
</body>
</html>
`;
}

function buildHeadersFile() {
  return `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/assets/*
  Cache-Control: public, max-age=3600, must-revalidate

/media/*
  Cache-Control: public, max-age=86400
`;
}

function buildSitemap(siteUrl) {
  const urls = ["/", "/en/", "/hi/", "/mr/"].map((p) => absoluteOrRelative(siteUrl, p));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escapeHtml(u)}</loc></url>`).join("\n")}
</urlset>
`;
}

function main() {
  const config = readJson(CONFIG_PATH);
  const locales = Object.fromEntries(LANGS.map((l) => [l, readJson(path.join(LOCALES_DIR, `${l}.json`))]));
  const siteUrl = normalizeSiteUrl(config.siteUrl);

  ensureCleanDir(DIST);
  fs.mkdirSync(path.join(DIST, "assets"), { recursive: true });

  fs.copyFileSync(path.join(ROOT, "src", "styles", "main.css"), path.join(DIST, "assets", "main.css"));
  fs.copyFileSync(path.join(ROOT, "src", "scripts", "app.js"), path.join(DIST, "assets", "app.js"));
  copyMediaDir(PHOTOS_SRC, path.join(DIST, "media", "photos"));
  copyMediaDir(DOCS_SRC, path.join(DIST, "media", "documents"));

  // Default English homepage at /
  fs.writeFileSync(
    path.join(DIST, "index.html"),
    renderPage({ lang: "en", t: locales.en, locales, config, isRootHome: true }),
    "utf8"
  );

  // Clean language routes /en/, /hi/, /mr/
  for (const lang of LANGS) {
    const langDir = path.join(DIST, lang);
    fs.mkdirSync(langDir, { recursive: true });
    fs.writeFileSync(
      path.join(langDir, "index.html"),
      renderPage({ lang, t: locales[lang], locales, config, isRootHome: false }),
      "utf8"
    );
  }

  fs.writeFileSync(path.join(DIST, "404.html"), render404Page(), "utf8");
  fs.writeFileSync(path.join(DIST, "_headers"), buildHeadersFile(), "utf8");
  fs.writeFileSync(path.join(DIST, "robots.txt"), "User-agent: *\nAllow: /\n", "utf8");
  if (siteUrl) {
    fs.writeFileSync(path.join(DIST, "sitemap.xml"), buildSitemap(siteUrl), "utf8");
  }

  console.log("Built Cloudflare Pages static site in dist/ (/ , /en/ , /hi/ , /mr/).");
}

main();
