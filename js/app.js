/* =========================================================================
   BABY ANGELS CHRISTENING INVITATION — INTERACTIVE APP
   ========================================================================= */

(function () {
  "use strict";

  const CFG = window.CHRISTENING_CONFIG;
  const STORAGE_KEYS = {
    rsvps: "baby_angels_christening_rsvps_v1",
    wishes: "baby_angels_christening_wishes_v1"
  };

  function getSheetEndpoint() {
    return (CFG.googleSheetWebAppUrl || CFG.rsvpWebhookUrl || "").trim();
  }

  let currentLightboxIndex = 0;
  let activeGalleryUrls = [];
  let isGalleryExpanded = false;

  // -----------------------------------------------------------------------
  // UTILITIES
  // -----------------------------------------------------------------------

  function getNested(obj, path) {
    return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ""), obj);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 4200);
  }

  // -----------------------------------------------------------------------
  // 1. HYDRATE CONTENT FROM CONFIG
  // -----------------------------------------------------------------------

  function hydratePage() {
    document.title = `${CFG.babyFullName}'s Christening — ${CFG.tagline}`;

    document.querySelectorAll("[data-bind]").forEach((el) => {
      const val = getNested(CFG, el.dataset.bind);
      if (val) el.textContent = val;
    });

    const ceremonyMap = document.getElementById("ceremonyMapLink");
    if (ceremonyMap && CFG.ceremony.mapUrl) ceremonyMap.href = CFG.ceremony.mapUrl;

    const receptionMap = document.getElementById("receptionMapLink");
    if (receptionMap && CFG.reception.mapUrl) receptionMap.href = CFG.reception.mapUrl;

    // Apply photos (checking any user preview overrides stored in localStorage)
    applyPhotos();

    // Render Godfathers & Godmothers
    const gfList = document.getElementById("godfathersList");
    const gmList = document.getElementById("godmothersList");
    const gfCount = document.getElementById("godfathersCount");
    const gmCount = document.getElementById("godmothersCount");
    if (gfList) {
      gfList.innerHTML = CFG.godparents.godfathers
        .map((name) => `<li>${escapeHtml(name)}</li>`)
        .join("");
    }
    if (gmList) {
      gmList.innerHTML = CFG.godparents.godmothers
        .map((name) => `<li>${escapeHtml(name)}</li>`)
        .join("");
    }
    if (gfCount) {
      const n = CFG.godparents.godfathers.length;
      gfCount.textContent = `${n} ${n === 1 ? "Godfather" : "Godfathers"}`;
    }
    if (gmCount) {
      const n = CFG.godparents.godmothers.length;
      gmCount.textContent = `${n} ${n === 1 ? "Godmother" : "Godmothers"}`;
    }

    // Quick "RSVP as Godfather / Godmother" buttons
    document.querySelectorAll("[data-rsvp-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const select = document.getElementById("guestRelation");
        const rsvpSec = document.getElementById("rsvp");
        if (select) select.value = btn.dataset.rsvpRole;
        if (rsvpSec) rsvpSec.scrollIntoView({ behavior: "smooth" });
        const nameInput = document.getElementById("guestName");
        if (nameInput) setTimeout(() => nameInput.focus({ preventScroll: true }), 550);
        showToast(`Pre-selected "${btn.dataset.rsvpRole}" in the RSVP form!`);
      });
    });
  }

  function applyPhotos() {
    // Clear any legacy localStorage photo preview overrides so images strictly come from code
    try {
      localStorage.removeItem("baby_angels_christening_photos_v1");
    } catch {
      // Ignore storage access errors
    }

    const heroImg = document.getElementById("heroPortraitImg");
    if (heroImg && CFG.images.heroPortrait) heroImg.src = CFG.images.heroPortrait;

    const blessingImg = document.getElementById("angelBlessingImg");
    if (blessingImg && CFG.images.angelBlessing) blessingImg.src = CFG.images.angelBlessing;

    const ceremonyImg = document.getElementById("ceremonyVenueImg");
    if (ceremonyImg && CFG.images.ceremonyVenue) ceremonyImg.src = CFG.images.ceremonyVenue;

    const receptionImg = document.getElementById("receptionVenueImg");
    if (receptionImg && CFG.images.receptionVenue) receptionImg.src = CFG.images.receptionVenue;

    renderGallery();
  }

  // -----------------------------------------------------------------------
  // 2. PHOTO GALLERY & LIGHTBOX VIEWER
  // -----------------------------------------------------------------------

  function renderGallery() {
    const grid = document.getElementById("galleryGrid");
    const moreWrap = document.getElementById("galleryMoreWrap");
    const moreBtn = document.getElementById("galleryMoreBtn");
    if (!grid) return;

    activeGalleryUrls = CFG.images.gallery.map((item) => ({
      src: item.src,
      position: item.position || "50% 45%",
      caption: item.caption,
      subtitle: item.subtitle
    }));

    const initialLimit = Math.max(1, Number(CFG.images.galleryInitialCount) || 4);
    const hasMore = activeGalleryUrls.length > initialLimit;
    const visibleItems =
      !hasMore || isGalleryExpanded
        ? activeGalleryUrls
        : activeGalleryUrls.slice(0, initialLimit);

    grid.innerHTML = visibleItems
      .map(
        (photo, idx) => `
        <figure class="gallery-card reveal is-visible${idx >= initialLimit ? " gallery-card--extra" : ""}">
          <div class="gallery-card__img-wrap" data-lightbox-index="${idx}" role="button" tabindex="0" aria-label="View ${escapeHtml(photo.caption)}">
            <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.caption)}" style="object-position: ${escapeHtml(photo.position)};" loading="lazy" decoding="async" />
          </div>
          <figcaption class="gallery-card__meta">
            <p class="gallery-card__caption">${escapeHtml(photo.caption)}</p>
            <p class="gallery-card__sub">${escapeHtml(photo.subtitle)}</p>
          </figcaption>
        </figure>
      `
      )
      .join("");

    if (moreWrap && moreBtn) {
      if (!hasMore) {
        moreWrap.hidden = true;
      } else {
        moreWrap.hidden = false;
        const hiddenCount = activeGalleryUrls.length - initialLimit;
        moreBtn.setAttribute("aria-expanded", String(isGalleryExpanded));
        moreBtn.textContent = isGalleryExpanded
          ? "See Less"
          : `See More Photos (${hiddenCount} More)`;
      }
    }
  }

  function openLightbox(index) {
    if (!activeGalleryUrls.length) return;
    currentLightboxIndex = (index + activeGalleryUrls.length) % activeGalleryUrls.length;
    const item = activeGalleryUrls[currentLightboxIndex];
    const img = document.getElementById("lightboxImg");
    const cap = document.getElementById("lightboxCaption");
    if (img) {
      img.src = item.src;
      img.alt = item.caption;
    }
    if (cap) cap.textContent = `${item.caption} — ${item.subtitle}`;
    openModal("lightboxModal");
  }

  function setupGalleryLightbox() {
    document.addEventListener("click", (e) => {
      const lbTrigger = e.target.closest("[data-lightbox-index]");
      if (lbTrigger) {
        openLightbox(Number(lbTrigger.dataset.lightboxIndex));
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const focused = document.activeElement;
        if (focused && focused.hasAttribute("data-lightbox-index")) {
          e.preventDefault();
          openLightbox(Number(focused.dataset.lightboxIndex));
        }
      }
    });

    const prevBtn = document.getElementById("lightboxPrev");
    const nextBtn = document.getElementById("lightboxNext");
    if (prevBtn) prevBtn.addEventListener("click", () => openLightbox(currentLightboxIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => openLightbox(currentLightboxIndex + 1));

    const moreBtn = document.getElementById("galleryMoreBtn");
    if (moreBtn) {
      moreBtn.addEventListener("click", () => {
        isGalleryExpanded = !isGalleryExpanded;
        renderGallery();
        if (!isGalleryExpanded) {
          const gallerySection = document.getElementById("gallery");
          if (gallerySection) gallerySection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
  }

  // -----------------------------------------------------------------------
  // 4. COUNTDOWN TIMER & ADD TO CALENDAR (.ICS)
  // -----------------------------------------------------------------------

  function startCountdown() {
    const target = new Date(CFG.eventDateISO).getTime();
    const dEl = document.getElementById("cdDays");
    const hEl = document.getElementById("cdHours");
    const mEl = document.getElementById("cdMinutes");
    const sEl = document.getElementById("cdSeconds");
    if (!dEl || !hEl || !mEl || !sEl) return;

    function tick() {
      const diff = target - Date.now();
      if (diff <= 0) {
        dEl.textContent = "00";
        hEl.textContent = "00";
        mEl.textContent = "00";
        sEl.textContent = "00";
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      dEl.textContent = String(days).padStart(2, "0");
      hEl.textContent = String(hours).padStart(2, "0");
      mEl.textContent = String(mins).padStart(2, "0");
      sEl.textContent = String(secs).padStart(2, "0");
    }

    tick();
    setInterval(tick, 1000);
  }

  function downloadCalendarInvite() {
    const start = new Date(CFG.eventDateISO);
    const end = new Date(start.getTime() + 4 * 60 * 60 * 1000); // ~4 hrs celebration

    const formatICSDate = (d) =>
      d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

    const description = [
      `You are warmly invited to the Christening of ${CFG.babyFullName}!`,
      `Ceremony (${CFG.ceremony.time}): ${CFG.ceremony.venueName} - ${CFG.ceremony.address}`,
      `Reception (${CFG.reception.time}): ${CFG.reception.venueName} - ${CFG.reception.address}`
    ].join("\\n");

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Baby Angels Christening//EN",
      "BEGIN:VEVENT",
      `DTSTART:${formatICSDate(start)}`,
      `DTEND:${formatICSDate(end)}`,
      `SUMMARY:${CFG.babyFullName}'s Christening & Reception`,
      `LOCATION:${CFG.ceremony.venueName}, ${CFG.ceremony.address}`,
      `DESCRIPTION:${description}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${CFG.babyName.toLowerCase().replace(/\s+/g, "-")}-christening.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Calendar invite (.ics) downloaded!");
  }

  // -----------------------------------------------------------------------
  // 5. RSVP FORM, WISHES WALL & HOST DASHBOARD
  // -----------------------------------------------------------------------

  let remoteWishes = [];

  function getAllWishes() {
    const saved = readStorage(STORAGE_KEYS.wishes, []);
    const merged = [...saved, ...remoteWishes, ...CFG.initialWishes];
    const seen = new Set();
    return merged.filter((w) => {
      const key = `${(w.name || "").toLowerCase()}|${(w.message || "").toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  async function loadRemoteWishesFromSheet() {
    const endpoint = getSheetEndpoint();
    if (!endpoint) return;
    try {
      const sep = endpoint.includes("?") ? "&" : "?";
      const res = await fetch(`${endpoint}${sep}action=wishes`, { method: "GET" });
      if (!res.ok) return;
      const json = await res.json();
      if (json && json.ok && Array.isArray(json.wishes)) {
        remoteWishes = json.wishes;
        renderWishes();
      }
    } catch {
      // Silently ignore if offline or custom webhook does not support GET
    }
  }

  function renderWishes() {
    const list = document.getElementById("wishesList");
    const countEl = document.getElementById("wishesCount");
    if (!list) return;

    const wishes = getAllWishes();
    if (countEl) {
      countEl.textContent = `${wishes.length} ${wishes.length === 1 ? "Wish" : "Wishes"}`;
    }

    if (!wishes.length) {
      list.innerHTML = `
        <article class="wish-card">
          <p class="wish-card__msg" style="font-style: normal; text-align: center; opacity: 0.78;">
            Be the first to leave a sweet blessing or prayer for ${escapeHtml(CFG.babyName)}!
          </p>
        </article>
      `;
      return;
    }

    list.innerHTML = wishes
      .map(
        (w) => `
        <article class="wish-card">
          <p class="wish-card__msg">“${escapeHtml(w.message)}”</p>
          <div class="wish-card__foot">
            <span class="wish-card__author">${escapeHtml(w.name)}</span>
            <span class="wish-card__meta">${escapeHtml(w.relation || "Loved One")} • ${escapeHtml(w.date || "")}</span>
          </div>
        </article>
      `
      )
      .join("");
  }

  function setupRsvpForm() {
    const form = document.getElementById("rsvpForm");
    if (!form) return;

    const attendingBox = document.getElementById("attendingDetails");
    const guestCountSelect = document.getElementById("guestCount");
    const extraContainer = document.getElementById("extraGuestsContainer");
    const extraInputs = document.getElementById("extraGuestsInputs");
    const errorEl = document.getElementById("rsvpError");

    // Toggle attending fields based on Accept/Decline
    form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        const isAccepting = form.querySelector('input[name="attendance"]:checked').value === "accept";
        attendingBox.hidden = !isAccepting;
      });
    });

    // Dynamic accompanying guest inputs
    function syncExtraGuestInputs() {
      const count = Number(guestCountSelect.value) || 1;
      if (count <= 1) {
        extraContainer.hidden = true;
        extraInputs.innerHTML = "";
        return;
      }
      extraContainer.hidden = false;
      const existingValues = Array.from(extraInputs.querySelectorAll("input")).map((i) => i.value);
      let html = "";
      for (let i = 2; i <= count; i++) {
        const val = existingValues[i - 2] || "";
        html += `<input type="text" name="extraGuest_${i}" placeholder="Guest #${i} Full Name" value="${escapeHtml(val)}" />`;
      }
      extraInputs.innerHTML = html;
    }

    guestCountSelect.addEventListener("change", syncExtraGuestInputs);
    syncExtraGuestInputs();

    // Form Submit
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errorEl.hidden = true;

      const name = form.guestName.value.trim();
      const email = "";
      const phone = "";
      const relation = form.guestRelation.value;
      const attendance = form.querySelector('input[name="attendance"]:checked').value;
      const isAccept = attendance === "accept";
      const eventPart = isAccept
        ? form.querySelector('input[name="eventPart"]:checked').value
        : "Unable to Attend";
      const guestCount = isAccept ? Math.min(2, Math.max(1, Number(form.guestCount.value) || 1)) : 0;
      const kidsCount = 0;
      const extraGuests = isAccept
        ? Array.from(extraInputs.querySelectorAll("input"))
            .map((inp) => inp.value.trim())
            .filter(Boolean)
        : [];
      const dietaryNotes = isAccept ? form.dietaryNotes.value.trim() : "";
      const blessing = form.blessingMessage.value.trim();
      const postToWall = form.postToWall.checked;

      if (!name) {
        errorEl.textContent = "Please enter your full name so we can reserve your spot.";
        errorEl.hidden = false;
        form.guestName.focus();
        return;
      }

      const submitBtn = document.getElementById("rsvpSubmitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending your RSVP...";

      const record = {
        id: `rsvp_${Date.now()}`,
        timestamp: new Date().toISOString(),
        name,
        relation,
        email,
        phone,
        attendance,
        eventPart,
        guestCount,
        kidsCount,
        extraGuests,
        dietaryNotes,
        blessing,
        postToWall
      };

      // Submit to connected Google Sheet (Apps Script Web App) using CORS-safe text/plain
      const sheetEndpoint = getSheetEndpoint();
      let sheetSynced = false;
      if (sheetEndpoint) {
        try {
          const res = await fetch(sheetEndpoint, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(record)
          });
          if (res.ok) {
            try {
              const json = await res.json();
              sheetSynced = Boolean(json && json.ok !== false);
            } catch {
              sheetSynced = true;
            }
          }
        } catch {
          // Fallback to no-cors POST so Google Apps Script still receives the row
          try {
            await fetch(sheetEndpoint, {
              method: "POST",
              mode: "no-cors",
              headers: { "Content-Type": "text/plain;charset=utf-8" },
              body: JSON.stringify(record)
            });
            sheetSynced = true;
          } catch {
            sheetSynced = false;
          }
        }
      }
      record.sheetSynced = sheetSynced;

      // Save locally as backup & instant Host Manager visibility
      const rsvps = readStorage(STORAGE_KEYS.rsvps, []);
      rsvps.unshift(record);
      writeStorage(STORAGE_KEYS.rsvps, rsvps);

      // Add blessing to Wishes Wall if provided
      if (blessing && postToWall) {
        const savedWishes = readStorage(STORAGE_KEYS.wishes, []);
        savedWishes.unshift({
          name,
          relation,
          message: blessing,
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
        });
        writeStorage(STORAGE_KEYS.wishes, savedWishes);
        renderWishes();
      }

      submitBtn.disabled = false;
      submitBtn.textContent = "Send My RSVP & Blessing";

      // Show angelic confirmation modal
      showRsvpConfirmation(record);
      form.reset();
      attendingBox.hidden = false;
      syncExtraGuestInputs();
    });
  }

  function showRsvpConfirmation(record) {
    const titleEl = document.getElementById("rsvpSuccessTitle");
    const bodyEl = document.getElementById("rsvpSuccessBody");
    const summaryEl = document.getElementById("rsvpSuccessSummary");
    const syncBadge = record.sheetSynced
      ? `<div style="color:#276e44; font-weight:700;">✓ Response Recorded</div>`
      : "";

    if (record.attendance === "accept") {
      titleEl.textContent = `We Can't Wait to See You, ${record.name}!`;
      bodyEl.textContent = `Your seats have been lovingly noted for ${CFG.babyName}'s christening celebration. Thank you for celebrating this sacred milestone with us!`;
      summaryEl.innerHTML = `
        <div><strong>Status:</strong> Joyfully Accepts</div>
        <div><strong>Role:</strong> ${escapeHtml(record.relation)}</div>
        <div><strong>Attending:</strong> ${escapeHtml(record.eventPart)}</div>
        <div><strong>Party Size:</strong> ${record.guestCount} ${record.guestCount === 1 ? "Guest" : "Guests"}${record.kidsCount ? ` (incl. ${record.kidsCount} kid${record.kidsCount > 1 ? "s" : ""})` : ""}</div>
        ${record.extraGuests.length ? `<div><strong>Accompanying:</strong> ${escapeHtml(record.extraGuests.join(", "))}</div>` : ""}
        ${record.dietaryNotes ? `<div><strong>Dietary Notes:</strong> ${escapeHtml(record.dietaryNotes)}</div>` : ""}
        ${syncBadge}
      `;
    } else {
      titleEl.textContent = `Thank You for Letting Us Know, ${record.name}`;
      bodyEl.textContent = `We will surely miss your warm presence, and we deeply appreciate your prayers and love for ${CFG.babyName}.`;
      summaryEl.innerHTML = `
        <div><strong>Status:</strong> Regretfully Declines</div>
        <div><strong>Role:</strong> ${escapeHtml(record.relation)}</div>
        ${record.blessing ? `<div><strong>Your Blessing:</strong> “${escapeHtml(record.blessing)}”</div>` : ""}
        ${syncBadge}
      `;
    }

    openModal("rsvpSuccessModal");
  }

  // -----------------------------------------------------------------------
  // 6. MODALS, NAVIGATION & SCROLL REVEAL
  // -----------------------------------------------------------------------

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = true;
    const anyOpen = document.querySelector(".modal:not([hidden])");
    if (!anyOpen) document.body.style.overflow = "";
  }

  function setupModalsAndNav() {
    document.addEventListener("click", (e) => {
      const closer = e.target.closest("[data-close-modal]");
      if (closer) closeModal(closer.dataset.closeModal);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal:not([hidden])").forEach((m) => closeModal(m.id));
      }
      const lb = document.getElementById("lightboxModal");
      if (lb && !lb.hidden) {
        if (e.key === "ArrowLeft") openLightbox(currentLightboxIndex - 1);
        if (e.key === "ArrowRight") openLightbox(currentLightboxIndex + 1);
      }
    });

    // Touch swipe navigation for mobile lightbox
    const lbModal = document.getElementById("lightboxModal");
    if (lbModal) {
      let touchStartX = 0;
      let touchStartY = 0;
      lbModal.addEventListener(
        "touchstart",
        (e) => {
          if (!e.touches.length) return;
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      lbModal.addEventListener(
        "touchend",
        (e) => {
          if (!e.changedTouches.length) return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            openLightbox(currentLightboxIndex + (dx < 0 ? 1 : -1));
          }
        },
        { passive: true }
      );
    }

    // Calendar buttons
    const calBtn = document.getElementById("saveCalendarBtn");
    const modalCalBtn = document.getElementById("modalSaveCalBtn");
    if (calBtn) calBtn.addEventListener("click", downloadCalendarInvite);
    if (modalCalBtn) modalCalBtn.addEventListener("click", downloadCalendarInvite);

    // Sticky header styling & mobile menu
    const header = document.getElementById("siteHeader");
    const navToggle = document.getElementById("navToggle");
    const navMenu = document.getElementById("navMenu");

    window.addEventListener(
      "scroll",
      () => {
        if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
      },
      { passive: true }
    );

    if (navToggle && navMenu) {
      const closeNav = () => {
        navMenu.classList.remove("is-open");
        navToggle.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      };

      navToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = navMenu.classList.toggle("is-open");
        navToggle.classList.toggle("is-open", open);
        navToggle.setAttribute("aria-expanded", String(open));
      });

      navMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeNav);
      });

      document.addEventListener("click", (e) => {
        if (navMenu.classList.contains("is-open") && !navMenu.contains(e.target) && !navToggle.contains(e.target)) {
          closeNav();
        }
      });
    }

    // Scroll reveal observer
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }
  }

  // -----------------------------------------------------------------------
  // 7. AMBIENT CELESTIAL SPARKLES & GENTLE HARP LULLABY (WEB AUDIO)
  // -----------------------------------------------------------------------

  function initCelestialCanvas() {
    const canvas = document.getElementById("celestialCanvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const particles = [];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const isMobile = window.innerWidth <= 720;
    const count = isMobile ? 14 : Math.min(34, Math.floor(window.innerWidth / 42));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.8 + 1.2,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -Math.random() * 0.28 - 0.08,
        alpha: Math.random() * 0.42 + 0.14,
        phase: Math.random() * Math.PI * 2
      });
    }

    function animate(t) {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -20) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;

          const glow = p.alpha * (0.65 + 0.35 * Math.sin(t * 0.002 + p.phase));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(218, 187, 134, ${glow})`;
          ctx.fill();
        });
      }
      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  function setupLullabyPlayer() {
    const btn = document.getElementById("musicToggle");
    if (!btn) return;

    let audioCtx = null;
    let isPlaying = false;
    let loopTimer = null;
    let step = 0;

    // Soft angelic harp lullaby notes (C major pentatonic / lullaby motif)
    const melody = [
      329.63, 329.63, 392.0, 0,
      329.63, 329.63, 392.0, 0,
      329.63, 392.0, 523.25, 493.88,
      440.0, 440.0, 392.0, 0,
      293.66, 329.63, 349.23, 293.66,
      293.66, 329.63, 349.23, 0,
      293.66, 349.23, 493.88, 440.0,
      392.0, 493.88, 523.25, 0
    ];

    function playHarpNote(freq) {
      if (!audioCtx || !freq) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const harmonic = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(freq * 2, now);

      const harmGain = audioCtx.createGain();
      harmGain.gain.setValueAtTime(0.12, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      osc.connect(gain);
      harmonic.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 1.5);
      harmonic.stop(now + 1.5);
    }

    function toggle() {
      if (!isPlaying) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          showToast("Audio playback is not supported in this browser.");
          return;
        }
        audioCtx = audioCtx || new AudioCtx();
        if (audioCtx.state === "suspended") audioCtx.resume();

        isPlaying = true;
        btn.classList.add("is-playing");
        btn.querySelector(".music-fab__label").textContent = "Playing";

        const tick = () => {
          if (!isPlaying) return;
          playHarpNote(melody[step % melody.length]);
          step++;
          loopTimer = setTimeout(tick, 540);
        };
        tick();
      } else {
        isPlaying = false;
        clearTimeout(loopTimer);
        btn.classList.remove("is-playing");
        btn.querySelector(".music-fab__label").textContent = "Lullaby";
      }
    }

    btn.addEventListener("click", toggle);
  }

  // -----------------------------------------------------------------------
  // 0. ANGELIC ENVELOPE INTRO CHOREOGRAPHY
  // -----------------------------------------------------------------------

  let sharedChimeCtx = null;

  function playOpenChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      sharedChimeCtx = sharedChimeCtx || new AudioCtx();
      if (sharedChimeCtx.state === "suspended") sharedChimeCtx.resume();
      const notes = [392.0, 493.88, 587.33, 783.99]; // Soft G major angelic harp chord
      notes.forEach((freq, idx) => {
        const start = sharedChimeCtx.currentTime + idx * 0.085;
        const osc = sharedChimeCtx.createOscillator();
        const gain = sharedChimeCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.042, start + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.5);
        osc.connect(gain);
        gain.connect(sharedChimeCtx.destination);
        osc.start(start);
        osc.stop(start + 1.55);
      });
    } catch {
      // Ignore if audio context is unavailable
    }
  }

  function setupEnvelopeIntro() {
    const overlay = document.getElementById("envelopeOverlay");
    const trigger = document.getElementById("envelopeCardTrigger");
    const openBtn = document.getElementById("openEnvelopeBtn");
    const replayBtn = document.getElementById("replayEnvelopeBtn");
    if (!overlay) {
      document.body.classList.remove("envelope-locked");
      return;
    }

    let isAnimating = false;
    let timers = [];

    function clearTimers() {
      timers.forEach((t) => clearTimeout(t));
      timers = [];
    }

    function openEnvelope() {
      if (isAnimating) return;
      isAnimating = true;

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      playOpenChime();

      if (prefersReduced) {
        overlay.classList.add("is-fading-out");
        document.body.classList.add("envelope-revealing");
        timers.push(
          setTimeout(() => {
            overlay.hidden = true;
            document.body.classList.remove("envelope-locked", "envelope-revealing");
            isAnimating = false;
          }, 500)
        );
        return;
      }

      // Stage 1 (0ms): Golden wax seal dissolves & prompts fade gracefully
      overlay.classList.add("is-unsealing");

      // Stage 2 (220ms): Top flap smoothly hinges open in 3D
      timers.push(
        setTimeout(() => {
          overlay.classList.add("is-flap-open");
        }, 220)
      );

      // Stage 2.5 (680ms): Once flap passes vertical, tuck its z-index cleanly behind the letter
      timers.push(
        setTimeout(() => {
          overlay.classList.add("is-flap-behind");
        }, 680)
      );

      // Stage 3 (760ms): Inner invitation card glides smoothly upward out of the pocket
      timers.push(
        setTimeout(() => {
          overlay.classList.add("is-card-rising");
        }, 760)
      );

      // Stage 4 (1680ms): Overlapping silky crossfade — veil blooms & fades out while invitation glides in
      timers.push(
        setTimeout(() => {
          overlay.classList.add("is-fading-out");
          document.body.classList.add("envelope-revealing");
        }, 1680)
      );

      // Stage 5 (3050ms): Finalize cleanly after full 1.25s crossfade completes (zero snap or shift)
      timers.push(
        setTimeout(() => {
          overlay.hidden = true;
          document.body.classList.remove("envelope-locked", "envelope-revealing");
          isAnimating = false;
        }, 3050)
      );
    }

    function replayEnvelope() {
      clearTimers();
      isAnimating = false;
      window.scrollTo({ top: 0, behavior: "instant" });
      overlay.classList.remove(
        "is-unsealing",
        "is-flap-open",
        "is-flap-behind",
        "is-card-rising",
        "is-fading-out"
      );
      overlay.hidden = false;
      document.body.classList.remove("envelope-revealing");
      document.body.classList.add("envelope-locked");
    }

    if (trigger) {
      trigger.addEventListener("click", openEnvelope);
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openEnvelope();
        }
      });
    }

    if (openBtn) {
      openBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openEnvelope();
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener("click", replayEnvelope);
    }
  }

  // -----------------------------------------------------------------------
  // INIT
  // -----------------------------------------------------------------------

  document.addEventListener("DOMContentLoaded", () => {
    hydratePage();
    setupEnvelopeIntro();
    setupGalleryLightbox();
    startCountdown();
    renderWishes();
    loadRemoteWishesFromSheet();
    setupRsvpForm();
    setupModalsAndNav();
    initCelestialCanvas();
    setupLullabyPlayer();
  });
})();
