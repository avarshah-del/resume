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

  function initVideos() {
    document.querySelectorAll(".yt").forEach(function (button) {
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
    });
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
})();
