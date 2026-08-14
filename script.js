(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ============================================================
     GSAP setup
     ============================================================ */
  var hasGSAP = typeof gsap !== "undefined";
  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
  }
  document.body.classList.add("gsap-ready");

  /* ============================================================
     Scroll progress bar
     ============================================================ */
  var scrollBar = document.getElementById("scrollBar");
  function updateScrollBar() {
    var h = document.documentElement;
    var scrollTop = h.scrollTop || document.body.scrollTop;
    var height = h.scrollHeight - h.clientHeight;
    var pct = height > 0 ? (scrollTop / height) * 100 : 0;
    scrollBar.style.width = pct + "%";
  }
  document.addEventListener("scroll", updateScrollBar, { passive: true });
  updateScrollBar();

  /* ============================================================
     Nav scroll state
     ============================================================ */
  var nav = document.getElementById("siteNav");
  function updateNav() {
    if (window.scrollY > 60) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  }
  document.addEventListener("scroll", updateNav, { passive: true });
  updateNav();

  /* ============================================================
     Mobile drawer
     ============================================================ */
  var burger = document.getElementById("burgerBtn");
  var drawer = document.getElementById("mobileDrawer");
  function closeDrawer() {
    drawer.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
  }
  burger.addEventListener("click", function () {
    var open = drawer.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("no-scroll", open);
  });
  drawer.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", closeDrawer);
  });

  /* ============================================================
     Custom cursor (desktop only)
     ============================================================ */
  if (!isTouch) {
    var cursor = document.getElementById("cursor");
    var cursorLabel = document.getElementById("cursorLabel");
    var mx = 0, my = 0, cx = 0, cy = 0;

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
    });

    function raf() {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cursor.style.transform = "translate(" + cx + "px," + cy + "px)";
      requestAnimationFrame(raf);
    }
    raf();

    var hoverTargets = document.querySelectorAll("[data-cursor]");
    hoverTargets.forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        cursor.classList.add("is-active");
        cursorLabel.textContent = el.getAttribute("data-cursor");
      });
      el.addEventListener("mouseleave", function () {
        cursor.classList.remove("is-active");
        cursorLabel.textContent = "";
      });
    });
  }

  /* ============================================================
     Count-up stats
     ============================================================ */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var isDecimal = el.getAttribute("data-decimal") === "true";
    var suffix = el.getAttribute("data-suffix") || "";
    var obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 1.6,
      ease: "power2.out",
      onUpdate: function () {
        el.textContent = (isDecimal ? obj.val.toFixed(1) : Math.round(obj.val)) + suffix;
      }
    });
  }

  /* ============================================================
     Reveal-on-scroll (fade/rise) for elements marked [data-reveal]
     ============================================================ */
  if (hasGSAP) {
    var revealGroups = {};
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      var section = el.closest("section") || document.body;
      if (!revealGroups[section === document.body ? "hero" : section.className]) {
        revealGroups[section === document.body ? "hero" : section.className] = [];
      }
    });

    // Hero: simple staggered entrance on load
    gsap.set(".hero [data-reveal]", { y: 34, opacity: 0 });
    gsap.to(".hero [data-reveal]", {
      y: 0, opacity: 1, duration: 1.1, ease: "power3.out", stagger: 0.1, delay: 0.2
    });

    // Generic scroll reveals elsewhere
    document.querySelectorAll("section:not(.hero) [data-reveal]").forEach(function (el) {
      gsap.fromTo(el, { y: 30, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });
  } else {
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      el.style.opacity = 1;
    });
  }

  /* ============================================================
     Hero parallax
     ============================================================ */
  if (hasGSAP && !reduceMotion) {
    gsap.to("#heroImg", {
      yPercent: 14,
      scale: 1.08,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    gsap.to(".hero__content", {
      yPercent: -18,
      opacity: 0.4,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
  }

  /* ============================================================
     Mask reveal images (intro + satisfaction)
     ============================================================ */
  if (hasGSAP) {
    document.querySelectorAll("[data-mask]").forEach(function (el) {
      gsap.fromTo(el, { clipPath: "inset(8% 8% 8% 8%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 85%" }
      });
      var img = el.querySelector("img");
      if (img && !reduceMotion) {
        gsap.to(img, {
          scale: 1, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true }
        });
      }
    });

    var satMedia = document.querySelector("[data-mask-wide]");
    if (satMedia && !reduceMotion) {
      var satImg = satMedia.querySelector("img");
      gsap.to(satImg, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: satMedia, start: "top bottom", end: "bottom top", scrub: true }
      });
    }
  }

  /* ============================================================
     Stat count-up trigger
     ============================================================ */
  if (hasGSAP) {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: function () { animateCount(el); }
      });
    });
  }

  /* ============================================================
     DISHES — natural horizontal carousel (drag / swipe / arrows)
     No scroll-jacking: the page scrolls normally past this section,
     the reel only moves in response to direct user interaction.
     ============================================================ */
  (function initDishes() {
    var stage = document.querySelector(".dishes__stage");
    var track = document.getElementById("dishesTrack");
    var dishes = track.querySelectorAll(".dish");
    var dishNow = document.getElementById("dishNow");
    var dishTotal = document.getElementById("dishTotal");
    var barFill = document.getElementById("dishBarFill");
    var prevBtn = document.getElementById("dishPrev");
    var nextBtn = document.getElementById("dishNext");
    dishTotal.textContent = String(dishes.length).padStart(2, "0");

    var current = 0;

    function setActive(i) {
      current = i;
      dishes.forEach(function (d, idx) { d.classList.toggle("is-active", idx === i); });
      dishNow.textContent = String(i + 1).padStart(2, "0");
      barFill.style.width = (((i + 1) / dishes.length) * 100) + "%";
      prevBtn.disabled = i === 0;
      nextBtn.disabled = i === dishes.length - 1;
    }
    setActive(0);

    function scrollToIndex(i) {
      i = Math.max(0, Math.min(dishes.length - 1, i));
      var target = dishes[i];
      var offset = target.offsetLeft - stage.offsetLeft - (stage.clientWidth - target.clientWidth) / 2;
      stage.scrollTo({ left: Math.max(0, offset), behavior: reduceMotion ? "auto" : "smooth" });
    }

    prevBtn.addEventListener("click", function () { scrollToIndex(current - 1); });
    nextBtn.addEventListener("click", function () { scrollToIndex(current + 1); });

    // Track which card is most in view, purely from user-driven scroll
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
          var idx = Array.prototype.indexOf.call(dishes, entry.target);
          if (idx !== -1) setActive(idx);
        }
      });
    }, { root: stage, threshold: [0.6] });
    dishes.forEach(function (d) { io.observe(d); });

    // Click-and-drag on desktop (mouse), native swipe on touch
    var isDown = false, startX = 0, startScroll = 0, moved = false;
    stage.addEventListener("mousedown", function (e) {
      isDown = true; moved = false;
      stage.classList.add("is-dragging");
      startX = e.pageX;
      startScroll = stage.scrollLeft;
    });
    window.addEventListener("mouseup", function () {
      isDown = false;
      stage.classList.remove("is-dragging");
    });
    window.addEventListener("mousemove", function (e) {
      if (!isDown) return;
      var dx = e.pageX - startX;
      if (Math.abs(dx) > 4) moved = true;
      stage.scrollLeft = startScroll - dx;
    });
    // Prevent accidental image click after a drag
    stage.addEventListener("click", function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  })();

  /* ============================================================
     Experience — draggable horizontal scroller with subtle parallax
     ============================================================ */
  (function initExperience() {
    var scroller = document.getElementById("expScroller");
    var isDown = false, startX, scrollLeft;

    scroller.addEventListener("mousedown", function (e) {
      isDown = true;
      scroller.classList.add("is-dragging");
      startX = e.pageX - scroller.offsetLeft;
      scrollLeft = scroller.scrollLeft;
    });
    ["mouseleave", "mouseup"].forEach(function (evt) {
      scroller.addEventListener(evt, function () {
        isDown = false;
        scroller.classList.remove("is-dragging");
      });
    });
    scroller.addEventListener("mousemove", function (e) {
      if (!isDown) return;
      e.preventDefault();
      var x = e.pageX - scroller.offsetLeft;
      var walk = (x - startX) * 1.4;
      scroller.scrollLeft = scrollLeft - walk;
    });

    if (hasGSAP && !reduceMotion) {
      gsap.utils.toArray(".exp-frame img").forEach(function (img) {
        gsap.fromTo(img, { scale: 1.18 }, {
          scale: 1, ease: "none",
          scrollTrigger: { trigger: img, containerAnimation: undefined, start: "top 100%", end: "top 20%", scrub: true }
        });
      });
    }
  })();

  /* ============================================================
     Reviews carousel
     ============================================================ */
  (function initReviews() {
    var track = document.getElementById("reviewsTrack");
    var cards = track.querySelectorAll(".review-card");
    var prev = document.getElementById("revPrev");
    var next = document.getElementById("revNext");
    var index = 0;

    function cardStep() {
      var card = cards[0];
      var style = getComputedStyle(track);
      var gap = parseFloat(style.gap || 22);
      return card.getBoundingClientRect().width + gap;
    }

    function update() {
      var max = cards.length - Math.max(1, Math.floor(track.parentElement.clientWidth / cardStep()));
      index = Math.max(0, Math.min(index, Math.max(0, max)));
      track.style.transform = "translateX(-" + (index * cardStep()) + "px)";
    }

    next.addEventListener("click", function () {
      index = Math.min(cards.length - 1, index + 1);
      update();
    });
    prev.addEventListener("click", function () {
      index = Math.max(0, index - 1);
      update();
    });
    window.addEventListener("resize", update);
    update();
  })();

  /* ============================================================
     Gallery lightbox
     ============================================================ */
  (function initLightbox() {
    var lightbox = document.getElementById("lightbox");
    var lightboxImg = document.getElementById("lightboxImg");
    var closeBtn = document.getElementById("lightboxClose");
    var items = document.querySelectorAll(".g-item");

    function open(src, alt) {
      lightboxImg.src = src;
      lightboxImg.alt = alt || "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
    }
    function close() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");
    }

    items.forEach(function (item) {
      item.addEventListener("click", function () {
        var img = item.querySelector("img");
        open(item.getAttribute("data-full"), img ? img.alt : "");
      });
    });
    closeBtn.addEventListener("click", close);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  })();

  /* ============================================================
     Refresh ScrollTrigger after full load (images etc.)
     ============================================================ */
  window.addEventListener("load", function () {
    if (hasGSAP) ScrollTrigger.refresh();
  });
})();
