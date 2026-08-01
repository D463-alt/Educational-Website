/* ==========================================================================
   auth.js — fake authentication (front-end only, localStorage-backed)
   No real backend: this simulates login/signup for demo purposes.
   ========================================================================== */

(function () {
  "use strict";

  const USER_KEY = "slh_user";
  const ACCOUNTS_KEY = "slh_accounts";

  function getAccounts() {
    try {
      return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveAccounts(list) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  document.addEventListener("DOMContentLoaded", function () {
    const modal = document.querySelector("[data-auth-modal]");
    if (!modal) return;

    const closeBtn = modal.querySelector("[data-modal-close]");
    const tabButtons = modal.querySelectorAll("[data-auth-tab]");
    const panels = modal.querySelectorAll("[data-auth-panel]");
    const banner = modal.querySelector("[data-auth-banner]");

    function closeModal() {
      modal.classList.remove("open");
      if (banner) { banner.className = "form-banner"; banner.textContent = ""; }
    }

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });

    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        tabButtons.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        const target = btn.getAttribute("data-auth-tab");
        panels.forEach(function (p) {
          p.style.display = p.getAttribute("data-auth-panel") === target ? "block" : "none";
        });
      });
    });

    function showBanner(message, type) {
      if (!banner) return;
      banner.textContent = message;
      banner.className = "form-banner show " + type;
    }

    /* ---- Sign up ---- */
    const signupForm = modal.querySelector("[data-signup-form]");
    if (signupForm) {
      signupForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const name = signupForm.querySelector('[name="name"]').value.trim();
        const email = signupForm.querySelector('[name="email"]').value.trim();
        const password = signupForm.querySelector('[name="password"]').value;

        if (name.length < 2) return showBanner("Enter your full name.", "error");
        if (!isValidEmail(email)) return showBanner("Enter a valid email address.", "error");
        if (password.length < 6) return showBanner("Password needs at least 6 characters.", "error");

        const accounts = getAccounts();
        if (accounts.some(function (a) { return a.email === email; })) {
          return showBanner("An account with that email already exists. Try logging in.", "error");
        }

        accounts.push({ name: name, email: email, password: password });
        saveAccounts(accounts);
        localStorage.setItem(USER_KEY, JSON.stringify({ name: name, email: email }));
        showBanner("Account created. Welcome to Smart Learning Hub!", "success");
        window.SLH && window.SLH.refreshAuthChip();
        setTimeout(closeModal, 900);
        signupForm.reset();
      });
    }

    /* ---- Log in ---- */
    const loginForm = modal.querySelector("[data-login-form]");
    if (loginForm) {
      loginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const email = loginForm.querySelector('[name="email"]').value.trim();
        const password = loginForm.querySelector('[name="password"]').value;

        if (!isValidEmail(email)) return showBanner("Enter a valid email address.", "error");

        const accounts = getAccounts();
        const match = accounts.find(function (a) { return a.email === email && a.password === password; });

        if (!match) {
          return showBanner("No matching account. Check your details or sign up.", "error");
        }

        localStorage.setItem(USER_KEY, JSON.stringify({ name: match.name, email: match.email }));
        showBanner("Welcome back, " + match.name.split(" ")[0] + "!", "success");
        window.SLH && window.SLH.refreshAuthChip();
        setTimeout(closeModal, 900);
        loginForm.reset();
      });
    }
  });
})();
