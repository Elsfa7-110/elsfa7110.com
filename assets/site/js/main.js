/* elsfa7110.com — interactions */
(function () {
  "use strict";

  var doc = document;
  var body = doc.body;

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
      clock.textContent = time;
    } catch (err) {
      clock.textContent = "--:--";
    }
  }
  updateClock();
  if (clock) setInterval(updateClock, 30000);

  /* ---------- Particle field ---------- */
  var canvas = doc.getElementById("field");

  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var points = [];
    var width = 0;
    var height = 0;
    var dpr = 1;
    var frame = null;
    var mouse = { x: -9999, y: -9999 };
    var LINK_DISTANCE = 140;
    var MOUSE_DISTANCE = 190;

    function pointCount() {
      if (window.innerWidth < 600) return 26;
      if (window.innerWidth < 1000) return 42;
      return 64;
    }

    function initPoints() {
      points = [];
      var count = pointCount();

      for (var i = 0; i < count; i++) {
        points.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() < 0.14 ? 1.7 : 1,
          accent: Math.random() < 0.14
        });
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initPoints();
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < points.length; i++) {
        var p = points[i];

        for (var j = i + 1; j < points.length; j++) {
          var q = points[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < LINK_DISTANCE) {
            var alpha = (1 - dist / LINK_DISTANCE) * 0.13;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(243, 241, 234, " + alpha.toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (!reducedMotion) {
          var mdx = p.x - mouse.x;
          var mdy = p.y - mouse.y;
          var mdist = Math.sqrt(mdx * mdx + mdy * mdy);

          if (mdist < MOUSE_DISTANCE) {
            var malpha = (1 - mdist / MOUSE_DISTANCE) * 0.22;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = "rgba(255, 77, 58, " + malpha.toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.accent ? "rgba(255, 77, 58, 0.9)" : "rgba(243, 241, 234, 0.55)";
        ctx.fill();
      }
    }

    function step() {
      for (var i = 0; i < points.length; i++) {
        var p = points[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }

      draw();
      frame = window.requestAnimationFrame(step);
    }

    function start() {
      if (reducedMotion) {
        draw();
        return;
      }
      if (!frame) frame = window.requestAnimationFrame(step);
    }

    function stop() {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
    }

    var resizeTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 180);
    });

    window.addEventListener("pointermove", function (event) {
      if (reducedMotion) return;
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    }, { passive: true });

    window.addEventListener("pointerleave", function () {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) {
        stop();
      } else {
        start();
      }
    });

    resize();
    start();
  }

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
  Array.prototype.forEach.call(doc.querySelectorAll(".page-nav a[href]"), function (link) {
    var href = link.getAttribute("href");
    if (!href || href.charAt(0) === "#") return;
    var normalized = href.replace(/\/+$/, "").replace(/\/index\.html$/, "") || "/";
    if (normalized === path) link.setAttribute("aria-current", "page");
  });
})();
