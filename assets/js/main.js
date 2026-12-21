/* ==========================================================================
   Mengjie Ren · Personal Homepage interactions
   ========================================================================== */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const navbar = $("#navbar");
  const navLinks = $("#navLinks");
  const navToggle = $("#navToggle");
  const progress = $("#scrollProgress");
  const backToTop = $("#backToTop");
  const toast = $("#toast");

  /* ---------- scroll progress / navbar state / back-to-top ---------- */
  let ticking = false;

  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

    if (progress) progress.style.width = (ratio * 100).toFixed(2) + "%";
    if (navbar) navbar.classList.toggle("scrolled", y > 8);
    if (backToTop) backToTop.classList.toggle("show", y > 560);
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- mobile navigation ---------- */
  function closeMenu() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const open = !navLinks.classList.contains("open");
      navLinks.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    $$("a", navLinks).forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (e) {
      if (!navLinks.classList.contains("open")) return;
      if (navLinks.contains(e.target) || navToggle.contains(e.target)) return;
      closeMenu();
    });

    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- active nav link via IntersectionObserver ---------- */
  const sections = $$("main section[id]");
  const links = $$(".nav-links a[href^='#']");
  const linkByHash = {};
  links.forEach(function (a) {
    linkByHash[a.getAttribute("href")] = a;
  });

  function setActive(hash) {
    links.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === hash);
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    const visible = new Map();
    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
      });
      let bestId = null;
      let bestRatio = 0;
      visible.forEach(function (ratio, id) {
        if (ratio > bestRatio) { bestRatio = ratio; bestId = id; }
      });
      if (bestId && linkByHash["#" + bestId]) setActive("#" + bestId);
    }, {
      rootMargin: "-18% 0px -55% 0px",
      threshold: [0, 0.08, 0.2, 0.45, 0.7, 1]
    });
    sections.forEach(function (sec) { sectionObserver.observe(sec); });
  }

  /* ---------- reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- project filters ---------- */
  const filterBtns = $$(".filter-btn");
  const projectCards = $$("#projectList .project-card");

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = btn.dataset.filter || "all";
      filterBtns.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      projectCards.forEach(function (card) {
        const show = filter === "all" || card.dataset.cat === filter;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ---------- scrollable news box ---------- */
  const newsWrap = $("#newsWrap");
  const newsBox = $("#newsBox");
  if (newsWrap && newsBox) {
    const newsItems = Array.from(newsBox.querySelectorAll(".news-item"));
    const updateNewsFade = function () {
      const atEnd = newsBox.scrollTop + newsBox.clientHeight >= newsBox.scrollHeight - 4;
      newsWrap.classList.toggle("at-end", atEnd);
    };
    const sizeNewsBox = function () {
      if (newsItems.length >= 2) {
        const styles = window.getComputedStyle(newsBox);
        const extra =
          parseFloat(styles.paddingTop || 0) +
          parseFloat(styles.paddingBottom || 0) +
          parseFloat(styles.borderTopWidth || 0) +
          parseFloat(styles.borderBottomWidth || 0);
        const twoRows =
          newsItems[0].getBoundingClientRect().height +
          newsItems[1].getBoundingClientRect().height;
        newsBox.style.maxHeight = Math.ceil(twoRows + extra) + "px";
      }
      updateNewsFade();
    };
    newsBox.addEventListener("scroll", updateNewsFade, { passive: true });
    window.addEventListener("resize", sizeNewsBox);
    window.addEventListener("load", sizeNewsBox);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(sizeNewsBox);
    }
    sizeNewsBox();
  }

  /* ---------- copy email + toast ---------- */
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  const copyBtn = $("#copyEmailBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const email = copyBtn.dataset.email || "renmengjie2024@163.com";
      const done = function () { showToast("Email copied: " + email); };
      const fallback = function () {
        try {
          const ta = document.createElement("textarea");
          ta.value = email;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand("copy");
          document.body.removeChild(ta);
          if (ok) done();
          else showToast("Please copy the email manually: " + email);
        } catch (err) {
          showToast("Please copy the email manually: " + email);
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(fallback);
      } else {
        fallback();
      }
    });
  }

  /* ---------- footer year ---------- */
  // Keep authored year; nothing else needed.
})();
