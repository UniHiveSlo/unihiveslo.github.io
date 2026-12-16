/* UniHive — main.js
   Small vanilla JavaScript only (brief section 9): scroll-reveal and
   photo carousels. (No header menu anymore — navigation is in the footer.) */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------- footer year */
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }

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
    var dotsWrap = carousel.querySelector(".carousel-dots");
    if (!track || !slides.length) { return; }

    var index = 0;
    var timer = null;
    var AUTOPLAY_MS = 6000;

    /* Build the dot buttons (there is one button per slide). */
    var dots = slides.map(function (slide, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", "Prikaži fotografijo " + (i + 1) + " od " + slides.length);
      dot.addEventListener("click", function () { goTo(i); restartAutoplay(); });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function goTo(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      slides.forEach(function (slide, i) {
        if (i === index) { slide.removeAttribute("aria-hidden"); }
        else { slide.setAttribute("aria-hidden", "true"); }
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === index);
        if (i === index) { dot.setAttribute("aria-current", "true"); }
        else { dot.removeAttribute("aria-current"); }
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
})();
