// Journey page: a card opens the pop-up. Year cards open the photo carousel (data-image);
// demo cards play their own WebM video (data-video).
// Browsers that can't play WebM (older iPhones / Macs) play the same part of the long reel instead
// (data-reel, data-start to data-end, seconds), and stop at its end.
(function () {
  "use strict";
  var dialog = document.getElementById("journey-dialog");
  if (!dialog || typeof dialog.showModal !== "function") return;
  var title = document.getElementById("journey-dialog-title");
  var photo = dialog.querySelector(".journey-dialog__image");
  var carousel = dialog.querySelector(".journey-carousel");
  var strip = dialog.querySelector(".journey-carousel__strip");
  var photoCards = [], squares = [], current = 0;      // the photos of the event that is open
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fullName(card) { return card.getAttribute("data-name") || card.querySelector(".journey-card__title").textContent; }
  function detail(card) {                                       // " – description", or nothing if the card has none
    var t = card.querySelector(".journey-card__text").textContent;
    return t ? " – " + t : "";
  }
  function label(card) {
    return fullName(card) + detail(card);
  }
  function setTitle(card) {                                     // event name in bold, the rest regular
    var name = document.createElement("strong");
    name.textContent = fullName(card);
    title.textContent = "";
    title.appendChild(name);
    title.appendChild(document.createTextNode(detail(card)));
  }
  function showPhoto(i, jump) {
    current = (i + photoCards.length) % photoCards.length;      // after the last photo comes the first
    var card = photoCards[current];
    setTitle(card);
    photo.style.backgroundImage = 'url("' + card.querySelector("img").src + '")';   // the small photo until the large one is in
    photo.onload = function () { photo.style.backgroundImage = "none"; };   // a wider photo must not show the small one above and below it
    photo.removeAttribute("src");
    photo.src = card.getAttribute("data-image");
    photo.alt = title.textContent;
    squares.forEach(function (s, n) {
      if (n === current) s.setAttribute("aria-current", "true"); else s.removeAttribute("aria-current");
    });
    var sq = squares[current];                                  // keep its square in the middle of the strip
    strip.scrollTo({ left: sq.offsetLeft - (strip.clientWidth - sq.offsetWidth) / 2, behavior: jump || calm ? "auto" : "smooth" });
    if (photoCards.length > 1) new Image().src = photoCards[(current + 1) % photoCards.length].getAttribute("data-image");   // have the next one ready
  }
  // The squares are all photos of the year. Those of the open event (same title) can be clicked and are what the
  // arrows move through; the year's other events are greyed out and disabled.
  function openEvent(card) {
    var name = fullName(card);
    var year = Array.prototype.slice.call(card.closest(".journey-year").querySelectorAll(".journey-card[data-image]"));
    // photoCards = year.filter(function (c) { return fullName(c) === name; }); // this will select with the photo particular year vise 1111 old 
    photoCards = year;
    squares = [];
    strip.textContent = "";
    carousel.classList.toggle("is-single", photoCards.length < 2);   // one photo in the event: no arrows
    strip.hidden = year.length < 2;
    year.forEach(function (c) {
      var b = document.createElement("button"), im = document.createElement("img"), n = photoCards.indexOf(c);
      b.type = "button";
      b.className = "journey-carousel__square";
      b.setAttribute("aria-label", label(c));
      im.loading = "lazy";
      im.alt = "";
      im.src = c.querySelector("img").src;
      b.appendChild(im);
      strip.appendChild(b);
      // 1111
      // if (n < 0) { b.disabled = true; return; }
      // b.addEventListener("click", function () { showPhoto(n); });
      // squares.push(b);

      // this is also wi will make chanegs 
      b.disabled = false;
      b.addEventListener("click", function () {
        showPhoto(n);
      });
      squares.push(b);
    });
  }
  if (carousel) {
    carousel.querySelector(".journey-carousel__arrow--prev").addEventListener("click", function () { showPhoto(current - 1); });
    carousel.querySelector(".journey-carousel__arrow--next").addEventListener("click", function () { showPhoto(current + 1); });
    dialog.addEventListener("keydown", function (e) {
      if (carousel.hidden || photoCards.length < 2 || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      e.preventDefault();
      showPhoto(current + (e.key === "ArrowRight" ? 1 : -1));
    });
    var stage = carousel.querySelector(".journey-carousel__stage"), x0 = null, y0 = 0;    // swipe on phones
    stage.addEventListener("touchstart", function (e) {
      x0 = e.touches.length === 1 ? e.touches[0].clientX : null;
      y0 = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (x0 === null || photoCards.length < 2) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) showPhoto(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
  var videos = Array.prototype.slice.call(dialog.querySelectorAll("video"));
  var webm = !!document.createElement("video").canPlayType('video/webm; codecs="vp9, opus"');
  var v = null, clip = false, start = 0, end = 0, wantSeek = false;

  function toStart() {
    if (v.readyState < 1) { wantSeek = true; return; }   // not loaded yet: jump as soon as it can
    wantSeek = false;
    v.currentTime = start;
  }
  function pastEnd(el) { return !clip && el.currentTime >= end && el.currentTime < end + 1; }
  videos.forEach(function (el) {
    el.addEventListener("loadedmetadata", function () { if (el === v && wantSeek) toStart(); });
    el.addEventListener("timeupdate", function () {
      // reel: stop at the end of the part; if the viewer has jumped past it with the slider, let them watch on
      if (el === v && !el.paused && !el.seeking && pastEnd(el)) el.pause();
    });
    el.addEventListener("play", function () {            // reel: play again after it stopped: from the start of the part
      if (el === v && !wantSeek && pastEnd(el)) toStart();
    });
  });
  document.querySelectorAll(".journey-card").forEach(function (card) {
    card.addEventListener("click", function () {
      setTitle(card);
      var image = card.getAttribute("data-image");
      carousel.hidden = !image;
      if (image) {
        videos.forEach(function (el) { el.hidden = true; });
        v = null;
        openEvent(card);
        dialog.showModal();
        showPhoto(photoCards.indexOf(card), true);
        return;
      }
      var file = card.getAttribute("data-video"), reel = card.getAttribute("data-reel");
      clip = !!file && (webm || !reel);
      videos.forEach(function (el) {
        var on = el.getAttribute("data-player") === (clip ? "clip" : reel);
        el.hidden = !on;
        if (on) v = el;
      });
      v.setAttribute("aria-label", title.textContent);
      v.poster = card.querySelector("img").src;
      wantSeek = false;
      if (clip) v.src = file;
      else {
        start = parseFloat(card.getAttribute("data-start"));
        end = parseFloat(card.getAttribute("data-end"));
      }
      dialog.showModal();
      if (!clip) toStart();
      v.play().catch(function () { /* autoplay may be blocked; the controls are visible */ });
    });
  });
  dialog.querySelector(".journey-dialog__close").addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", function () { if (v) v.pause(); });

  // Card titles stay on one line where they can: "Microsoft ..." becomes "MS ..." on the cards where it would run
  // onto a second line at this screen size. The pop-up always shows the full name (data-name).
  var names = Array.prototype.map.call(document.querySelectorAll(".journey-view--years .journey-card"), function (card) {
    var el = card.querySelector(".journey-card__title");
    card.setAttribute("data-name", el.textContent);
    return { el: el, full: el.textContent };
  });
  function fitNames() {
    names.forEach(function (n) { n.el.textContent = n.full; });
    names.map(function (n) { return n.el.offsetHeight > 1.5 * parseFloat(getComputedStyle(n.el).lineHeight); })
      .forEach(function (wraps, i) { if (wraps) names[i].el.textContent = names[i].full.replace(/^Microsoft /, "MS "); });
  }
  var width = window.innerWidth;
  fitNames();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNames);
  window.addEventListener("resize", function () {
    if (window.innerWidth !== width) { width = window.innerWidth; fitNames(); }
  });
})();
