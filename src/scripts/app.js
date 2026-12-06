(function () {
  var cfg = window.__CAMPAIGN_UI__ || {};
  var activeLang = cfg.lang || "en";
  var shareLang = activeLang;
  var zoomLevel = 1;

  // Persist visitor's chosen language across navigation
  try {
    localStorage.setItem("fundraise_lang", activeLang);
  } catch (e) {}

  document.querySelectorAll("[data-lang-choice]").forEach(function (link) {
    link.addEventListener("click", function () {
      var chosen = link.getAttribute("data-lang-choice");
      try {
        localStorage.setItem("fundraise_lang", chosen);
      } catch (e) {}
    });
  });

  // Handle missing ImpactGuru URL gracefully without silent failures
  document.querySelectorAll("[data-donate-cta]").forEach(function (el) {
    el.addEventListener("click", function (event) {
      if (!cfg.impactguruUrl) {
        event.preventDefault();
        var msg = cfg.missingUrlError || "Official ImpactGuru URL is not configured yet.";
        var status = document.getElementById("cta-error-note");
        if (status) {
          status.textContent = msg;
          status.hidden = false;
          status.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else {
          alert(msg);
        }
      }
    });
  });

  // Photo gallery switcher
  var mainPhoto = document.getElementById("hero-main-photo");
  var mainCaption = document.getElementById("hero-photo-caption");
  var thumbBtns = document.querySelectorAll("[data-photo-index]");

  thumbBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!mainPhoto) return;
      var src = btn.getAttribute("data-photo-src");
      var alt = btn.getAttribute("data-photo-alt");
      var caption = btn.getAttribute("data-photo-caption") || "";

      mainPhoto.src = src;
      mainPhoto.alt = alt;
      if (mainCaption) {
        mainCaption.textContent = caption;
        mainCaption.hidden = !caption;
      }

      thumbBtns.forEach(function (b) {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
    });
  });

  // Multilingual Social Sharing (automatically uses Cloudflare live origin once deployed, or cfg.siteUrl if configured)
  var shareMessages = cfg.shareMessages || {};
  var shareLangBtns = document.querySelectorAll("[data-share-lang]");
  var previewTextEl = document.getElementById("share-preview-text");
  var localhostNoteEl = document.getElementById("share-localhost-note");
  var waBtn = document.getElementById("share-whatsapp-btn");
  var fbBtn = document.getElementById("share-facebook-btn");
  var copyBtn = document.getElementById("share-copy-btn");
  var nativeBtn = document.getElementById("share-native-btn");
  var shareStatusEl = document.getElementById("share-status");
  var heroWaBtn = document.getElementById("hero-whatsapp-btn");
  var stickyWaBtn = document.getElementById("sticky-whatsapp-btn");

  function isLocalHost() {
    var h = window.location.hostname || "";
    return h === "localhost" || h === "127.0.0.1" || h === "::1";
  }

  function getShareUrl(targetLang) {
    if (cfg.siteUrl) {
      return cfg.siteUrl.replace(/\/+$/, "") + "/" + targetLang + "/";
    }
    var origin = window.location.origin;
    if (origin && origin !== "null" && origin.indexOf("http") === 0) {
      return origin + "/" + targetLang + "/";
    }
    return window.location.href;
  }

  function buildShareText(targetLang) {
    var baseMsg = shareMessages[targetLang] || shareMessages[activeLang] || "";
    var targetUrl = getShareUrl(targetLang);
    var impactLine = cfg.impactguruUrl ? "\n\nImpactGuru: " + cfg.impactguruUrl : "";
    return baseMsg + "\n" + targetUrl + impactLine;
  }

  function refreshShareTargets() {
    var fullText = buildShareText(shareLang);
    var shareUrl = getShareUrl(shareLang);
    if (previewTextEl) {
      previewTextEl.textContent = fullText;
    }
    if (localhostNoteEl) {
      localhostNoteEl.hidden = Boolean(cfg.siteUrl) || !isLocalHost();
    }
    if (waBtn) {
      waBtn.href = "https://wa.me/?text=" + encodeURIComponent(fullText);
    }
    if (fbBtn) {
      fbBtn.href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(shareUrl);
    }
    document.querySelectorAll("[data-wa-variant]").forEach(function (link) {
      var vLang = link.getAttribute("data-wa-variant") || activeLang;
      link.href = "https://wa.me/?text=" + encodeURIComponent(buildShareText(vLang));
    });
  }

  shareLangBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      shareLang = btn.getAttribute("data-share-lang") || activeLang;
      shareLangBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      refreshShareTargets();
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var shareUrl = getShareUrl(shareLang);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(
          function () {
            if (shareStatusEl) shareStatusEl.textContent = cfg.copySuccess || "Copied!";
          },
          function () {
            if (shareStatusEl) shareStatusEl.textContent = cfg.copyError || "Copy failed.";
          }
        );
      } else {
        if (shareStatusEl) shareStatusEl.textContent = cfg.copyError || "Copy failed.";
      }
    });
  }

  if (nativeBtn) {
    if (typeof navigator.share === "function") {
      nativeBtn.hidden = false;
      nativeBtn.addEventListener("click", function () {
        navigator
          .share({
            title: document.title,
            text: shareMessages[shareLang] || "",
            url: getShareUrl(shareLang)
          })
          .catch(function (err) {
            if (err && err.name !== "AbortError" && shareStatusEl) {
              shareStatusEl.textContent = cfg.shareFailed || "";
            }
          });
      });
    } else {
      nativeBtn.hidden = true;
    }
  }

  refreshShareTargets();

  // Original Medical Document Viewer Modal
  var modal = document.getElementById("doc-modal");
  var modalTitle = document.getElementById("doc-modal-title");
  var modalBody = document.getElementById("doc-modal-body");
  var modalDownload = document.getElementById("doc-modal-download");
  var modalClose = document.getElementById("doc-modal-close");
  var zoomInBtn = document.getElementById("doc-zoom-in");
  var zoomOutBtn = document.getElementById("doc-zoom-out");
  var zoomResetBtn = document.getElementById("doc-zoom-reset");
  var lastFocusedEl = null;

  function applyZoom() {
    var img = modalBody ? modalBody.querySelector("img") : null;
    if (img) {
      img.style.transform = "scale(" + zoomLevel + ")";
    }
  }

  function openDocumentModal(trigger) {
    if (!modal || !modalBody) return;
    lastFocusedEl = trigger;
    zoomLevel = 1;

    var src = trigger.getAttribute("data-doc-src");
    var type = trigger.getAttribute("data-doc-type") || "image";
    var title = trigger.getAttribute("data-doc-title") || cfg.modalTitleFallback || "Document";

    if (modalTitle) modalTitle.textContent = title;
    if (modalDownload) modalDownload.href = src;

    modalBody.innerHTML = "";
    var isImage = type === "image";

    if (zoomInBtn) zoomInBtn.hidden = !isImage;
    if (zoomOutBtn) zoomOutBtn.hidden = !isImage;
    if (zoomResetBtn) zoomResetBtn.hidden = !isImage;

    if (isImage) {
      var img = document.createElement("img");
      img.src = src;
      img.alt = title;
      img.className = "doc-modal-img";
      img.addEventListener("error", function () {
        modalBody.innerHTML = '<p style="color:#fff;text-align:center;max-width:480px;">' + (cfg.docUnavailable || "Document preview unavailable.") + "</p>";
      });
      modalBody.appendChild(img);
    } else {
      var frame = document.createElement("iframe");
      frame.src = src;
      frame.title = title;
      frame.className = "doc-modal-pdf";
      modalBody.appendChild(frame);
    }

    document.body.classList.add("modal-open");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    if (modalClose) modalClose.focus();
  }

  function closeDocumentModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (modalBody) modalBody.innerHTML = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll("[data-open-doc]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openDocumentModal(btn);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeDocumentModal);
  if (zoomInBtn) {
    zoomInBtn.addEventListener("click", function () {
      zoomLevel = Math.min(3, +(zoomLevel + 0.25).toFixed(2));
      applyZoom();
    });
  }
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener("click", function () {
      zoomLevel = Math.max(0.75, +(zoomLevel - 0.25).toFixed(2));
      applyZoom();
    });
  }
  if (zoomResetBtn) {
    zoomResetBtn.addEventListener("click", function () {
      zoomLevel = 1;
      applyZoom();
    });
  }
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target === modalBody) {
        closeDocumentModal();
      }
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && modal.classList.contains("is-open")) {
      closeDocumentModal();
    }
    if (e.key === "Escape" && waModal && waModal.classList.contains("is-open")) {
      closeWaModal();
    }
  });

  // WhatsApp Language Chooser Modal (English, Hindi, Marathi variants)
  var waModal = document.getElementById("wa-modal");
  var waModalClose = document.getElementById("wa-modal-close");
  var waLastTrigger = null;

  function openWaModal(trigger) {
    if (!waModal) return;
    waLastTrigger = trigger;
    document.body.classList.add("modal-open");
    waModal.classList.add("is-open");
    waModal.setAttribute("aria-hidden", "false");
    if (waModalClose) waModalClose.focus();
  }

  function closeWaModal() {
    if (!waModal) return;
    waModal.classList.remove("is-open");
    waModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (waLastTrigger && typeof waLastTrigger.focus === "function") {
      waLastTrigger.focus();
    }
  }

  [heroWaBtn, stickyWaBtn].forEach(function (trigger) {
    if (!trigger) return;
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      openWaModal(trigger);
    });
  });

  if (waModalClose) waModalClose.addEventListener("click", closeWaModal);
  if (waModal) {
    waModal.addEventListener("click", function (e) {
      if (e.target === waModal) {
        closeWaModal();
      }
    });
  }
})();
