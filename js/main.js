/* ==========================================================================
   Glen's Bakehouse — Vanilla JavaScript Core Interactions & Motion
   ========================================================================== */

(function () {
  "use strict";

  document.body.classList.add("js-ready");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Top Banner Ticker (6 Rotating Specials)
     ------------------------------------------------------------------------ */
  function initHeaderTicker() {
    const messages = document.querySelectorAll('[data-header="message"]');
    if (!messages.length) return;
    let index = 0;
    messages[0].classList.add("is-active");
    if (messages.length < 2) return;

    window.setInterval(() => {
      messages[index].classList.remove("is-active");
      index = (index + 1) % messages.length;
      messages[index].classList.add("is-active");
    }, 4200);
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header Scroll Behavior (Transparent -> Solid, Banner Collapse)
     ------------------------------------------------------------------------ */
  function initHeaderScroll() {
    const header = document.querySelector('[data-module="header"]');
    const bottomNav = document.querySelector('[data-module="nav"]');
    if (!header) return;

    let lastY = window.scrollY;
    let ticking = false;

    function update() {
      const y = window.scrollY;
      const isScrollingDown = y > lastY;

      if (y > 24) {
        header.classList.add("is-solid", "is-banner-collapsed");
      } else {
        header.classList.remove("is-solid", "is-banner-collapsed");
      }

      if (y > 320 && isScrollingDown) {
        header.classList.add("is-hidden");
      } else {
        header.classList.remove("is-hidden");
      }

      if (bottomNav) {
        const footer = document.querySelector(".c-footer");
        const nearFooter = footer
          ? footer.getBoundingClientRect().top < window.innerHeight - 60
          : false;
        if (nearFooter) {
          bottomNav.classList.add("is-hidden");
        } else {
          bottomNav.classList.remove("is-hidden");
        }
      }

      lastY = y;
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    const burger = document.querySelector('[data-header="burger"]');
    const drawer = document.querySelector('[data-header="drawer"]');
    const closeBtn = document.querySelector('[data-header="drawer-close"]');
    if (!burger || !drawer) return;

    function open() {
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      burger.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }

    function close() {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      burger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }

    burger.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", close);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) close();
    });
  }

  /* ------------------------------------------------------------------------
     4. Floating Bottom Sheet & Live Bengaluru Hours Status
     ------------------------------------------------------------------------ */
  function initBottomNavSheet() {
    const nav = document.querySelector('[data-module="nav"]');
    if (!nav) return;

    const toggle = nav.querySelector('[data-nav="toggle"]');
    const sheet = nav.querySelector('[data-nav="sheet"]');
    const closeBtn = nav.querySelector('[data-nav="close"]');
    const statusEl = nav.querySelector('[data-nav="live-status"]');

    if (statusEl) {
      const now = new Date();
      const istTime = new Date(
        now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
      );
      const mins = istTime.getHours() * 60 + istTime.getMinutes();
      const isOpen = mins >= 540 || mins <= 30; // 9:00 AM - 12:30 AM IST
      statusEl.textContent = isOpen
        ? "Open now in Bannerghatta · Closes at 12:30 AM"
        : "Currently resting · Opens at 9:00 AM IST";
    }

    if (!toggle || !sheet) return;

    function setOpen(open) {
      sheet.classList.toggle("is-active", open);
      nav.classList.toggle("has-active-sheet", open);
      toggle.setAttribute("aria-expanded", String(open));
      sheet.setAttribute("aria-hidden", String(!open));
    }

    toggle.addEventListener("click", () => {
      setOpen(!sheet.classList.contains("is-active"));
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => setOpen(false));
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sheet.classList.contains("is-active")) {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. IntersectionObserver Scroll Reveals
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const els = document.querySelectorAll('[data-animation="element"]');
    if (!els.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute("data-animation-delay");
            if (delay) {
              entry.target.style.transitionDelay = delay + "ms";
            }
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    els.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Scroll Parallax ([data-parallax-speed])
     ------------------------------------------------------------------------ */
  function initParallax() {
    if (prefersReducedMotion) return;
    const items = Array.from(document.querySelectorAll("[data-parallax-speed]"));
    if (!items.length) return;

    let ticking = false;

    function update() {
      const vh = window.innerHeight;
      items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const speed = parseFloat(el.getAttribute("data-parallax-speed") || "40");
        const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const offset = progress * (speed * -0.45);
        el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      });
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  /* ------------------------------------------------------------------------
     7. Hero Canvas Interactive Warm Spotlight Bulge
     ------------------------------------------------------------------------ */
  function initHeroCanvas() {
    if (prefersReducedMotion) return;
    const canvas = document.querySelector('[data-bulge="canvas"]');
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    let width = 0;
    let height = 0;
    let targetX = 0.5;
    let targetY = 0.5;
    let curX = 0.5;
    let curY = 0.5;
    let active = false;

    function resize() {
      const rect = parent.getBoundingClientRect();
      width = canvas.width = Math.max(1, Math.floor(rect.width));
      height = canvas.height = Math.max(1, Math.floor(rect.height));
    }

    parent.addEventListener("mousemove", (e) => {
      const rect = parent.getBoundingClientRect();
      targetX = (e.clientX - rect.left) / rect.width;
      targetY = (e.clientY - rect.top) / rect.height;
      active = true;
    });

    parent.addEventListener("mouseleave", () => {
      active = false;
      targetX = 0.5;
      targetY = 0.5;
    });

    function draw() {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      ctx.clearRect(0, 0, width, height);

      const cx = curX * width;
      const cy = curY * height;
      const radius = Math.max(width, height) * (active ? 0.36 : 0.28);

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, "rgba(232, 162, 74, 0.34)");
      grad.addColorStop(0.5, "rgba(232, 162, 74, 0.14)");
      grad.addColorStop(1, "rgba(232, 162, 74, 0)");

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      window.requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    window.requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     8. Sticky Bestsellers Showcase (Expanding Circular Backsplash)
     ------------------------------------------------------------------------ */
  function initPromotionsShowcase() {
    const root = document.querySelector('[data-module="promotions"]');
    if (!root) return;

    const backsplashes = root.querySelectorAll('[data-promotions="backsplash"]');
    const images = root.querySelectorAll('[data-promotions="image"]');
    const captions = root.querySelectorAll('[data-promotions="caption"]');
    const dots = root.querySelectorAll('[data-promotions="dot"]');
    const prevBtn = root.querySelector('[data-promotions="prev"]');
    const nextBtn = root.querySelector('[data-promotions="next"]');
    const count = images.length;
    if (!count) return;

    let activeIndex = 0;

    function setSlide(idx) {
      activeIndex = ((idx % count) + count) % count;
      backsplashes.forEach((el, i) => {
        el.classList.toggle("is-active", i <= activeIndex);
      });
      images.forEach((el, i) => {
        el.classList.toggle("is-active", i === activeIndex);
      });
      captions.forEach((el, i) => {
        el.hidden = i !== activeIndex;
      });
      dots.forEach((el, i) => {
        el.classList.toggle("is-active", i === activeIndex);
        el.setAttribute("aria-pressed", String(i === activeIndex));
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => setSlide(i));
    });

    if (prevBtn) prevBtn.addEventListener("click", () => setSlide(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => setSlide(activeIndex + 1));

    let ticking = false;
    function onScroll() {
      if (window.innerWidth <= 900) return;
      const rect = root.getBoundingClientRect();
      const scrollable = root.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const idx = Math.min(count - 1, Math.floor(progress * count));
      if (idx !== activeIndex) {
        setSlide(idx);
      }
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(onScroll);
          ticking = true;
        }
      },
      { passive: true }
    );

    setSlide(0);
  }

  /* ------------------------------------------------------------------------
     9. Accordions (Guest Reviews & Signature Pairings)
     ------------------------------------------------------------------------ */
  function initAccordions() {
    const accordions = document.querySelectorAll('[data-module="accordion"]');
    if (!accordions.length) return;

    accordions.forEach((acc, index) => {
      const head = acc.querySelector('[data-accordion="head"]');
      const body = acc.querySelector('[data-accordion="body"]');
      const content = acc.querySelector('[data-accordion="content"]');
      if (!head || !body || !content) return;

      function setOpen(open) {
        acc.classList.toggle("is-open", open);
        head.setAttribute("aria-expanded", String(open));
        body.style.height = open ? content.offsetHeight + "px" : "0px";
      }

      if (index === 0) {
        setOpen(true);
      }

      head.addEventListener("click", () => {
        const willOpen = !acc.classList.contains("is-open");
        accordions.forEach((other) => {
          if (other !== acc && other.classList.contains("is-open")) {
            const otherHead = other.querySelector('[data-accordion="head"]');
            const otherBody = other.querySelector('[data-accordion="body"]');
            other.classList.remove("is-open");
            if (otherHead) otherHead.setAttribute("aria-expanded", "false");
            if (otherBody) otherBody.style.height = "0px";
          }
        });
        setOpen(willOpen);
      });

      window.addEventListener("resize", () => {
        if (acc.classList.contains("is-open")) {
          body.style.height = content.offsetHeight + "px";
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Opening Hours Band Above Footer (Highlights Today in Bengaluru IST)
     ------------------------------------------------------------------------ */
  function initOpeningHoursHighlight() {
    const band = document.querySelector('[data-module="opening-hours"]');
    if (!band) return;

    const istTime = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );
    const todayIdx = istTime.getDay(); // 0 = Sunday ... 6 = Saturday

    band.querySelectorAll("[data-hours-day]").forEach((card) => {
      const dayVal = parseInt(card.getAttribute("data-hours-day") || "-1", 10);
      card.classList.toggle("is-today", dayVal === todayIdx);
    });

    const summary = band.querySelector('[data-hours="today-summary"]');
    if (summary) {
      const dayNames = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      const mins = istTime.getHours() * 60 + istTime.getMinutes();
      const isOpen = mins >= 540 || mins <= 30;
      summary.textContent = `${dayNames[todayIdx]} · ${isOpen ? "Open Now (9:00 AM – 12:30 AM IST)" : "Opens Today at 9:00 AM IST"}`;
    }
  }

  /* ------------------------------------------------------------------------
     11. Footer 7-Day Schedule Carousel
     ------------------------------------------------------------------------ */
  function initScheduleCarousel() {
    const schedule = document.querySelector('[data-module="schedule"]');
    if (!schedule) return;

    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    const dayLabel = schedule.querySelector('[data-schedule="day"]');
    const prevBtn = schedule.querySelector('[data-schedule="prev"]');
    const nextBtn = schedule.querySelector('[data-schedule="next"]');
    const rowsContainer = schedule.querySelector('[data-schedule="rows"]');
    if (!dayLabel || !rowsContainer) return;

    const istTime = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );
    const todayIdx = istTime.getDay();
    let currentIdx = todayIdx;

    function getRowsForDay(dayIdx) {
      const isWeekend = dayIdx === 0 || dayIdx === 5 || dayIdx === 6;
      return [
        { label: "Bakery & Cupcakes", hours: "09:00 AM – 12:30 AM" },
        { label: "All-Day Breakfast", hours: isWeekend ? "09:00 AM – 04:00 PM" : "09:00 AM – 03:00 PM" },
        { label: "Wood-Fired Pizzas", hours: "11:30 AM – 12:00 AM" },
        { label: "Coffee & Hot Choc", hours: "09:00 AM – 12:30 AM" },
        { label: "Takeaway & Late Night", hours: "09:00 AM – 12:30 AM" },
      ];
    }

    function render() {
      dayLabel.textContent = days[currentIdx];
      const rows = getRowsForDay(currentIdx);
      rowsContainer.innerHTML = rows
        .map(
          (r) => `
          <div class="c-schedule_row">
            <span class="o-typography -body-small">${r.label}</span>
            <span class="c-schedule_col-val o-typography -body-small">${r.hours}</span>
          </div>`
        )
        .join("");
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        currentIdx = (currentIdx + 6) % 7;
        render();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        currentIdx = (currentIdx + 1) % 7;
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initHeaderTicker();
    initHeaderScroll();
    initMobileDrawer();
    initBottomNavSheet();
    initScrollReveals();
    initParallax();
    initHeroCanvas();
    initPromotionsShowcase();
    initAccordions();
    initOpeningHoursHighlight();
    initScheduleCarousel();
  });
})();
