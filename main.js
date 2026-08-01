/* ==========================================================================
   main.js — runs on every page
   Handles: navbar (mobile toggle + active link), dark/light theme,
   smooth-scroll for in-page anchors, scroll-reveal animation, auth chip
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Theme (dark / light) ---------- */
  const THEME_KEY = "slh_theme";
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));

    const toggleBtn = document.querySelector("[data-theme-toggle]");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        const isDark = root.getAttribute("data-theme") === "dark";
        const next = isDark ? "light" : "dark";
        applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
      });
    }
  }

  /* ---------- Mobile nav toggle ---------- */
  function initMobileNav() {
    const btn = document.querySelector("[data-nav-toggle]");
    const links = document.querySelector("[data-nav-links]");
    if (!btn || !links) return;
    btn.addEventListener("click", function () {
      links.classList.toggle("open");
      const expanded = links.classList.contains("open");
      btn.setAttribute("aria-expanded", String(expanded));
    });
    // close menu when a link is tapped (mobile)
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { links.classList.remove("open"); });
    });
  }

  /* ---------- Active link highlighting ---------- */
  function initActiveLink() {
    const current = (document.body.getAttribute("data-page") || "").toLowerCase();
    document.querySelectorAll("[data-nav-links] a[data-page]").forEach(function (a) {
      if (a.getAttribute("data-page") === current) {
        a.classList.add("active");
        a.setAttribute("aria-current", "page");
      }
    });
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        const id = link.getAttribute("href");
        if (id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* ---------- Scroll-reveal animation ---------- */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Fake auth chip in navbar ---------- */
  const AUTH_KEY = "slh_user";

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEY));
    } catch (e) {
      return null;
    }
  }

  function initAuthChip() {
    const slot = document.querySelector("[data-auth-slot]");
    if (!slot) return;
    const user = getUser();

    if (user && user.name) {
      const initial = user.name.trim().charAt(0).toUpperCase() || "U";
      slot.innerHTML =
        '<div class="user-chip">' +
        '<span class="avatar">' + initial + '</span>' +
        '<span>' + user.name.split(" ")[0] + '</span>' +
        '</div>' +
        '<button class="btn btn-ghost btn-sm" data-logout type="button">Log out</button>';

      const logoutBtn = slot.querySelector("[data-logout]");
      logoutBtn.addEventListener("click", function () {
        localStorage.removeItem(AUTH_KEY);
        initAuthChip();
      });
    } else {
      slot.innerHTML = '<button class="btn btn-ghost btn-sm" data-open-auth type="button">Sign in</button>';
      const signInBtn = slot.querySelector("[data-open-auth]");
      signInBtn.addEventListener("click", function () {
        const modal = document.querySelector("[data-auth-modal]");
        if (modal) {
          modal.classList.add("open");
        } else {
          window.location.href = (document.body.getAttribute("data-root") || "") + "about.html#signin";
        }
      });
    }
  }

  /* expose a couple of helpers for other scripts (auth.js) */
  window.SLH = window.SLH || {};
  window.SLH.getUser = getUser;
  window.SLH.refreshAuthChip = initAuthChip;

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initMobileNav();
    initActiveLink();
    initSmoothScroll();
    initScrollReveal();
    initAuthChip();
  });
})();
