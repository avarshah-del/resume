(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var menu = document.getElementById("nav-menu");
    if (!toggle || !menu) return;

    document.querySelector(".site-nav").classList.add("nav-ready");

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      menu.classList.toggle("is-open", !open);
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        toggle.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
        toggle.focus();
      }
    });
  }

  function initSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll("#nav-menu a[href^='#']"));
    if (!("IntersectionObserver" in window) || !links.length) return;
    var pairs = links.map(function (link) {
      return { link: link, section: document.getElementById(link.getAttribute("href").slice(1)) };
    }).filter(function (pair) { return pair.section; });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) { link.removeAttribute("aria-current"); });
        var match = pairs.find(function (pair) { return pair.section === entry.target; });
        if (match) match.link.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -48% 0px", threshold: 0 });

    pairs.forEach(function (pair) { observer.observe(pair.section); });
  }

  function initReveal() {
    if (reduce || !("IntersectionObserver" in window)) return;
    var nodes = document.querySelectorAll(".reveal");
    nodes.forEach(function (node) { node.classList.add("will-reveal"); });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });
    nodes.forEach(function (node) { observer.observe(node); });
  }

  function initFilters() {
    var bar = document.querySelector("[data-filters]");
    if (!bar) return;
    var buttons = Array.prototype.slice.call(bar.querySelectorAll("[data-filter]"));
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-kind]"));

    function apply(name) {
      buttons.forEach(function (button) {
        button.setAttribute("aria-pressed", button.getAttribute("data-filter") === name ? "true" : "false");
      });
      items.forEach(function (item) {
        item.hidden = name !== "all" && item.getAttribute("data-kind") !== name;
      });
    }

    buttons.forEach(function (button, index) {
      button.addEventListener("click", function () {
        apply(button.getAttribute("data-filter"));
      });
      button.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight") next = buttons[(index + 1) % buttons.length];
        if (event.key === "ArrowLeft") next = buttons[(index - 1 + buttons.length) % buttons.length];
        if (event.key === "Home") next = buttons[0];
        if (event.key === "End") next = buttons[buttons.length - 1];
        if (!next) return;
        event.preventDefault();
        next.focus();
        apply(next.getAttribute("data-filter"));
      });
    });
  }

  function bindYouTubeButton(button) {
    button.addEventListener("click", function () {
      var id = button.getAttribute("data-yt-id") || "";
      var title = button.getAttribute("data-yt-title") || "Video";
      if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
      var iframe = document.createElement("iframe");
      iframe.className = "yt-frame";
      iframe.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1";
      iframe.title = title;
      iframe.loading = "lazy";
      iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
      iframe.setAttribute("allowfullscreen", "");
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.tabIndex = 0;
      button.replaceWith(iframe);
      iframe.focus();
    });
  }

  function initVideos() {
    document.querySelectorAll(".yt").forEach(bindYouTubeButton);
  }

  function youtubePoster(id, title) {
    var button = document.createElement("button");
    button.className = "yt";
    button.type = "button";
    button.setAttribute("data-yt-id", id);
    button.setAttribute("data-yt-title", title);
    button.setAttribute("aria-label", "Play video: " + title);
    var img = document.createElement("img");
    img.src = "images/diwali-poster.jpg";
    img.width = 1280;
    img.height = 720;
    img.alt = "";
    img.loading = "lazy";
    var face = document.createElement("span");
    face.className = "play-face";
    face.setAttribute("aria-hidden", "true");
    face.innerHTML = '<svg class="play-icon" viewBox="0 0 24 24"><path d="M9 7.2v9.6l8-4.8z" fill="currentColor"/></svg>';
    button.appendChild(img);
    button.appendChild(face);
    bindYouTubeButton(button);
    return button;
  }

  function instagramFallback(url) {
    var quote = document.createElement("blockquote");
    quote.className = "instagram-media";
    quote.setAttribute("data-instgrm-permalink", url);
    quote.setAttribute("data-instgrm-version", "14");
    var link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Watch this reel on Instagram";
    quote.appendChild(link);
    return quote;
  }

  var instagramLoader = null;
  function loadInstagram() {
    if (window.instgrm && window.instgrm.Embeds) return Promise.resolve();
    if (instagramLoader) return instagramLoader;
    instagramLoader = new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="https://www.instagram.com/embed.js"]');
      if (existing) {
        existing.addEventListener("load", function () { resolve(); });
        existing.addEventListener("error", reject);
        return;
      }
      var script = document.createElement("script");
      script.src = "https://www.instagram.com/embed.js";
      script.async = true;
      script.onload = function () { resolve(); };
      script.onerror = reject;
      document.body.appendChild(script);
    });
    return instagramLoader;
  }

  function initDanceCarousel() {
    var root = document.querySelector("[data-dance-carousel]");
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll("[data-dance-slide]"));
    var dots = Array.prototype.slice.call(root.querySelectorAll("[data-dance-dot]"));
    var status = root.querySelector("[data-dance-status]");
    var viewport = root.querySelector("[data-dance-viewport]");
    var index = 0;
    var startX = 0;
    var startY = 0;
    var tracking = false;

    root.classList.add("is-ready");
    root.setAttribute("tabindex", "0");
    root.setAttribute("role", "region");
    root.setAttribute("aria-roledescription", "carousel");
    root.setAttribute("aria-label", "Happy Feet dance clips");

    function stopPlayback(slide) {
      var mount = slide.querySelector("[data-dance-embed]");
      if (!mount) return;
      if (slide.getAttribute("data-embed") === "youtube") {
        var id = slide.getAttribute("data-yt-id") || "B7jd8m6dkVY";
        mount.replaceChildren(youtubePoster(id, "Happy Feet Dance Academy | Dance Performance | Diwali at Times Square 2026"));
        return;
      }
      var url = slide.getAttribute("data-ig-url");
      if (!url) return;
      var wait = document.createElement("p");
      wait.className = "dance-wait";
      var link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Watch on Instagram";
      wait.appendChild(link);
      mount.replaceChildren(wait);
    }

    function loadSlide(slide) {
      if (slide.getAttribute("data-embed") !== "instagram") return;
      var mount = slide.querySelector("[data-dance-embed]");
      var url = slide.getAttribute("data-ig-url");
      if (!mount || !url) return;
      mount.replaceChildren(instagramFallback(url));
      loadInstagram().then(function () {
        if (!slide.classList.contains("is-active")) return;
        if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process();
      }).catch(function () {
        /* Fallback link stays in the caption if Instagram is blocked. */
      });
    }

    function show(next) {
      var previous = slides[index];
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var on = i === index;
        slide.classList.toggle("is-active", on);
        slide.setAttribute("aria-hidden", on ? "false" : "true");
        if (!on) stopPlayback(slide);
      });
      dots.forEach(function (dot, i) {
        dot.setAttribute("aria-selected", i === index ? "true" : "false");
        dot.tabIndex = i === index ? 0 : -1;
      });
      if (status) status.textContent = "Clip " + (index + 1) + " of " + slides.length;
      if (previous !== slides[index]) loadSlide(slides[index]);
    }

    var prev = root.querySelector("[data-dance-prev]");
    var nextBtn = root.querySelector("[data-dance-next]");
    if (prev) prev.addEventListener("click", function () { show(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { show(index + 1); });
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () { show(i); });
    });

    root.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        show(index + 1);
        event.preventDefault();
      } else if (event.key === "ArrowLeft") {
        show(index - 1);
        event.preventDefault();
      } else if (event.key === "Home") {
        show(0);
        event.preventDefault();
      } else if (event.key === "End") {
        show(slides.length - 1);
        event.preventDefault();
      }
    });

    function onPointerDown(event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      tracking = true;
      startX = event.clientX;
      startY = event.clientY;
    }

    function onPointerUp(event) {
      if (!tracking) return;
      tracking = false;
      var dx = event.clientX - startX;
      var dy = event.clientY - startY;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      show(dx < 0 ? index + 1 : index - 1);
    }

    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointerup", onPointerUp);
    root.addEventListener("pointercancel", function () { tracking = false; });
    root.addEventListener("touchstart", function (event) {
      if (!event.changedTouches.length) return;
      tracking = true;
      startX = event.changedTouches[0].clientX;
      startY = event.changedTouches[0].clientY;
    }, { passive: true });
    root.addEventListener("touchend", function (event) {
      if (!tracking || !event.changedTouches.length) return;
      tracking = false;
      var dx = event.changedTouches[0].clientX - startX;
      var dy = event.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      show(dx < 0 ? index + 1 : index - 1);
    });

    slides.forEach(function (slide, i) {
      if (i !== 0) stopPlayback(slide);
    });
    show(0);
  }

  function initDogs() {
    var root = document.querySelector("[data-dogs]");
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll("[data-dog-slide]"));
    var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-dog-tab]"));
    var status = root.querySelector("[data-dog-status]");
    var index = 0;

    root.classList.add("is-ready");

    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var on = i === index;
        slide.classList.toggle("is-active", on);
        slide.setAttribute("aria-hidden", on ? "false" : "true");
      });
      tabs.forEach(function (tab, i) {
        tab.setAttribute("aria-pressed", i === index ? "true" : "false");
      });
      if (status) status.textContent = "Photo " + (index + 1) + " of " + slides.length;
    }

    var prev = root.querySelector("[data-dog-prev]");
    var nextBtn = root.querySelector("[data-dog-next]");
    if (prev) prev.addEventListener("click", function () { show(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { show(index + 1); });
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { show(i); });
    });
    root.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        show(index + 1);
        event.preventDefault();
      } else if (event.key === "ArrowLeft") {
        show(index - 1);
        event.preventDefault();
      }
    });
    show(0);
  }

  initNav();
  initSpy();
  initReveal();
  initFilters();
  initVideos();
  initDogs();
  initDanceCarousel();
})();
