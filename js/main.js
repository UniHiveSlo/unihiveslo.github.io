/* UniHive — main.js
   Small vanilla JavaScript only (brief section 9): scroll-reveal,
   photo carousels, and the full-screen burger menu. */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------- footer year */
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }

  /* ------------------------------------------------- sticky logo size */
  /* Full size at the very top; 30% smaller anywhere else on the page. */
  function updateLogoSize() {
    document.body.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", updateLogoSize, { passive: true });
  updateLogoSize();

  /* ------------------------------------------------------- full-screen menu */
  var menuToggle = document.querySelector(".menu-toggle");
  var siteMenu = document.getElementById("site-menu");
  if (menuToggle && siteMenu) {
    function setMenuOpen(open) {
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      menuToggle.setAttribute("aria-label", open ? "Zapri meni" : "Odpri meni");
      siteMenu.classList.toggle("is-open", open); /* CSS fades it in/out */
      document.body.classList.toggle("menu-open", open);
    }

    menuToggle.addEventListener("click", function () {
      var open = menuToggle.getAttribute("aria-expanded") !== "true";
      setMenuOpen(open);
      if (open) {
        var firstLink = siteMenu.querySelector("a");
        if (firstLink) { firstLink.focus(); }
      } else {
        menuToggle.focus();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    siteMenu.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (!link) { return; }
      /* Closing the menu in the same moment as the click can stop the
         browser from opening another page. Same-page links can close now. */
      var href = link.getAttribute("href") || "";
      if (href.charAt(0) === "#") { setMenuOpen(false); }
    });
  }

  /* --------------------------------------------------- overlay scrollbar */
  /* Custom scrollbar floating over the right edge of the page: it reserves
     no width (content width never changes), has no track/background, and
     is visible only while scrolling. Dragging it (mouse or touch) or using
     the arrow/page keys while it is focused scrolls the page. */
  document.documentElement.classList.add("custom-scroll");
  var scrollOverlay = document.createElement("div");
  scrollOverlay.className = "scrollbar-overlay";
  var scrollThumb = document.createElement("div");
  scrollThumb.className = "scrollbar-thumb";
  scrollThumb.tabIndex = 0;
  scrollThumb.setAttribute("role", "scrollbar");
  scrollThumb.setAttribute("aria-label", "Drsnik za pomikanje po strani");
  scrollThumb.setAttribute("aria-orientation", "vertical");
  scrollThumb.setAttribute("aria-valuemin", "0");
  scrollThumb.setAttribute("aria-valuemax", "100");
  scrollThumb.setAttribute("aria-valuenow", "0");
  /* Inner skewed shape = the visible parallelogram thumb (see CSS). */
  var scrollThumbShape = document.createElement("div");
  scrollThumbShape.className = "scrollbar-thumb-shape";
  scrollThumb.appendChild(scrollThumbShape);
  scrollOverlay.appendChild(scrollThumb);
  document.body.appendChild(scrollOverlay);

  var fadeTimer = null;
  var draggingThumb = false;
  var dragStartY = 0;
  var dragStartScroll = 0;

  function scrollMetrics() {
    var scrollHeight = document.documentElement.scrollHeight;
    var clientHeight = window.innerHeight;
    return { scrollHeight: scrollHeight, clientHeight: clientHeight, max: scrollHeight - clientHeight };
  }

  function updateScrollbar() {
    var m = scrollMetrics();
    if (m.max <= 0 || m.scrollHeight <= 0) { return; }
    var thumbHeight = Math.max(48, m.clientHeight * (m.clientHeight / m.scrollHeight));
    scrollThumb.style.height = thumbHeight + "px";
    var ratio = (window.scrollY || 0) / m.max;
    if (ratio < 0) { ratio = 0; } else if (ratio > 1) { ratio = 1; }
    scrollThumb.style.transform = "translateY(" + (ratio * (m.clientHeight - thumbHeight)) + "px)";
    scrollThumb.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
  }

  function showScrollbar() {
    scrollOverlay.classList.add("is-scrolling");
    if (fadeTimer !== null) { window.clearTimeout(fadeTimer); }
    fadeTimer = window.setTimeout(function () {
      if (!draggingThumb) { scrollOverlay.classList.remove("is-scrolling"); }
    }, 900);
  }

  window.addEventListener("scroll", function () { updateScrollbar(); showScrollbar(); }, { passive: true });
  window.addEventListener("resize", updateScrollbar);
  window.addEventListener("load", updateScrollbar);
  updateScrollbar();

  scrollThumb.addEventListener("pointerdown", function (event) {
    draggingThumb = true;
    dragStartY = event.clientY;
    dragStartScroll = window.scrollY;
    try { if (scrollThumb.setPointerCapture) { scrollThumb.setPointerCapture(event.pointerId); } } catch (err) { /* synthetic pointer: ignore */ }
    showScrollbar();
    event.preventDefault();
  });
  scrollThumb.addEventListener("pointermove", function (event) {
    if (!draggingThumb) { return; }
    var m = scrollMetrics();
    var track = m.clientHeight - scrollThumb.offsetHeight;
    if (track <= 0 || m.max <= 0) { return; }
    var target = dragStartScroll + ((event.clientY - dragStartY) / track) * m.max;
    window.scrollTo({ top: target, behavior: "instant" });
  });
  function endThumbDrag() {
    if (!draggingThumb) { return; }
    draggingThumb = false;
    showScrollbar(); /* restart the fade-out timer */
  }
  scrollThumb.addEventListener("pointerup", endThumbDrag);
  scrollThumb.addEventListener("pointercancel", endThumbDrag);

  scrollThumb.addEventListener("keydown", function (event) {
    var step = window.innerHeight * 0.12;
    var page = window.innerHeight * 0.9;
    var handled = true;
    switch (event.key) {
      case "ArrowDown": window.scrollTo({ top: window.scrollY + step, behavior: "instant" }); break;
      case "ArrowUp": window.scrollTo({ top: window.scrollY - step, behavior: "instant" }); break;
      case "PageDown": case " ": window.scrollTo({ top: window.scrollY + page, behavior: "instant" }); break;
      case "PageUp": window.scrollTo({ top: window.scrollY - page, behavior: "instant" }); break;
      case "Home": window.scrollTo({ top: 0, behavior: "instant" }); break;
      case "End": window.scrollTo({ top: scrollMetrics().max, behavior: "instant" }); break;
      default: handled = false;
    }
    if (handled) { event.preventDefault(); showScrollbar(); }
  });

  /* ---------------------------------------------------------- scroll reveal */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length && !reducedMotion.matches) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { revealer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* -------------------------------------------------------------- carousels */
  document.querySelectorAll("[data-carousel]").forEach(function (carousel) {
    var track = carousel.querySelector(".carousel-track");
    var slides = Array.prototype.slice.call(carousel.querySelectorAll(".carousel-slide"));
    var prevBtn = carousel.querySelector(".carousel-btn--prev");
    var nextBtn = carousel.querySelector(".carousel-btn--next");
    if (!track || !slides.length) { return; }

    var index = 0;
    var timer = null;
    var AUTOPLAY_MS = 6000;

    /* No dot indicators or slide counter (per revision): only the arrows. */
    function goTo(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      slides.forEach(function (slide, i) {
        if (i === index) { slide.removeAttribute("aria-hidden"); }
        else { slide.setAttribute("aria-hidden", "true"); }
      });
    }

    function step(dir) { goTo(index + dir); }

    if (prevBtn) { prevBtn.addEventListener("click", function () { step(-1); restartAutoplay(); }); }
    if (nextBtn) { nextBtn.addEventListener("click", function () { step(1); restartAutoplay(); }); }

    /* Keyboard: arrow keys while the carousel (or a control inside it) has focus. */
    carousel.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") { step(1); restartAutoplay(); }
      else if (event.key === "ArrowLeft") { step(-1); restartAutoplay(); }
    });

    /* Touch / mouse swipe. */
    var startX = null;
    carousel.addEventListener("pointerdown", function (event) { startX = event.clientX; });
    carousel.addEventListener("pointerup", function (event) {
      if (startX === null) { return; }
      var dx = event.clientX - startX;
      startX = null;
      if (Math.abs(dx) < 40) { return; }
      step(dx < 0 ? 1 : -1);
      restartAutoplay();
    });

    /* Autoplay: slow, paused on hover/focus/hidden tab, off for reduced motion. */
    function startAutoplay() {
      if (reducedMotion.matches || timer !== null) { return; }
      timer = window.setInterval(function () { step(1); }, AUTOPLAY_MS);
    }
    function stopAutoplay() {
      if (timer !== null) { window.clearInterval(timer); timer = null; }
    }
    function restartAutoplay() { stopAutoplay(); startAutoplay(); }

    carousel.addEventListener("mouseenter", stopAutoplay);
    carousel.addEventListener("mouseleave", startAutoplay);
    carousel.addEventListener("focusin", stopAutoplay);
    carousel.addEventListener("focusout", startAutoplay);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { stopAutoplay(); } else { startAutoplay(); }
    });

    goTo(0);
    startAutoplay();
  });

  /* ------------------------------------- fure calendar (today -> Saturday) */
  var calendarEl = document.querySelector("[data-fure-calendar]");
  if (calendarEl) {
    var dayNames = ["ned", "pon", "tor", "sre", "čet", "pet", "sob"];
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var daysUntilSaturday = (6 - today.getDay() + 7) % 7;
    var date = new Date(today.getTime() + daysUntilSaturday * 86400000);
    var rings = "";
    for (var r = 0; r < 6; r++) { rings += "<i></i>"; }
    calendarEl.innerHTML = '<li class="fure-calendar-day is-saturday">'
      + '<span class="fure-calendar-rings" aria-hidden="true">' + rings + "</span>"
      + '<span class="fure-calendar-dow">' + dayNames[date.getDay()] + "</span>"
      + '<span class="fure-calendar-date">' + date.getDate() + ". " + (date.getMonth() + 1) + ".</span>"
      + '<span class="fure-calendar-meta">10:30–14:30<br>Doživljajski most Muste</span>'
      + "</li>";
  }

  /* ------------------------------------- fure map (OpenStreetMap, dark) */
  var mapEl = document.querySelector("[data-fure-map]");
  if (mapEl && window.L) {
    var rideLocation = [46.0531875, 14.5490625]; /* 3G3X+7J Ljubljana */
    var rideMap = L.map(mapEl, { scrollWheelZoom: true }).setView(rideLocation, 15);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
      attribution: '&copy; <a href="https://www.esri.com">Esri</a>, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(rideMap);
    var rideMarker = L.marker(rideLocation, {
      icon: L.divIcon({
        className: "fure-map-pin-wrap",
        html: '<span class="fure-map-pin2"></span>',
        iconSize: [22, 22],
        iconAnchor: [11, 21]
      })
    }).bindTooltip("Doživljajski most Muste", {
      permanent: true,
      direction: "right",
      offset: [14, 0],
      className: "fure-map-label"
    }).addTo(rideMap);

    /* Tapping/clicking the location pin opens Google Maps directions. */
    rideMarker.on("click", function () {
      window.open("https://www.google.com/maps/dir/?api=1&destination=" + rideLocation[0] + "," + rideLocation[1], "_blank");
    });

    /* Hovering the pin fades its label into "Navodila za pot". */
    var labelTimer = null;
    function swapLabel(text) {
      var tip = rideMarker.getTooltip();
      if (!tip) { return; }
      var el = tip.getElement();
      if (el) { el.style.opacity = "0"; }
      clearTimeout(labelTimer);
      labelTimer = setTimeout(function () {
        rideMarker.setTooltipContent(text);
        var tip2 = rideMarker.getTooltip();
        var el2 = tip2 ? tip2.getElement() : null;
        if (el2) { el2.style.opacity = "1"; }
      }, 180);
    }
    rideMarker.on("mouseover", function () { swapLabel("Navodila za pot"); });
    rideMarker.on("mouseout", function () { swapLabel("Doživljajski most Muste"); });

    /* The map bleeds off the right edge, so its centre (the location)
       can be off-screen. Shift the view so the pin sits about a third
       into the visible part of the map, without needing to scroll. */
    function placeRideLocation() {
      var rect = mapEl.getBoundingClientRect();
      var pinIcon = mapEl.querySelector(".fure-map-pin2");
      if (!pinIcon) { return; }
      var pinRect = pinIcon.getBoundingClientRect();
      var visibleRight = Math.min(window.innerWidth, rect.right);
      var targetX = rect.left + (visibleRight - rect.left) * 0.32;
      rideMap.panBy([(pinRect.left + pinRect.width / 2) - targetX, 0], { animate: false });
    }
    placeRideLocation();
    window.addEventListener("resize", placeRideLocation);
  }
})();
