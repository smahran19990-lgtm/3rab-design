/* =========================================================
   3rab Design — Mobile App (PWA) Logic
   Auto WhatsApp Redirect: 01277954646 (+201277954646)
   ========================================================= */
const STUDIO_WA = "201277954646";
const STUDIO_PHONE_DISPLAY = "01277954646";
const BAG_STORAGE_KEY = "3rab_design_order_bag_v1";

(() => {
  "use strict";

  const toastEl = document.getElementById("appToast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2800);
  }

  function buildWaUrl(text) {
    return `https://wa.me/${STUDIO_WA}?text=${encodeURIComponent(text)}`;
  }

  // Hydrate all direct WhatsApp links
  document.querySelectorAll("[data-wa-service]").forEach((el) => {
    const svc = el.dataset.waService || "طلب خدمة جديدة";
    const msg = `مرحباً 3rab Design، أرغب في طلب خدمة: ${svc}\nبرجاء إرسال التفاصيل والسعر ومدة التنفيذ.`;
    el.setAttribute("href", buildWaUrl(msg));
  });

  // Tab Navigation
  const views = document.querySelectorAll(".app-view");
  const tabBtns = document.querySelectorAll(".app-tabbar .tab-btn");
  const topbarSub = document.getElementById("topbarSubtitle");

  function switchTab(name) {
    const target = document.getElementById(`view-${name}`);
    if (!target) return;

    views.forEach((v) => v.classList.toggle("is-active", v === target));
    tabBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.switchTab === name));
    if (topbarSub && target.dataset.subtitle) {
      topbarSub.textContent = target.dataset.subtitle;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-switch-tab]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      switchTab(trigger.dataset.switchTab);
    });
  });

  // Support deep linking via hash (e.g. #services, #packages, #work, #order)
  const initialHash = location.hash.replace("#", "");
  if (["home", "services", "work", "packages", "order"].includes(initialHash)) {
    switchTab(initialHash);
  }

  // Service Filter Chips
  const svcFilters = document.querySelectorAll("[data-svc-filter]");
  const svcCards = document.querySelectorAll(".app-service-card");
  svcFilters.forEach((chip) => {
    chip.addEventListener("click", () => {
      const f = chip.dataset.svcFilter;
      svcFilters.forEach((c) => c.classList.toggle("is-active", c === chip));
      svcCards.forEach((card) => {
        const show = f === "all" || card.dataset.svcCat === f;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Work Filter Chips
  const workFilters = document.querySelectorAll("[data-work-filter]");
  const workTiles = document.querySelectorAll(".work-tile");
  workFilters.forEach((chip) => {
    chip.addEventListener("click", () => {
      const f = chip.dataset.workFilter;
      workFilters.forEach((c) => c.classList.toggle("is-active", c === chip));
      workTiles.forEach((tile) => {
        const show = f === "all" || tile.dataset.workCat === f;
        tile.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Bottom Sheets
  const workSheet = document.getElementById("workSheet");
  const installSheet = document.getElementById("installSheet");

  function openSheet(sheet) {
    if (!sheet) return;
    sheet.classList.add("is-open");
    sheet.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeSheets() {
    [workSheet, installSheet].forEach((s) => {
      if (s) {
        s.classList.remove("is-open");
        s.setAttribute("aria-hidden", "true");
      }
    });
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-close-sheet]").forEach((btn) => btn.addEventListener("click", closeSheets));
  [workSheet, installSheet].forEach((s) => {
    if (!s) return;
    s.addEventListener("click", (e) => {
      if (e.target === s) closeSheets();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSheets();
  });

  // Portfolio Item -> Bottom Sheet
  workTiles.forEach((tile) => {
    tile.addEventListener("click", () => {
      const title = tile.dataset.title || "";
      const cat = tile.dataset.cat || "";
      const desc = tile.dataset.desc || "";
      const deliverables = tile.dataset.deliverables || "";
      const time = tile.dataset.time || "";
      const imgSrc = tile.dataset.img || "";
      const isSpecimen = tile.dataset.specimen === "true";

      document.getElementById("workSheetCat").textContent = cat;
      document.getElementById("workSheetTitle").textContent = title;
      document.getElementById("workSheetDesc").textContent = desc;
      document.getElementById("workSheetDeliverables").textContent = deliverables;
      document.getElementById("workSheetTime").textContent = time;

      const media = document.getElementById("workSheetMedia");
      media.innerHTML = "";
      if (isSpecimen) {
        const clone = tile.querySelector(".copy-mini").cloneNode(true);
        clone.style.padding = "1.4rem";
        clone.querySelector(".copy-mini-text").style.fontSize = "1.08rem";
        media.appendChild(clone);
      } else {
        const img = document.createElement("img");
        img.src = imgSrc;
        img.alt = title;
        media.appendChild(img);
      }

      const waBtn = document.getElementById("workSheetWaBtn");
      waBtn.href = buildWaUrl(`مرحباً 3rab Design، أعجبني نموذج "${title}" (${cat}) وأرغب في طلب خدمة مشابهة.`);
      openSheet(workSheet);
    });
  });

  // Multi-Service Order Bag (persisted in localStorage)
  let bag = [];
  try {
    bag = JSON.parse(localStorage.getItem(BAG_STORAGE_KEY) || "[]");
    if (!Array.isArray(bag)) bag = [];
  } catch {
    bag = [];
  }

  function saveBag() {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {}
  }

  const topBagBadge = document.getElementById("topBagBadge");
  const tabBagBadge = document.getElementById("tabBagBadge");
  const bagContainer = document.getElementById("bagContainer");

  function renderBag() {
    const count = bag.length;
    [topBagBadge, tabBagBadge].forEach((b) => {
      if (!b) return;
      b.textContent = String(count);
      b.classList.toggle("is-empty", count === 0);
    });

    // Reflect toggle state on every "+ للسلة" button
    document.querySelectorAll("[data-bag-item]").forEach((btn) => {
      const name = btn.dataset.bagItem;
      const inBag = bag.includes(name);
      btn.classList.toggle("is-added", inBag);
      btn.textContent = inBag ? "✓ في السلة" : "+ للسلة";
    });

    if (!bagContainer) return;
    if (count === 0) {
      bagContainer.innerHTML = `
        <div class="bag-empty">
          <strong>السلة فارغة حالياً</strong>
          <span>أضف خدمة أو أكثر من تبويب «الخدمات» أو «الباقات» لإرسالها معاً في رسالة واحدة على واتساب.</span>
        </div>
      `;
      return;
    }

    const listHtml = bag
      .map(
        (item, idx) => `
        <div class="bag-item">
          <span>✦ ${item}</span>
          <button type="button" class="bag-remove" data-remove-idx="${idx}" aria-label="حذف">×</button>
        </div>`
      )
      .join("");

    const quickBagMsg = [
      "مرحباً 3rab Design، أرغب في طلب الخدمات التالية:",
      ...bag.map((s, i) => `${i + 1}. ${s}`),
      "برجاء تأكيد السعر الإجمالي ومدة التنفيذ.",
    ].join("\n");

    bagContainer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.65rem;">
        <strong style="font-size:0.92rem; color:var(--gold);">الخدمات المختارة (${count})</strong>
        <button type="button" id="clearBagBtn" style="font-size:0.78rem; color:var(--cream-muted);">مسح الكل</button>
      </div>
      <div class="bag-items">${listHtml}</div>
      <a class="btn btn-gold btn-block btn-sm" href="${buildWaUrl(quickBagMsg)}" target="_blank" rel="noopener noreferrer">
        إرسال السلة مباشرة إلى واتساب (${count})
      </a>
    `;

    bagContainer.querySelectorAll("[data-remove-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.removeIdx);
        bag.splice(i, 1);
        saveBag();
        renderBag();
        showToast("تمت إزالة الخدمة من السلة.");
      });
    });

    const clearBtn = document.getElementById("clearBagBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        bag = [];
        saveBag();
        renderBag();
        showToast("تم مسح السلة.");
      });
    }
  }

  document.querySelectorAll("[data-bag-item]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.bagItem;
      const idx = bag.indexOf(name);
      if (idx >= 0) {
        bag.splice(idx, 1);
        showToast("تمت إزالة الخدمة من السلة.");
      } else {
        bag.push(name);
        showToast("✓ أُضيفت الخدمة إلى السلة.");
      }
      saveBag();
      renderBag();
    });
  });

  renderBag();

  // Order Form -> Redirect directly to WhatsApp 01277954646
  const appForm = document.getElementById("appOrderForm");
  if (appForm) {
    appForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("appName").value.trim();
      const phone = document.getElementById("appPhone").value.trim();
      const notes = document.getElementById("appNotes").value.trim();
      const urgEl = appForm.querySelector('input[name="appUrg"]:checked');
      const urgency = urgEl ? urgEl.value : "عادي (2–3 أيام)";

      if (!name) {
        showToast("من فضلك اكتب اسمك أولاً.");
        document.getElementById("appName").focus();
        return;
      }

      const lines = [
        "مرحباً 3rab Design (طلب من التطبيق):",
        `• الاسم: ${name}`,
      ];
      if (phone) lines.push(`• هاتف العميل: ${phone}`);
      lines.push(`• الأولوية: ${urgency}`);
      if (bag.length > 0) {
        lines.push("• الخدمات المطلوبة:");
        bag.forEach((s, i) => lines.push(`  ${i + 1}. ${s}`));
      }
      if (notes) lines.push(`• التفاصيل: ${notes}`);
      if (bag.length === 0 && !notes) {
        lines.push("• أرغب في الاستفسار عن الخدمات والأسعار.");
      }

      const url = buildWaUrl(lines.join("\n"));
      showToast(`جاري تحويلك إلى واتساب ${STUDIO_PHONE_DISPLAY}...`);
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  // Copy Phone & Share App
  const copyPhoneBtn = document.getElementById("copyPhoneBtn");
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(STUDIO_PHONE_DISPLAY);
        showToast(`تم نسخ الرقم ${STUDIO_PHONE_DISPLAY}`);
      } catch {
        showToast(STUDIO_PHONE_DISPLAY);
      }
    });
  }

  const shareAppBtn = document.getElementById("shareAppBtn");
  if (shareAppBtn) {
    shareAppBtn.addEventListener("click", async () => {
      const shareData = {
        title: "تطبيق 3rab Design",
        text: "اطلب خدمات التصميم والسير الذاتية وإدارة صفحات فيسبوك والمونتاج مباشرة عبر واتساب!",
        url: location.href,
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch {}
      }
      try {
        await navigator.clipboard.writeText(location.href);
        showToast("تم نسخ رابط التطبيق للمشاركة.");
      } catch {
        showToast("انسخ الرابط من شريط العنوان للمشاركة.");
      }
    });
  }

  // PWA Install Prompt Handling
  let deferredPrompt = null;
  const installTopBtn = document.getElementById("installTopBtn");
  const installCardBtn = document.getElementById("installCardBtn");
  const installPromoCard = document.getElementById("installPromoCard");

  // Hide promo banner if already running as installed standalone app
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (isStandalone) {
    if (installTopBtn) installTopBtn.style.display = "none";
    if (installPromoCard) installPromoCard.style.display = "none";
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    if (installTopBtn) installTopBtn.style.display = "none";
    if (installPromoCard) installPromoCard.style.display = "none";
    showToast("تم تثبيت تطبيق 3rab Design بنجاح!");
  });

  async function triggerInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        showToast("جاري تثبيت التطبيق على جهازك...");
      }
      deferredPrompt = null;
    } else {
      openSheet(installSheet);
    }
  }

  if (installTopBtn) installTopBtn.addEventListener("click", triggerInstall);
  if (installCardBtn) installCardBtn.addEventListener("click", triggerInstall);

  // Register Service Worker for offline PWA support
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
