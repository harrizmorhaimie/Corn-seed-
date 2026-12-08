/* Semi-Automatic Seed Planting Machine - shared behaviour */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* Mobile menu */
  var btn = document.querySelector(".menu-btn");
  var links = document.querySelector(".nav-links");
  if (btn && links) {
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* Hero: seeds drop onto a measured furrow (5 cm steps up to 20 cm) */
  var furrow = document.getElementById("furrow");
  if (furrow) {
    var steps = [0, 5, 10, 15, 20];
    steps.forEach(function (cm, i) {
      var left = 4 + (cm / 20) * 92; // percent across the ruler
      var tick = document.createElement("div");
      tick.className = "tick major";
      tick.style.left = left + "%";
      tick.innerHTML = "<span>" + cm + " cm</span>";
      furrow.appendChild(tick);

      var seed = document.createElement("div");
      seed.className = "seed";
      seed.style.left = left + "%";
      seed.style.animationDelay = 0.5 + i * 0.35 + "s";
      furrow.appendChild(seed);
    });
  }

  /* Lightbox for slide images */
  var items = [].slice.call(document.querySelectorAll("[data-lb]"));
  if (items.length) {
    var lb = document.createElement("div");
    lb.className = "lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Image viewer");
    lb.innerHTML =
      '<img alt="">' +
      '<div class="bar"><button type="button" data-a="prev">Previous</button>' +
      '<span class="count"></span>' +
      '<button type="button" data-a="next">Next</button>' +
      '<button type="button" data-a="close">Close</button></div>';
    document.body.appendChild(lb);
    var img = lb.querySelector("img");
    var count = lb.querySelector(".count");
    var idx = 0;
    var last = null;

    function show(i) {
      idx = (i + items.length) % items.length;
      var el = items[idx];
      img.src = el.getAttribute("data-lb");
      img.alt = el.getAttribute("data-alt") || "";
      count.textContent = idx + 1 + " / " + items.length;
    }
    function open(i) {
      last = document.activeElement;
      show(i);
      lb.classList.add("open");
      lb.querySelector('[data-a="close"]').focus();
    }
    function close() {
      lb.classList.remove("open");
      if (last) last.focus();
    }
    items.forEach(function (el, i) {
      el.addEventListener("click", function () { open(i); });
      if (el.tagName !== "BUTTON") {
        el.setAttribute("tabindex", "0");
        el.addEventListener("keydown", function (e) {
          if (e.key === "Enter") open(i);
        });
      }
    });
    lb.addEventListener("click", function (e) {
      var a = e.target.getAttribute && e.target.getAttribute("data-a");
      if (a === "next") show(idx + 1);
      else if (a === "prev") show(idx - 1);
      else if (a === "close" || e.target === lb) close();
    });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(idx + 1);
      if (e.key === "ArrowLeft") show(idx - 1);
    });
  }

  /* On-page contents bar: highlight current section */
  var toc = document.querySelectorAll(".toc a");
  if (toc.length && "IntersectionObserver" in window) {
    var map = {};
    toc.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          toc.forEach(function (a) { a.classList.remove("on"); });
          var a = map[en.target.id];
          if (a) {
            a.classList.add("on");
            var tb = a.closest(".toc");
            if (tb) {
              var target = a.offsetLeft - (tb.clientWidth - a.offsetWidth) / 2;
              tb.scrollTo({ left: target, behavior: reduce ? "auto" : "smooth" });
            }
          }
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(map).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) io.observe(s);
    });
  }

  /* Scroll progress bar, compact nav, hero parallax, back-to-top (one rAF loop) */
  var bar = document.createElement("div");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  var top = document.createElement("button");
  top.type = "button";
  top.className = "to-top";
  top.setAttribute("aria-label", "Back to top");
  top.innerHTML = "&uarr;";
  top.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  document.body.appendChild(top);

  var nav = document.querySelector(".nav");
  var hero = document.querySelector(".hero");
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    if (nav) nav.classList.toggle("compact", y > 40);
    top.classList.toggle("show", y > 700);
    if (hero && !reduce && y < window.innerHeight) {
      hero.style.backgroundPositionY = "calc(40% + " + Math.round(y * 0.25) + "px)";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* Gentle one-time reveal for content blocks (skipped for reduced motion) */
  if (!reduce && "IntersectionObserver" in window) {
    var sel = ".split > *, .doc, .member, figure.shot, .bench article, .lit article, .concept, .tablewrap, .plate, .tree";
    var els = [].slice.call(document.querySelectorAll(sel));
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); seen.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("rv");
      seen.observe(el);
    });
  }
})();
