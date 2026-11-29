(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- photo: try other formats, else keep the "SK" placeholder ---------- */
  function withFallbacks(img, sources, onFail) {
    function next() {
      if (sources.length) img.src = sources.shift();
      else onFail();
    }
    img.addEventListener("error", next);
    if (img.complete && img.naturalWidth === 0) next();   // failed before this script ran
  }
  var photo = document.getElementById("photo");
  withFallbacks(photo, ["data/profile.jpeg", "data/profile.png", "data/profile.webp"], function () { photo.remove(); });

  /* ---------- badge: your own copy if present, else Credly's official image ---------- */
  var badge = document.getElementById("badge");
  withFallbacks(badge, ["https://images.credly.com/images/1a634b4e-3d6b-4a74-b118-c0dcb429e8d2/image.png"], function () {
    badge.parentElement.classList.add("failed");
  });

  /* ---------- name "decodes" once on load ---------- */
  if (!reduced) {
    var glyphs = "01<>/{}[]#*+=ABCDEFXZ";
    document.querySelectorAll("[data-decode]").forEach(function (el, line) {
      var text = el.textContent, start = null;
      el.setAttribute("aria-label", text);
      function frame(now) {
        if (start === null) start = now;
        var done = Math.floor((now - start - line * 250) / 55);
        if (done >= text.length) { el.textContent = text; el.removeAttribute("aria-label"); return; }
        el.textContent = text.split("").map(function (c, i) {
          return c === " " || i < done ? c : glyphs[Math.floor(Math.random() * glyphs.length)];
        }).join("");
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  /* ---------- typing line ---------- */
  var typed = document.getElementById("typed");
  var roles = ["Computer Vision Researcher", "Edge-AI and Analytics", "Agentic AI Engineer",
    "Multimodal RAG and LLM Systems", "Neuro-AI and EEG Researcher", "MLOps on AWS", "Published Author"];
  if (!reduced) {
    var r = 0, count = roles[0].length, deleting = true;
    (function type() {
      var wait = deleting ? 30 : 65;
      count += deleting ? -1 : 1;
      typed.textContent = roles[r].slice(0, count);
      if (deleting && count === 0) { deleting = false; r = (r + 1) % roles.length; wait = 250; }
      else if (!deleting && count === roles[r].length) { deleting = true; wait = 1600; }
      setTimeout(type, wait);
    })();
  }

  /* ---------- neural network background ---------- */
  var canvas = document.getElementById("network");
  var ctx = canvas.getContext("2d");
  var nodes = [], W = 0, H = 0, mouse = null, visible = true;
  function setup() {
    var ratio = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * ratio; canvas.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    var total = Math.min(90, Math.round(W * H / 13000));
    nodes = [];
    for (var i = 0; i < total; i++) {
      nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45 });
    }
    draw();
  }
  function link(a, b, reach, color) {
    var d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > reach) return;
    ctx.strokeStyle = "rgba(" + color + "," + (0.42 * (1 - d / reach)).toFixed(3) + ")";
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < nodes.length; i++) {
      var p = nodes[i];
      for (var j = i + 1; j < nodes.length; j++) link(p, nodes[j], 130, "139,92,246");
      if (mouse) link(p, mouse, 180, "34,211,238");
      ctx.fillStyle = "rgba(160,190,255,.65)";
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.7, 0, 6.283); ctx.fill();
    }
  }
  function animate() {
    if (visible) {
      nodes.forEach(function (p) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
      });
      draw();
    }
    requestAnimationFrame(animate);
  }
  setup();
  var lastWidth = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth !== lastWidth) { lastWidth = window.innerWidth; setup(); }
  });
  if (!reduced) {
    var hero = canvas.parentElement;
    hero.addEventListener("pointermove", function (e) {
      var box = canvas.getBoundingClientRect();
      mouse = { x: e.clientX - box.left, y: e.clientY - box.top };
    });
    hero.addEventListener("pointerleave", function () { mouse = null; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(canvas);
    }
    animate();
  }

  /* ---------- ID card tilt and card spotlight ---------- */
  if (finePointer && !reduced) {
    var card = document.querySelector(".id-card");
    card.addEventListener("pointermove", function (e) {
      var b = card.getBoundingClientRect();
      var x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      card.style.transform = "perspective(900px) rotateY(" + (x * 8) + "deg) rotateX(" + (-y * 8) + "deg)";
    });
    card.addEventListener("pointerleave", function () { card.style.transform = ""; });
  }
  document.querySelectorAll(".glow").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var b = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - b.left) + "px");
      el.style.setProperty("--my", (e.clientY - b.top) + "px");
    });
  });

  /* ---------- running skill rows: duplicate once for a seamless loop ---------- */
  document.querySelectorAll("[data-marquee]").forEach(function (list) {
    Array.prototype.slice.call(list.children).forEach(function (item) {
      var copy = item.cloneNode(true);
      copy.classList.add("clone");
      list.appendChild(copy);
    });
  });

  /* ---------- timeline slides in ---------- */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("seen"); watcher.unobserve(e.target); }
      });
    }, { threshold: .2 });
    items.forEach(function (el) { watcher.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("seen"); });
  }

  /* ---------- copy buttons ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      function show(text) {
        button.textContent = text;
        setTimeout(function () { button.textContent = "Copy"; }, 1800);
      }
      if (!navigator.clipboard) return show("Select to copy");
      navigator.clipboard.writeText(button.dataset.copy).then(
        function () { show("Copied"); },
        function () { show("Select to copy"); });
    });
  });
})();
