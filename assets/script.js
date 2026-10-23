/* wmaker-next.github.io - tiny helpers, no dependencies */
(function () {
  "use strict";

  /* footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* copy buttons on window terminals marked data-copy-scope */
  document.querySelectorAll("[data-copy-scope]").forEach(function (win) {
    var tbar = win.querySelector(".tbar");
    var body = win.querySelector(".tbody pre, pre");
    if (!tbar || !body) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copybtn";
    btn.title = "Copy to clipboard";
    btn.setAttribute("aria-label", "Copy code to clipboard");
    btn.textContent = "⧉";
    tbar.appendChild(btn);

    btn.addEventListener("click", function () {
      var text = body.innerText.replace(/^[$#] /gm, "");
      var done = function () {
        btn.textContent = "✓";
        btn.classList.add("ok");
        setTimeout(function () {
          btn.textContent = "⧉";
          btn.classList.remove("ok");
        }, 1200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          done();
        } catch (e) { /* no-op */ }
        document.body.removeChild(ta);
      }
    });
  });

  /* titlebar close button: a wmaker window never really closes */
  document.querySelectorAll(".closebtn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var win = btn.closest(".wmwin");
      if (!win) return;
      win.classList.remove("shake");
      /* force reflow so the animation can restart */
      void win.offsetWidth;
      win.classList.add("shake");
    });
  });

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  /* fade cards and stats in as they scroll into view */
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      revealObs.unobserve(e.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".cards .card, .stats .cell").forEach(function (el, i) {
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight) return; /* already on screen */
    el.classList.add("reveal");
    el.style.transitionDelay = (i % 3) * 60 + "ms";
    revealObs.observe(el);
  });

  /* count the stats up once, when they first appear */
  var countObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      countObs.unobserve(e.target);
      countUp(e.target);
    });
  }, { threshold: 0.6 });

  function countUp(el) {
    var m = /^(\d+)(.*)$/.exec(el.textContent.trim());
    if (!m || +m[1] === 0) return;
    var target = +m[1], suffix = m[2], start = null, dur = 900;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  document.querySelectorAll(".stats .num").forEach(function (el) {
    countObs.observe(el);
  });
})();
