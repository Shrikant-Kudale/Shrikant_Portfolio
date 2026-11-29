/* Photo carousel.
   The motion is a browser port of scripts/build_gallery.py: same slot positions,
   scaling, fading, white centre frame, 4:3 tiles and 2 seconds per image. */
(function () {
  "use strict";

  // ---- settings, matching build_gallery.py
  var SECONDS_PER_IMAGE = 2.0;
  var CANVAS_W = 1200, CANVAS_H = 360;
  var SLOT_X = [0, 312, 489, 609, 725];
  var VISIBLE = 3.5;

  // ---- the maths
  function smoothstep(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }
  function xAt(a) {
    var s = a < 0 ? -1 : 1;
    a = Math.abs(a);
    var i = Math.min(Math.floor(a), SLOT_X.length - 2);
    var t = a - i;
    var pts = [-SLOT_X[1]].concat(SLOT_X);
    var p0 = pts[i], p1 = pts[i + 1], p2 = pts[i + 2], p3 = pts[Math.min(i + 3, pts.length - 1)];
    return s * 0.5 * ((2 * p1) + (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  }
  function scaleAt(a) { return 0.27 + 0.73 * Math.exp(-Math.pow(Math.abs(a) / 1.1, 2)); }
  function opacityAt(a) {
    a = Math.abs(a);
    var base = 0.45 + 0.55 * Math.exp(-Math.pow(a / 1.0, 2));
    return base * smoothstep((VISIBLE - a) / 0.6);
  }
  function frameAt(a) { return smoothstep(1 - Math.abs(a) / 0.6); }

  // ---- page
  var stage = document.getElementById("stage");
  var photos = window.GALLERY || [];
  if (!stage || !photos.length) return;

  var toggle = document.getElementById("toggle");
  var counter = document.getElementById("counter");
  var viewer = document.getElementById("viewer");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var n = photos.length;

  var position = 0;        // which photo is in the centre (fractional while moving)
  var target = null;       // set while gliding to a chosen photo
  var playing = !reduced;
  var hovering = false, focused = false, onScreen = true;
  var drag = null, unit = 1, last = null;

  var slides = photos.map(function (src, i) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "slide";
    button.setAttribute("aria-label", "Photo " + (i + 1) + " of " + n);
    var img = document.createElement("img");
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    var frame = document.createElement("i");
    button.append(img, frame);
    button.addEventListener("click", function (event) {
      if (drag && drag.moved) return;
      var a = offset(i);
      if (Math.abs(a) < 0.6 || event.detail === 0) open(i);
      else glideTo(position + a);
    });
    stage.appendChild(button);
    return { el: button, img: img, frame: frame, src: src };
  });

  // signed distance of photo i from the centre, wrapped around the loop
  function offset(i) {
    var a = ((i - position) % n + n) % n;
    return a > n / 2 ? a - n : a;
  }
  function current() { return ((Math.round(position) % n) + n) % n; }

  function resize() {
    var w = stage.clientWidth;
    // scale like the SVG on wide screens, but keep photos readable on phones
    unit = Math.min(1.35, Math.max(w / CANVAS_W, Math.min(0.72, w / 500)));
    stage.style.height = Math.round(CANVAS_H * unit) + "px";
    render();
  }

  function render() {
    for (var i = 0; i < n; i++) {
      var s = slides[i], a = offset(i), distance = Math.abs(a);
      if (distance < VISIBLE + 1.5 && !s.img.getAttribute("src")) s.img.src = s.src;  // load just in time
      if (distance >= VISIBLE) { s.el.style.visibility = "hidden"; continue; }
      s.el.style.visibility = "visible";
      s.el.style.transform = "translate(" + (xAt(a) * unit).toFixed(1) + "px,0) scale(" + (scaleAt(a) * unit).toFixed(4) + ")";
      s.el.style.opacity = opacityAt(a).toFixed(3);
      s.el.style.zIndex = String(100 - Math.round(distance * 10));
      s.el.tabIndex = distance < 0.5 ? 0 : -1;
      s.frame.style.opacity = frameAt(a).toFixed(3);
    }
    counter.textContent = (current() + 1) + " / " + n;
  }

  function tick(now) {
    var dt = last === null ? 0 : Math.min(0.1, (now - last) / 1000);
    last = now;
    if (onScreen && !drag) {
      if (target !== null) {
        position += (target - position) * Math.min(1, dt * 8);
        if (reduced || Math.abs(target - position) < 0.002) { position = target; target = null; }
        render();
      } else if (playing && !hovering && !focused && !viewer.open) {
        position += dt / SECONDS_PER_IMAGE;
        render();
      }
    }
    requestAnimationFrame(tick);
  }

  function glideTo(value) { target = Math.round(value); }
  function step(direction) { glideTo((target !== null ? target : position) + direction); }

  function open(i) {
    var big = viewer.querySelector("img");
    big.src = slides[i].src;
    big.alt = "Photo " + (i + 1) + " of " + n;
    if (viewer.showModal) viewer.showModal();
  }

  function label() {
    toggle.textContent = playing ? "Pause" : "Play";
    toggle.setAttribute("aria-pressed", String(!playing));
  }

  document.getElementById("prev").addEventListener("click", function () { step(-1); });
  document.getElementById("next").addEventListener("click", function () { step(1); });
  toggle.addEventListener("click", function () { playing = !playing; label(); });
  viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });

  stage.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hovering = true; });
  stage.addEventListener("pointerleave", function () { hovering = false; });
  stage.addEventListener("focusin", function (e) { focused = e.target.matches(":focus-visible"); });
  stage.addEventListener("focusout", function () { focused = false; });
  stage.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  });

  stage.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    drag = { x: e.clientX, start: position, moved: false, id: e.pointerId };
    target = null;
  });
  window.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 6) return;
    drag.moved = true;
    stage.classList.add("dragging");
    position = drag.start - dx / (SLOT_X[1] * unit);
    render();
  });
  function release() {
    if (!drag) return;
    var finished = drag;
    stage.classList.remove("dragging");
    if (finished.moved) glideTo(position);
    // keep the "moved" flag until the click event has passed
    setTimeout(function () { if (drag === finished) drag = null; }, 0);
  }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; }).observe(stage);
  }
  window.addEventListener("resize", resize);

  label();
  resize();
  requestAnimationFrame(tick);
})();
