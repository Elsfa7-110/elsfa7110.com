/* elsfa7110.com — interactions */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;

  /* ---------- Mobile navigation ---------- */
  var toggle = doc.querySelector(".nav-toggle");
  var nav = doc.getElementById("site-nav");

  function closeNav() {
    body.classList.remove("nav-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }
    body.style.overflow = "";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = !body.classList.contains("nav-open");
      body.classList.toggle("nav-open", open);
      if (open && header) header.classList.remove("is-hidden");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      body.style.overflow = open ? "hidden" : "";
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && body.classList.contains("nav-open")) {
        closeNav();
        toggle.focus();
      }
    });
  }

  /* ---------- Header elevation & auto-hide ---------- */
  var header = doc.querySelector(".site-header");
  var lastScroll = window.scrollY;

  var onScroll = function () {
    var y = window.scrollY;

    if (header) {
      header.classList.toggle("is-scrolled", y > 12);

      if (!body.classList.contains("nav-open")) {
        if (y > lastScroll + 6 && y > 360) {
          header.classList.add("is-hidden");
        } else if (y < lastScroll - 6 || y < 120) {
          header.classList.remove("is-hidden");
        }
      }
    }

    lastScroll = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.04 }
      );

      revealEls.forEach(function (el, index) {
        el.style.setProperty("--reveal-delay", Math.min(index % 4, 3) * 55 + "ms");
        revealObserver.observe(el);
      });
    } else {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  /* ---------- Local time in Egypt ---------- */
  var clock = doc.getElementById("clock");
  function updateClock() {
    if (!clock) return;
    try {
      var time = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Cairo",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(new Date());
      clock.textContent = "Egypt \u00b7 " + time;
    } catch (err) {
      clock.textContent = "Egypt";
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* ---------- Archive filters ---------- */
  var filterButtons = Array.prototype.slice.call(doc.querySelectorAll("[data-filter]"));
  var archiveRows = Array.prototype.slice.call(doc.querySelectorAll("[data-category]"));
  var status = doc.getElementById("filter-status");
  var emptyState = doc.getElementById("empty-state");

  if (filterButtons.length && archiveRows.length) {
    function applyFilter(filter) {
      var shown = 0;

      archiveRows.forEach(function (row) {
        var tags = (row.getAttribute("data-category") || "").split(/\s+/);
        var match = filter === "all" || tags.indexOf(filter) !== -1;
        row.classList.toggle("is-filtered-out", !match);
        if (match) shown += 1;
      });

      filterButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", button.getAttribute("data-filter") === filter ? "true" : "false");
      });

      if (status) {
        status.textContent = "Showing " + shown + " of " + archiveRows.length + " entries";
      }
      if (emptyState) {
        emptyState.classList.toggle("is-visible", shown === 0);
      }
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        applyFilter(button.getAttribute("data-filter"));
      });
    });

    applyFilter("all");
  }

  /* ---------- Mark the current page in navigation ---------- */
  var path = window.location.pathname.replace(/\/+$/, "") || "/";
  Array.prototype.forEach.call(doc.querySelectorAll(".site-nav a[href]"), function (link) {
    var href = link.getAttribute("href");
    if (!href || href.charAt(0) === "#") return;
    var normalized = href.replace(/\/+$/, "").replace(/\/index\.html$/, "") || "/";
    if (normalized === path) link.setAttribute("aria-current", "page");
  });

  /* ---------- Graceful image decoding ---------- */
  if (root) root.classList.add("js-ready");
})();
