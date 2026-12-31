// Streaming: on iPhone / iPad / Mac Safari each video plays its HLS version (data-hls) instead of the one big MP4.
// It starts at once in a lighter quality and moves up to the original 1080p within seconds; tab jumps only load
// the few seconds they need. Other browsers keep the MP4 (src).
(function () {
  "use strict";
  var probe = document.createElement("video");
  if (!probe.canPlayType || !probe.canPlayType("application/vnd.apple.mpegurl")) return;
  var ua = navigator.userAgent;
  // Apple's own player only (every iPhone / iPad browser, Mac Safari); not desktop Chrome / Edge.
  if (!/iPhone|iPad|iPod/.test(ua) && !(/Macintosh/.test(ua) && !/Chrome\/|Chromium|Edg\//.test(ua))) return;
  document.querySelectorAll("video[data-hls]").forEach(function (v) {
    v.setAttribute("src", v.getAttribute("data-hls"));
    if (v.preload !== "none") v.load();
  });
})();

// Portfolio v2 interactions: mobile nav, active-section highlighting, demo video dialog.
(function () {
  "use strict";

  // ---- mobile nav toggle ----
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.getElementById("nav-menu");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  // ---- nav links that open in a new tab on mobile only (data-newtab-mobile) ----
  // 960px is where the hamburger menu appears in v2.css; keep the two in step.
  var mobileNav = window.matchMedia("(max-width: 960px)");
  function setNewTabLinks() {
    document.querySelectorAll("[data-newtab-mobile]").forEach(function (a) {
      var note = a.querySelector(".sr-only");
      if (mobileNav.matches) {
        a.setAttribute("href", "?section=" + a.hash.slice(1) + a.hash);   // only that section
        a.target = "_blank";
        a.rel = "noopener";
        if (!note) a.insertAdjacentHTML("beforeend", '<span class="sr-only"> (opens in a new tab)</span>');
      } else {
        a.setAttribute("href", a.hash);
        a.removeAttribute("target");
        a.removeAttribute("rel");
        if (note) note.remove();
      }
    });
  }
  setNewTabLinks();
  if (mobileNav.addEventListener) mobileNav.addEventListener("change", setNewTabLinks);
  else mobileNav.addListener(setNewTabLinks);   // Safari 13 and older

  // ---- highlight the nav link for the section in view ----
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__links a"));
  var sections = links
    .map(function (a) { return document.getElementById(a.hash.slice(1)); })
    .filter(Boolean);

  function setActive(id) {
    links.forEach(function (a) {
      if (a.hash === "#" + id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting ? en.intersectionRatio : 0; });
      // pick the first section (in document order) that is meaningfully visible
      for (var i = 0; i < sections.length; i++) {
        if (visible[sections[i].id] > 0) { setActive(sections[i].id); break; }
      }
    }, { rootMargin: "-100px 0px -55% 0px", threshold: [0, 0.01] });
    sections.forEach(function (s) { io.observe(s); });
  }

  // ---- demo video dialog ----
  var dialog = document.getElementById("video-dialog");
  var openers = document.querySelectorAll("[data-video-open]");
  if (dialog && typeof dialog.showModal === "function") {
    var video = dialog.querySelector("video");
    openers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var src = btn.getAttribute("data-video-open") || "video/Main%20Video.mp4";
        if (video.getAttribute("src") !== src) video.setAttribute("src", src);
        dialog.setAttribute("aria-label", btn.getAttribute("data-video-title") || "Demo video");
        dialog.showModal();
        video.play().catch(function () { /* autoplay may be blocked; controls are visible */ });
      });
    });
    dialog.querySelector("[data-video-close]").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", function () { video.pause(); });
  } else {
    // very old browsers: fall back to opening the file directly
    openers.forEach(function (btn) {
      btn.addEventListener("click", function () { window.open(btn.getAttribute("data-video-open") || "video/Main%20Video.mp4", "_blank", "noopener"); });
    });
  }
})();

// Square off the nav's top corners once it is stuck to the top of the viewport.
(function () {
  "use strict";
  var header = document.querySelector(".site-header");
  if (!header) return;
  var startTop = header.getBoundingClientRect().top + window.scrollY;
  function update() { header.classList.toggle("is-stuck", window.scrollY >= startTop - 0.5); }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", function () {
    header.classList.remove("is-stuck");
    startTop = header.getBoundingClientRect().top + window.scrollY;
    update();
  });
  update();
})();

// Demo carousel: arrow buttons page the scroll-snap track; arrows hide at the ends.
(function () {
  "use strict";
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var track = root.querySelector(".carousel__track");
    var prev = root.querySelector("[data-carousel-prev]");
    var next = root.querySelector("[data-carousel-next]");
    if (!track) return;
    function step() {
      var slide = track.querySelector(".carousel__slide");
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      var w = slide ? slide.getBoundingClientRect().width + gap : track.clientWidth;
      return Math.max(w, Math.floor((track.clientWidth + gap) / w) * w);
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
    }
    prev.addEventListener("click", function () { track.scrollBy({ left: -step() }); });
    next.addEventListener("click", function () { track.scrollBy({ left: step() }); });
    track.addEventListener("keydown", function (e) {
      if (e.target !== track) return;
      if (e.key === "ArrowRight") { e.preventDefault(); track.scrollBy({ left: step() }); }
      if (e.key === "ArrowLeft") { e.preventDefault(); track.scrollBy({ left: -step() }); }
    });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  });
})();

// Video cards: silent preview while hovered (desktop pointers only; respects reduced motion).
(function () {
  "use strict";
  var canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canHover || reduce) return;
  document.querySelectorAll(".demo-card__preview").forEach(function (v) {
    var card = v.closest(".demo-card");
    var timer;
    v.addEventListener("playing", function () { v.classList.add("is-playing"); });
    card.addEventListener("mouseenter", function () {
      // short delay so sweeping the cursor across the row doesn't start downloads
      timer = setTimeout(function () {
        if (!v.getAttribute("src")) v.setAttribute("src", v.getAttribute("data-preview-src"));
        v.play().catch(function () {});
      }, 250);
    });
    card.addEventListener("mouseleave", function () {
      clearTimeout(timer);
      v.pause();
      v.classList.remove("is-playing");
    });
  });
})();

// About video: loops, and plays (muted) on its own while it is on screen; pauses when
// scrolled away. The first click/tap inside the player turns the sound on and keeps
// it playing; if the viewer pauses it themselves, scrolling won't restart it.
(function () {
  "use strict";
  var v = document.querySelector("[data-about-autoplay] video[data-reel=\"short\"]") || document.querySelector("[data-about-autoplay] video");
  if (!v) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var box = v.parentElement;
  var inView = false, userPaused = false, ours = false, switchedAt = 0;
  v.loop = true;

  function autoPlay() {
    if (reduce || userPaused || !v.paused || box.getAttribute("data-current") === "long") return;
    if (!switchedAt) v.muted = true;          // browsers only autoplay muted video
    v.play().catch(function () {});
  }
  function autoPause() {
    if (v.paused) return;
    ours = true;
    v.pause();
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      if (inView) autoPlay(); else autoPause();
    }, { threshold: 0.5 }).observe(box);
  }
  box.addEventListener("pointerdown", function () {
    if (v.paused || !v.muted) return;
    switchedAt = Date.now();                  // first click while it plays muted: sound on
    v.muted = false;
  }, true);
  v.addEventListener("pause", function () {
    if (ours) { ours = false; return; }       // paused by scrolling away
    // a click on the picture toggles pause in Chrome; while switching the sound on the
    // viewer means "watch this", so keep it playing
    if (switchedAt && Date.now() - switchedAt < 400) { switchedAt = 1; v.play().catch(function () {}); return; }
    if (inView) userPaused = true;            // the viewer paused it
  });
  v.addEventListener("play", function () { userPaused = false; });
})();

// 10-second rewind / fast-forward for every video player ([data-video-skip]);
// buttons plus ←/→ keys while the player has focus or the pop-up is open.
(function () {
  "use strict";
  var ICON_BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z" fill="currentColor"/><text x="12" y="15.6" text-anchor="middle" font-size="6.5" font-weight="700" fill="currentColor" font-family="Arial,sans-serif">10</text></svg>';
  var ICON_FWD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2l5 4-5 4V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8z" fill="currentColor"/><text x="12" y="15.6" text-anchor="middle" font-size="6.5" font-weight="700" fill="currentColor" font-family="Arial,sans-serif">10</text></svg>';
  function skip(v, s) {
    if (!isFinite(v.duration)) { v.currentTime = Math.max(0, v.currentTime + s); return; }
    v.currentTime = Math.min(Math.max(0, v.currentTime + s), v.duration - 0.1);
  }
  document.querySelectorAll("[data-video-skip]").forEach(function (box) {
    if (!box.querySelector("video")) return;
    function shown() { return box.querySelector("video:not([hidden])") || box.querySelector("video"); }
    [["back", -10, "Rewind 10 seconds", ICON_BACK], ["fwd", 10, "Forward 10 seconds", ICON_FWD]].forEach(function (b) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vskip vskip--" + b[0];
      btn.setAttribute("aria-label", b[2]);
      btn.innerHTML = b[3];
      btn.addEventListener("click", function (e) { e.stopPropagation(); skip(shown(), b[1]); });
      box.appendChild(btn);
    });
    box.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.target.closest && e.target.closest("input, textarea")) return;
      e.preventDefault();
      skip(shown(), e.key === "ArrowLeft" ? -10 : 10);
    });
  });
})();

// About video tabs. The box holds two reels: the short one ("Highlights") and the long one (year tabs), which stays
// hidden. The long reel's index loads once About comes into view and it starts buffering as soon as someone points at
// or focuses the tabs, so a click only has to jump. "Highlights" plays the short reel from the start with sound; a year
// tab shows the long reel at data-year-start (seconds). The tab for what is showing stays highlighted.
(function () {
  "use strict";
  var box = document.querySelector("[data-about-autoplay]");
  if (!box) return;
  var sv = box.querySelector('video[data-reel="short"]');
  var lv = box.querySelector('video[data-reel="long"]');
  var hl = document.querySelector("[data-highlights-play]");
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-year-start]"));
  if (!sv || !lv) return;
  var segs = (box.getAttribute("data-year-segments") || "").split(",").map(function (p) {
    var kv = p.split(":"); return { t: parseFloat(kv[0]) || 0, year: (kv[1] || "").trim() };
  });
  function tabFor(year) {
    for (var i = 0; i < tabs.length; i++) if (tabs[i].textContent.trim() === year) return tabs[i];
    return null;
  }
  var pending = null;                    // where the long reel should start once it can
  function current() { return box.getAttribute("data-current"); }
  function mark() {
    var cur = null;
    if (current() === "long") {
      var now = pending != null ? pending : lv.currentTime, year = null;
      segs.forEach(function (sg) { if (now >= sg.t - 0.25) year = sg.year; });
      cur = year && tabFor(year);
    } else if (hl && (!sv.paused || sv.currentTime > 0)) cur = hl;
    if (hl) hl.setAttribute("aria-pressed", String(hl === cur));
    tabs.forEach(function (tab) { tab.setAttribute("aria-pressed", String(tab === cur)); });
  }

  // load ahead: the index when About is near, the picture as soon as someone reaches for a tab
  function warm(level) {
    if (level === "auto" ? lv.preload === "auto" : lv.preload !== "none") return;
    lv.preload = level;
    if (lv.readyState === 0 && lv.networkState !== 2) lv.load();
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en, obs) {
      if (en[0].isIntersecting) { warm("metadata"); obs.disconnect(); }
    }, { rootMargin: "400px 0px" }).observe(box);
  } else warm("metadata");
  var row = tabs.length && tabs[0].closest("ul");
  if (row) ["pointerenter", "focusin", "touchstart"].forEach(function (ev) {
    row.addEventListener(ev, function () { warm("auto"); }, { passive: true });
  });
  lv.addEventListener("loadedmetadata", function () {
    if (pending == null) return;
    lv.currentTime = pending;
    pending = null;
    mark();
  });

  function show(which) {
    box.setAttribute("data-current", which);
    sv.hidden = which !== "short";
    lv.hidden = which !== "long";
    (which === "short" ? lv : sv).pause();
  }
  function play(which, t) {
    var v = which === "short" ? sv : lv;
    show(which);
    if (which === "long" && lv.readyState < 1) { pending = t; warm("auto"); }
    else { if (which === "long") pending = null; v.currentTime = t; }
    v.muted = false;
    v.play().catch(function () {});
    mark();
  }
  if (hl) hl.addEventListener("click", function () { play("short", 0); });
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () { play("long", parseFloat(tab.getAttribute("data-year-start")) || 0); });
  });
  [sv, lv].forEach(function (v) {
    ["timeupdate", "seeking", "seeked", "play", "pause"].forEach(function (ev) { v.addEventListener(ev, mark); });
  });
  // the long reel pauses when scrolled away, like the short one
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { if (!en[0].isIntersecting && !lv.paused) lv.pause(); }, { threshold: 0.2 }).observe(box);
  }
  mark();
})();

// Demos video tabs: one industry video divided into sections. A tab jumps to its section
// (data-industry-start, seconds) and plays with sound; the tab for the section on screen
// stays highlighted (data-industry-segments). Clicks before the video's index has loaded
// are kept and applied once it can seek, the latest click winning.
(function () {
  "use strict";
  var box = document.querySelector("[data-industry-player]");
  if (!box) return;
  var v = box.querySelector("video");
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-industry-start]"));
  if (!v || !tabs.length) return;
  var segs = (box.getAttribute("data-industry-segments") || "").split(",").map(function (p) {
    var i = p.indexOf(":"); return { t: parseFloat(p.slice(0, i)) || 0, name: p.slice(i + 1).trim() };
  });
  var pending = null;
  function mark() {
    var cur = null;
    if (pending != null || !v.paused || v.currentTime > 0) {
      var now = pending != null ? pending : v.currentTime, name = null;
      segs.forEach(function (sg) { if (now >= sg.t - 0.25) name = sg.name; });
      tabs.forEach(function (tab) { if (tab.textContent.trim() === name) cur = tab; });
    }
    tabs.forEach(function (tab) { tab.setAttribute("aria-pressed", String(tab === cur)); });
  }
  function warm() {
    if (v.preload === "auto") return;
    v.preload = "auto";
    if (v.readyState === 0 && v.networkState !== 2) v.load();
  }
  var row = tabs[0].closest("ul");
  if (row) ["pointerenter", "focusin", "touchstart"].forEach(function (ev) {
    row.addEventListener(ev, warm, { passive: true });
  });
  v.addEventListener("loadedmetadata", function () {
    if (pending == null) return;
    v.currentTime = pending;
    pending = null;
    mark();
  });
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var t = parseFloat(tab.getAttribute("data-industry-start")) || 0;
      if (v.readyState < 1) { pending = t; warm(); } else { pending = null; v.currentTime = t; }
      v.muted = false;
      v.play().catch(function () {});
      mark();
    });
  });
  ["timeupdate", "seeking", "seeked", "play", "pause"].forEach(function (ev) { v.addEventListener(ev, mark); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { if (!en[0].isIntersecting && !v.paused) v.pause(); }, { threshold: 0.2 }).observe(box);
  }
  mark();
})();

// Back button in the single-section view. Opened from our own page: close this tab, which returns the visitor to the
// main page where they left it. Opened any other way (a shared link), or if the browser won't close the tab: go to
// the main page in this tab (the link's own href).
(function () {
  "use strict";
  var back = document.querySelector("[data-section-back]");
  if (!back) return;
  back.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (document.referrer.indexOf(location.origin + "/") !== 0) return;
    e.preventDefault();
    window.close();
    setTimeout(function () { location.href = back.href; }, 300);
  });
})();
