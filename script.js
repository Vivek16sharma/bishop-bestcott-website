/* Bishop Bestcott International School - website behaviour */

(function () {
  "use strict";

  var SCHOOL_PHONE_INTL = "917209453694";       // WhatsApp number (country code + number)
  var SCHOOL_EMAIL = "bishopbestcott@gmail.com";

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("siteNav");

  function closeMenu() {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") closeMenu();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- Highlight current section in the menu ---------- */
  var links = Array.prototype.slice.call(nav.querySelectorAll("a[href^='#']:not(.nav-cta)"));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ---------- Read more buttons ---------- */
  document.querySelectorAll("[data-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-toggle"));
      var willShow = target.hidden;
      target.hidden = !willShow;
      btn.textContent = willShow ? "Show less" : "Read more";
      btn.setAttribute("aria-expanded", String(willShow));
    });
  });

  /* ---------- Academic tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tabs [role='tab']"));

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* ---------- Admission enquiry form ---------- */
  var form = document.getElementById("enquiryForm");
  var note = document.getElementById("formNote");
  var lastButton = null;

  // Remember which button (WhatsApp or email) was pressed
  form.querySelectorAll("button[type='submit']").forEach(function (b) {
    b.addEventListener("click", function () { lastButton = b; });
  });

  // Allow only digits in the phone field
  form.phone.addEventListener("input", function () {
    form.phone.value = form.phone.value.replace(/\D/g, "").slice(0, 10);
  });

  function setError(name, message) {
    var field = form[name].closest(".field");
    var out = form.querySelector('.error[data-for="' + name + '"]');
    field.classList.toggle("invalid", Boolean(message));
    form[name].setAttribute("aria-invalid", message ? "true" : "false");
    if (out) out.textContent = message || "";
  }

  function validate() {
    var ok = true;
    var v = function (n) { return form[n].value.trim(); };

    if (v("parent").length < 2) { setError("parent", "Enter the parent or guardian name."); ok = false; } else setError("parent", "");
    if (v("child").length < 2) { setError("child", "Enter the child's name."); ok = false; } else setError("child", "");
    if (!v("grade")) { setError("grade", "Select the class."); ok = false; } else setError("grade", "");
    if (!/^[6-9]\d{9}$/.test(v("phone"))) { setError("phone", "Enter a valid 10 digit mobile number."); ok = false; } else setError("phone", "");
    if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) { setError("email", "Enter a valid email address."); ok = false; } else setError("email", "");

    return ok;
  }

  function buildMessage() {
    var v = function (n) { return form[n].value.trim(); };
    var lines = [
      "Admission enquiry for session 2027-2028",
      "",
      "Parent/Guardian: " + v("parent"),
      "Child: " + v("child"),
      "Class: " + v("grade"),
      "Mobile: " + v("phone")
    ];
    if (v("email")) lines.push("Email: " + v("email"));
    if (v("msg")) lines.push("Message: " + v("msg"));
    return lines.join("\n");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    note.textContent = "";

    if (!validate()) {
      var firstBad = form.querySelector(".invalid input, .invalid select");
      if (firstBad) firstBad.focus();
      note.textContent = "Please fix the highlighted fields and try again.";
      return;
    }

    var text = buildMessage();
    var via = lastButton ? lastButton.getAttribute("data-via") : "whatsapp";

    if (via === "email") {
      var subject = "Admission enquiry 2027-28: " + form.child.value.trim();
      window.location.href = "mailto:" + SCHOOL_EMAIL +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(text);
      note.textContent = "Your email app should open with the details filled in. Press send there to finish.";
    } else {
      var url = "https://wa.me/" + SCHOOL_PHONE_INTL + "?text=" + encodeURIComponent(text);
      window.open(url, "_blank", "noopener");
      note.textContent = "WhatsApp is opening with your details. Press send there to finish.";
    }
  });

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
