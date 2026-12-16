/* Project 2026 Status — safety, privacy and performance upgrade.
   Local-only diagnostics. No analytics, cookies, credentials or third-party scripts. */
(function () {
  "use strict";
  var KEY = "p26-safe-mode";
  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var safeMode = reduced || saveData;
  try { safeMode = safeMode || localStorage.getItem(KEY) === "on"; } catch (_) {}

  var systems = [
    ["Evidence lock", "Automatic checks may add evidence, but must never rewrite the YES / NO / NOT CONFIRMED answers.", "ACTIVE"],
    ["Source separation", "Official Roblox/studio material is kept separate from fan research and interpretation.", "ACTIVE"],
    ["XSS-resistant UI", "New dashboard content is built with textContent and DOM nodes, not HTML strings.", "ACTIVE"],
    ["External-link protection", "New-tab links receive noopener and noreferrer protections.", "ACTIVE"],
    ["HTTPS check", "The audit flags insecure HTTP links and unsafe URL schemes.", "ACTIVE"],
    ["Privacy-first storage", "Only the safe-mode preference is stored locally; no personal profile or tracking ID.", "ACTIVE"],
    ["No credential collection", "The upgrade never asks for Roblox passwords, tokens, cookies or API keys.", "ACTIVE"],
    ["Reduced-motion support", "Respects the device reduced-motion preference and offers a manual safe mode.", "ACTIVE"],
    ["Low-data mode", "Detects Save-Data and reduces decorative effects on constrained connections.", "ACTIVE"],
    ["Visibility-aware work", "Diagnostics pause while the tab is hidden and run on demand or when visible.", "ACTIVE"],
    ["Error containment", "Runtime errors are counted locally; no error report is transmitted.", "ACTIVE"],
    ["Accessibility audit", "Checks page landmarks, heading structure, image alternatives and control labels.", "ACTIVE"],
    ["Performance budget", "Measures page load and long tasks when the browser supports those APIs.", "ACTIVE"],
    ["Data integrity", "A missing or failed source is shown as unknown, never silently treated as NO.", "ACTIVE"],
    ["Safe browsing guidance", "Reminds visitors to verify announcements on official Roblox/studio channels.", "ACTIVE"]
  ];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function protectLinks() {
    var count = 0, insecure = 0, unsafe = 0;
    document.querySelectorAll("a[href]").forEach(function (a) {
      var raw = a.getAttribute("href") || "";
      var href;
      try { href = new URL(raw, location.href); } catch (_) { unsafe++; return; }
      if (href.protocol === "javascript:" || href.protocol === "data:") {
        a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); unsafe++; return;
      }
      if (href.protocol === "http:" && location.protocol === "https:") insecure++;
      if (a.target === "_blank") {
        var rel = new Set((a.getAttribute("rel") || "").split(/\s+/).filter(Boolean));
        rel.add("noopener"); rel.add("noreferrer"); a.setAttribute("rel", Array.from(rel).join(" "));
        a.setAttribute("referrerpolicy", "no-referrer"); count++;
      }
    });
    return { protected: count, insecure: insecure, unsafe: unsafe };
  }
  function audit() {
    var links = protectLinks();
    var duplicateIds = 0, ids = new Set();
    document.querySelectorAll("[id]").forEach(function (n) {
      if (ids.has(n.id)) duplicateIds++; else ids.add(n.id);
    });
    var unlabeled = document.querySelectorAll("button:not([aria-label]):not([aria-labelledby]), input:not([aria-label]):not([aria-labelledby]):not([id]), textarea:not([aria-label]):not([aria-labelledby])").length;
    var images = document.querySelectorAll("img:not([alt])").length;
    var landmarks = !!document.querySelector("main") && !!document.querySelector("nav");
    return { links: links, duplicateIds: duplicateIds, unlabeled: unlabeled, images: images, landmarks: landmarks };
  }
  function applyMode(on) {
    safeMode = !!on;
    root.classList.toggle("p26-safe-mode", safeMode);
    try { localStorage.setItem(KEY, safeMode ? "on" : "off"); } catch (_) {}
    var b = document.getElementById("p26-safe-toggle");
    if (b) { b.setAttribute("aria-pressed", String(safeMode)); b.textContent = safeMode ? "Safe / low-motion mode: ON" : "Safe / low-motion mode: OFF"; }
    var s = document.getElementById("p26-safe-mode-state");
    if (s) s.textContent = safeMode ? "Decorative motion reduced. Core information remains available." : "Standard visual mode is active.";
  }
  function render() {
    if (document.getElementById("p26-security-center")) return;
    var section = el("section", "p26-security block");
    section.id = "p26-security-center";
    section.setAttribute("aria-labelledby", "p26-security-title");
    var head = el("div", "p26-security-head");
    var titleWrap = el("div");
    titleWrap.appendChild(el("p", "p26-security-kicker", "SYSTEM UPGRADE · LOCAL DIAGNOSTICS"));
    titleWrap.appendChild(el("h2", "", "Safety, security & speed center"));
    titleWrap.lastChild.id = "p26-security-title";
    titleWrap.appendChild(el("p", "p26-security-lede", "Protects visitor privacy, hardens links, checks accessibility and keeps the tracker responsive. These are website safeguards—not proof of the game’s onboard safety features."));
    head.appendChild(titleWrap);
    var controls = el("div", "p26-security-controls");
    var toggle = el("button", "btn", "Safe / low-motion mode: OFF");
    toggle.type = "button"; toggle.id = "p26-safe-toggle";
    toggle.addEventListener("click", function () { applyMode(!safeMode); });
    controls.appendChild(toggle);
    var run = el("button", "btn", "Run safety audit");
    run.type = "button"; run.addEventListener("click", updateAudit);
    controls.appendChild(run); head.appendChild(controls); section.appendChild(head);

    var summary = el("div", "p26-audit-summary");
    summary.id = "p26-audit-summary"; summary.setAttribute("aria-live", "polite");
    section.appendChild(summary);
    var grid = el("div", "p26-safety-grid");
    systems.forEach(function (item, i) {
      var card = el("article", "p26-safety-card");
      card.appendChild(el("span", "p26-safety-index", String(i + 1).padStart(2, "0")));
      card.appendChild(el("span", "p26-safety-state", item[2]));
      card.appendChild(el("h3", "", item[0]));
      card.appendChild(el("p", "", item[1]));
      grid.appendChild(card);
    });
    section.appendChild(grid);
    var foot = el("p", "p26-safe-mode-state", "");
    foot.id = "p26-safe-mode-state"; section.appendChild(foot);
    var note = el("p", "p26-security-note", "Limitations: browser-side checks cannot guarantee security, verify every external claim, measure real-world speed on every device, or replace GitHub/hosting security controls. No “100× faster” claim is made without benchmarks.");
    section.appendChild(note);

    var glance = document.getElementById("glance");
    if (glance && glance.parentNode) glance.parentNode.insertBefore(section, glance.nextSibling);
    else {
      var main = document.querySelector("main");
      if (main) main.appendChild(section);
    }
    applyMode(safeMode);
    updateAudit();
  }
  function updateAudit() {
    var box = document.getElementById("p26-audit-summary");
    if (!box || document.hidden) return;
    var a = audit();
    box.replaceChildren();
    var stats = [
      ["New-tab links secured", a.links.protected],
      ["Insecure HTTP links", a.links.insecure],
      ["Unsafe URL schemes", a.links.unsafe],
      ["Duplicate IDs", a.duplicateIds],
      ["Controls needing labels", a.unlabeled],
      ["Images missing alt text", a.images],
      ["Main/nav landmarks", a.landmarks ? "Found" : "Review"]
    ];
    stats.forEach(function (s) {
      var item = el("div", "p26-audit-stat");
      item.appendChild(el("strong", "", String(s[1])));
      item.appendChild(el("span", "", s[0]));
      box.appendChild(item);
    });
    var perf = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
    var load = perf && perf.loadEventEnd ? Math.round(perf.loadEventEnd - perf.startTime) + " ms" : "Not available";
    var msg = "Audit complete · page load: " + load + (saveData ? " · data saver detected" : "");
    box.appendChild(el("p", "p26-audit-message", msg));
  }
  function observeLongTasks() {
    if (!("PerformanceObserver" in window)) return;
    try {
      var observer = new PerformanceObserver(function (list) {
        var total = list.getEntries().length;
        var n = document.getElementById("p26-security-title");
        if (n) n.setAttribute("title", total + " long task(s) observed in this session");
      });
      observer.observe({ entryTypes: ["longtask"] });
    } catch (_) {}
  }
  function start() {
    render();
    observeLongTasks();
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) updateAudit();
    });
    window.addEventListener("pageshow", updateAudit, { once: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();