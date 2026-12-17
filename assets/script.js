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

  /* hero shot: rotate the desktop screenshots, never twice in a row */
  var heroPic = document.getElementById("heroPic");
  if (heroPic) {
    var shots = [
      {
        base: "assets/wmaker", png: "assets/wmaker.png",
        title: "Window Maker: first run",
        caption: "a fresh wmaker-next session on a 1920×1080 display",
        alt: "Window Maker: next desktop with the application dock on the left, an xterm window showing the version banner, and the Info Panel on the right"
      },
      {
        base: "assets/rice-ember", png: "assets/rice-ember.png",
        title: "tiled · btop · vim · fetch",
        caption: "per-workspace tiling in three panes, EmberDark theme",
        alt: "Window Maker: next desktop with per-workspace tiling: the btop system monitor on the left, vim editing src/layout.c top right, and a fetch window bottom right, in the warm EmberDark theme"
      },
      {
        base: "assets/rice-aurora", png: "assets/rice-aurora.png",
        title: "wmcompd · opacity and shadows",
        caption: "the optional wmcompd compositor: a translucent editor over a dimmed workspace",
        alt: "Window Maker: next desktop with the optional wmcompd compositor running: a translucent vim window over src/compositor.c in front, with fetch and btop windows dimmed behind it, in the cool AuroraDark theme"
      },
      {
        base: "assets/rice-wprefs", png: "assets/rice-wprefs.png",
        title: "Other Configurations",
        caption: "WPrefs → Other Configurations: the compositor switch, in custom WINGs colors",
        alt: "Window Maker Preferences panel in custom tan WINGs colors showing Other Configurations with the Rendering group: Images, Font edges and the Compositor toggle, next to a light terminal window editing the WCompositor defaults"
      },
      {
        base: "assets/rice-city-day", png: "assets/rice-city-day.png",
        title: "city day · buttons left",
        caption: "a pixel-art city street, UI palette derived from the wallpaper, buttons on the left",
        alt: "Window Maker: next desktop over a pixel-art city street wallpaper with yellow taxis and skyscrapers by day, the light UI palette derived from the wallpaper image with wmsetbg --dynamic-color, and the miniaturize and close buttons clustered on the left side of every titlebar"
      },
      {
        base: "assets/rice-anime-sunset", png: "assets/rice-anime-sunset.png",
        title: "anime sunset · inner frame",
        caption: "inner frame border around the client, dock along the bottom edge",
        alt: "Window Maker: next desktop over an anime sunset wallpaper: the focused editor window shows a red inner frame border inside its yellow frame border, and the application dock sits in a row along the bottom edge, in the InkSunset theme"
      },
      {
        base: "assets/rice-miami", png: "assets/rice-miami.png",
        title: "miami vice · dock top",
        caption: "neon vice grid sunset, dock along the top edge",
        alt: "Window Maker: next desktop over a Miami Vice style synthwave sunset with striped sun, neon grid and palm silhouettes, the application dock in a row along the top edge, in the ViceNeon theme"
      },
      {
        base: "assets/rice-matrix", png: "assets/rice-matrix.png",
        title: "matrix · flat titlebars",
        caption: "code-rain desktop, flat titlebars with custom buttons on the right",
        alt: "Window Maker: next desktop over a Matrix-style green code rain wallpaper, flat black titlebars with miniaturize, maximize and close buttons clustered on the right, terminal windows in MatrixCode green, in the MatrixCode theme"
      },
      {
        base: "assets/rice-pixel", png: "assets/rice-pixel.png",
        title: "16-bit quest · pixel art",
        caption: "a misty 16-bit pixel jungle swamp, alligator included",
        alt: "Window Maker: next desktop over a 16-bit pixel art jungle swamp wallpaper with mossy cypress trees, hanging moss and an alligator in misty water, in the indigo and hot-pink PixelQuest theme"
      },
      {
        base: "assets/rice-graphite", png: "assets/rice-graphite.png",
        title: "graphite · monochrome",
        caption: "a monochrome graphite desktop, gray icons throughout",
        alt: "Window Maker: next desktop in strict monochrome: silver-gray frames, black terminals with white text and grayscale dock icons over a dark wavy grayscale wallpaper, in the Graphite theme"
      },
      {
        base: "assets/rice-rosepine", png: "assets/rice-rosepine.png",
        title: "rosé pine · wmclipd popup",
        caption: "muted rose and pine shades, clipboard history popup over the editor",
        alt: "Window Maker: next desktop in the muted Rosé Pine theme: a vim window editing osdparse.c over a rose and pine gradient wallpaper, the wmclipd clipboard history popup listing five captured entries over the editor, a fetch window bottom right, and the wmctrld volume OSD frame with speaker icon and level bar anchored at the bottom center edge"
      },
      {
        base: "assets/rice-catppuccin", png: "assets/rice-catppuccin.png",
        title: "catppuccin · find",
        caption: "the Find run dialog popup lists matching applications, in Catppuccin Mocha",
        alt: "Window Maker: next desktop in the Catppuccin Mocha theme: a vim window editing dialog_run.c, the Find run dialog open with its completion popup listing matching applications with icons, and a fetch window at right"
      }
    ];
    var appliedPick = -1;
    function showRandomShot() {
      var pick = Math.floor(Math.random() * shots.length);
      try {
        var last = +window.sessionStorage.getItem("heroShot");
        if (shots.length > 1 && (last === pick || pick === appliedPick)) pick = (pick + 1) % shots.length;
        window.sessionStorage.setItem("heroShot", String(pick));
      } catch (e) { /* sessionStorage unavailable */ }
      if (pick === appliedPick && shots.length > 1) pick = (pick + 1) % shots.length;
      appliedPick = pick;
      var shot = shots[pick];
      var sizes = "(max-width: 960px) 100vw, 470px";
      var srcset = function (ext) {
        return shot.base + "-480." + ext + " 480w, " + shot.base + "-960." + ext + " 960w, " + shot.base + "-1920." + ext + " 1920w";
      };
      heroPic.innerHTML =
        '<source type="image/avif" sizes="' + sizes + '" srcset="' + srcset("avif") + '">' +
        '<source type="image/webp" sizes="' + sizes + '" srcset="' + srcset("webp") + '">' +
        '<img src="' + shot.png + '" width="1920" height="1080" loading="eager" decoding="async" alt="' + shot.alt + '">';
      var heroCaption = document.getElementById("heroCaption");
      if (heroCaption) heroCaption.textContent = "fig. 1: " + shot.caption;
      var heroTitle = document.getElementById("heroTitle");
      if (heroTitle) heroTitle.textContent = shot.title;
    }
    showRandomShot();
    /* Firefox restores pages (back/forward, session restore) from the
       back-forward cache without re-running this script, which froze
       the rice; re-pick when a persisted pageshow restores the page. */
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) showRandomShot();
    });
  }

  /* gallery lightbox: thumbnails open a centered full-size view */
  var gallery = document.querySelector(".gallery");
  var lightbox = document.getElementById("lightbox");
  if (gallery && lightbox) {
    var galItems = Array.prototype.slice.call(gallery.querySelectorAll(".gal-card"));
    var lbPic = document.getElementById("lbPic");
    var lbTitle = document.getElementById("lbTitle");
    var lbCaption = document.getElementById("lbCaption");
    var lbIndex = document.getElementById("lbIndex");
    var lbClose = lightbox.querySelector(".lb-close");
    var lbPrev = lightbox.querySelector(".lb-nav.prev");
    var lbNext = lightbox.querySelector(".lb-nav.next");
    var current = -1;
    var lastFocus = null;

    function showImage(i) {
      current = (i + galItems.length) % galItems.length;
      var item = galItems[current];
      var base = item.getAttribute("data-base");
      var sizes = "(max-width: 960px) 100vw, 1200px";
      lbPic.innerHTML =
        '<source type="image/avif" sizes="' + sizes + '" srcset="' + base + '-960.avif 960w, ' + base + '-1920.avif 1920w">' +
        '<source type="image/webp" sizes="' + sizes + '" srcset="' + base + '-960.webp 960w, ' + base + '-1920.webp 1920w">' +
        '<img src="' + base + '.png" width="1920" height="1080" decoding="async" alt="' + item.querySelector("img").alt + '">';
      lbTitle.textContent = item.getAttribute("data-title");
      lbCaption.textContent = item.getAttribute("data-caption");
      lbIndex.textContent = String(current + 1);
    }

    function openLightbox(i) {
      lastFocus = document.activeElement;
      showImage(i);
      lightbox.hidden = false;
      document.body.classList.add("lb-open");
      lbClose.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.classList.remove("lb-open");
      lbPic.innerHTML = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    galItems.forEach(function (item, i) {
      item.addEventListener("click", function (e) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openLightbox(i);
      });
    });

    lbClose.addEventListener("click", closeLightbox);
    lbPrev.addEventListener("click", function () { showImage(current - 1); });
    lbNext.addEventListener("click", function () { showImage(current + 1); });

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (lightbox.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        showImage(current - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showImage(current + 1);
      }
    });
  }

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
