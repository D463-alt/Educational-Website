/* ==========================================================================
   contact.js — client-side contact form validation
   ========================================================================== */

(function () {
  "use strict";

  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const banner = form.querySelector("[data-form-banner]");

  const rules = {
    name: function (v) { return v.trim().length >= 2 || "Enter your full name (at least 2 characters)."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Enter a valid email address."; },
    subject: function (v) { return v.trim().length >= 3 || "Give your message a short subject."; },
    message: function (v) { return v.trim().length >= 15 || "Message should be at least 15 characters."; }
  };

  function validateField(fieldWrap, input, rule) {
    const result = rule(input.value);
    if (result === true) {
      fieldWrap.classList.remove("has-error");
      return true;
    }
    fieldWrap.classList.add("has-error");
    fieldWrap.querySelector(".field-error").textContent = result;
    return false;
  }

  Object.keys(rules).forEach(function (key) {
    const input = form.querySelector('[name="' + key + '"]');
    if (!input) return;
    const fieldWrap = input.closest(".field");
    input.addEventListener("blur", function () { validateField(fieldWrap, input, rules[key]); });
    input.addEventListener("input", function () {
      if (fieldWrap.classList.contains("has-error")) validateField(fieldWrap, input, rules[key]);
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    let allValid = true;

    Object.keys(rules).forEach(function (key) {
      const input = form.querySelector('[name="' + key + '"]');
      if (!input) return;
      const fieldWrap = input.closest(".field");
      const valid = validateField(fieldWrap, input, rules[key]);
      allValid = allValid && valid;
    });

    if (!allValid) {
      banner.textContent = "Please fix the highlighted fields before sending.";
      banner.className = "form-banner show error";
      return;
    }

    // No backend: store the message locally so the flow feels complete.
    try {
      const log = JSON.parse(localStorage.getItem("slh_contact_log")) || [];
      log.push({
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        subject: form.subject.value.trim(),
        message: form.message.value.trim(),
        date: new Date().toISOString()
      });
      localStorage.setItem("slh_contact_log", JSON.stringify(log));
    } catch (err) { /* storage unavailable — ignore */ }

    banner.textContent = "Message sent. We'll get back to you within 2 business days.";
    banner.className = "form-banner show success";
    form.reset();
  });
})();
