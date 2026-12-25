/* =========================================================
   3rab Design — Automatic WhatsApp Redirect & Interactions
   WhatsApp Number: 01277954646 (+201277954646)
   ========================================================= */
const STUDIO_WHATSAPP = "201277954646";

(() => {
  "use strict";

  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 3400);
  }

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${STUDIO_WHATSAPP}?text=${encodeURIComponent(message)}`;
  }

  // Hydrate every service / package / FAB link so clicking jumps straight to WhatsApp 01277954646
  document.querySelectorAll("[data-wa-service]").forEach((link) => {
    const service = link.dataset.waService || "طلب خدمة جديدة";
    const message = `مرحباً 3rab Design، أرغب في طلب خدمة: ${service}\nبرجاء إرسال التفاصيل والسعر ومدة التنفيذ.`;
    link.setAttribute("href", buildWhatsAppUrl(message));
  });

  // Sticky Header elevation
  function handleScroll() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 18);
    }
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // Mobile Menu Drawer
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileNav.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Portfolio Filtering
  const filterBtns = document.querySelectorAll(".filter-btn");
  const portfolioCards = document.querySelectorAll(".portfolio-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      portfolioCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // Portfolio Lightbox Modal
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCat = document.getElementById("lightboxCat");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxDeliverables = document.getElementById("lightboxDeliverables");
  const lightboxTime = document.getElementById("lightboxTime");
  const lightboxMedia = document.getElementById("lightboxMedia");
  const lightboxWaBtn = document.getElementById("lightboxWaBtn");

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAllModals() {
    if (lightboxModal) {
      lightboxModal.classList.remove("is-open");
      lightboxModal.setAttribute("aria-hidden", "true");
    }
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeAllModals);
  });

  if (lightboxModal) {
    lightboxModal.addEventListener("click", (e) => {
      if (e.target === lightboxModal) closeAllModals();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  portfolioCards.forEach((card) => {
    card.addEventListener("click", () => {
      const title = card.dataset.title || "";
      const cat = card.dataset.catLabel || "";
      const desc = card.dataset.desc || "";
      const deliverables = card.dataset.deliverables || "";
      const time = card.dataset.time || "";
      const image = card.dataset.image || "";
      const isSpecimen = card.dataset.specimen === "true";

      if (lightboxTitle) lightboxTitle.textContent = title;
      if (lightboxCat) lightboxCat.textContent = cat;
      if (lightboxDesc) lightboxDesc.textContent = desc;
      if (lightboxDeliverables) lightboxDeliverables.textContent = deliverables;
      if (lightboxTime) lightboxTime.textContent = time;

      if (lightboxWaBtn) {
        const msg = `مرحباً 3rab Design، أعجبني نموذج "${title}" (${cat}) وأرغب في طلب خدمة مشابهة.`;
        lightboxWaBtn.setAttribute("href", buildWhatsAppUrl(msg));
      }

      if (lightboxMedia) {
        lightboxMedia.innerHTML = "";
        if (isSpecimen) {
          const clone = card.querySelector(".copy-specimen").cloneNode(true);
          clone.style.padding = "2rem";
          lightboxMedia.appendChild(clone);
        } else {
          const img = document.createElement("img");
          const cardImg = card.querySelector("img");
          img.src = (cardImg && cardImg.getAttribute("src")) || image;
          img.alt = title;
          lightboxMedia.appendChild(img);
        }
      }

      openModal(lightboxModal);
    });
  });

  // Main Order Form -> Auto-redirects straight to WhatsApp 01277954646 with formatted details
  const mainForm = document.getElementById("mainOrderForm");
  const serviceSelect = document.getElementById("clientService");
  const mainFeedback = document.getElementById("mainFormFeedback");
  const feedbackSummary = document.getElementById("feedbackSummary");
  const whatsappDirectLink = document.getElementById("whatsappDirectLink");
  const copyOrderBtn = document.getElementById("copyOrderBtn");
  let lastOrderText = "";

  // Also update instant feedback link whenever user changes dropdown service
  if (serviceSelect && whatsappDirectLink) {
    serviceSelect.addEventListener("change", () => {
      const val = serviceSelect.value.trim();
      if (val) {
        const quickMsg = `مرحباً 3rab Design، أرغب في طلب خدمة: ${val}`;
        whatsappDirectLink.href = buildWhatsAppUrl(quickMsg);
      }
    });
  }

  if (mainForm) {
    mainForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("clientName").value.trim();
      const phone = document.getElementById("clientPhone").value.trim();
      const service = serviceSelect ? serviceSelect.value.trim() : "";
      const details = document.getElementById("clientDetails").value.trim();
      const urgencyChecked = mainForm.querySelector('input[name="urgency"]:checked');
      const urgency = urgencyChecked ? urgencyChecked.value : "عادي (2–3 أيام)";

      if (!name || !phone || !service || !details) {
        showToast("من فضلك أكمل جميع الحقول المطلوبة أولاً.");
        return;
      }

      lastOrderText = [
        "مرحباً 3rab Design، أود طلب خدمة جديدة:",
        `• الاسم: ${name}`,
        `• رقم العميل: ${phone}`,
        `• الخدمة: ${service}`,
        `• الأولوية: ${urgency}`,
        `• التفاصيل: ${details}`,
      ].join("\n");

      const waUrl = buildWhatsAppUrl(lastOrderText);

      if (feedbackSummary) {
        feedbackSummary.textContent = `شكراً يا ${name} — جاري تحويل طلب "${service}" تلقائياً إلى واتساب 01277954646.`;
      }
      if (whatsappDirectLink) {
        whatsappDirectLink.href = waUrl;
      }
      if (mainFeedback) {
        mainFeedback.classList.add("is-visible");
        mainFeedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      showToast("جاري تحويلك إلى واتساب 01277954646...");
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  if (copyOrderBtn) {
    copyOrderBtn.addEventListener("click", async () => {
      if (!lastOrderText) return;
      try {
        await navigator.clipboard.writeText(lastOrderText);
        showToast("تم نسخ تفاصيل الطلب إلى الحافظة.");
      } catch {
        showToast("تعذّر النسخ التلقائي — اضغط زر واتساب مباشرة.");
      }
    });
  }

  // Scroll Reveal
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-revealed"));
  }
})();
