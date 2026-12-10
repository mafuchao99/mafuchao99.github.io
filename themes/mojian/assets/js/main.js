(() => {
  "use strict";

  /* ---------- Theme Toggle ---------- */
  const toggleBtn = document.getElementById("theme-toggle");
  const labelEl = document.getElementById("theme-label");
  const iconEl = document.getElementById("theme-icon");

  const THEME_ICONS = {
    moon: '<svg viewBox="0 0 24 24" fill="none"><path d="M20.2 14.4A8.2 8.2 0 0 1 9.6 3.8a8.5 8.5 0 1 0 10.6 10.6Z" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.65"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/></svg>'
  };

  function currentTheme() {
    const explicit = document.documentElement.dataset.theme;
    if (explicit === "dark" || explicit === "light") return explicit;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function syncThemeButton() {
    const dark = currentTheme() === "dark";
    if (labelEl) labelEl.textContent = dark ? "素笺" : "夜读";
    if (iconEl) iconEl.innerHTML = dark ? THEME_ICONS.sun : THEME_ICONS.moon;
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-label", dark ? "切换到浅色素笺主题" : "切换到深色夜读主题");
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("mojian-theme", next); } catch { /* ignore */ }
      syncThemeButton();
    });
  }
  syncThemeButton();

  /* ---------- Home Category & Search Filter ---------- */
  const pillsWrap = document.getElementById("category-pills");
  const searchWrap = document.getElementById("search-collapsible");
  const searchToggle = document.getElementById("search-toggle");
  const searchClose = document.getElementById("search-close");
  const searchInput = document.getElementById("blog-search");
  const postList = document.getElementById("post-list");
  const featuredSection = document.getElementById("featured-section");
  const emptyState = document.getElementById("empty-filter-state");

  if (postList) {
    let activeCategory = "全部";
    const items = Array.from(postList.querySelectorAll(".post-item"));

    const applyFilter = () => {
      const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const filtering = activeCategory !== "全部" || query !== "";

      if (featuredSection) {
        featuredSection.hidden = filtering;
      }

      let visibleCount = 0;
      for (const item of items) {
        const isFeatured = item.dataset.featured === "true";
        const cat = item.dataset.category || "";
        const haystack = item.dataset.search || "";

        item.classList.toggle("is-featured-dup", !filtering && isFeatured);

        const matchCat = activeCategory === "全部" || cat === activeCategory;
        const matchQuery = !query || haystack.includes(query);
        const show = matchCat && matchQuery && (filtering || !isFeatured);

        item.hidden = !show;
        if (show) visibleCount += 1;
      }

      if (emptyState) {
        emptyState.hidden = visibleCount > 0 || (!filtering && Boolean(featuredSection));
      }
    };

    const openSearch = () => {
      if (!searchWrap || !searchInput) return;
      searchWrap.classList.add("is-open");
      if (searchToggle) searchToggle.setAttribute("aria-expanded", "true");
      searchInput.focus();
    };

    const closeSearch = () => {
      if (!searchWrap || !searchInput) return;
      searchInput.value = "";
      applyFilter();
      searchWrap.classList.remove("is-open");
      if (searchToggle) searchToggle.setAttribute("aria-expanded", "false");
    };

    if (pillsWrap) {
      pillsWrap.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-category]");
        if (!btn) return;
        activeCategory = btn.dataset.category || "全部";
        pillsWrap.querySelectorAll("[data-category]").forEach((el) => {
          el.classList.toggle("is-active", el === btn);
        });
        applyFilter();
      });
    }

    if (searchToggle) {
      searchToggle.addEventListener("click", openSearch);
    }

    if (searchClose) {
      searchClose.addEventListener("mousedown", (event) => {
        event.preventDefault();
      });
      searchClose.addEventListener("click", closeSearch);
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
      searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          closeSearch();
        }
      });
      searchInput.addEventListener("blur", () => {
        if (searchInput.value.trim() === "" && searchWrap) {
          searchWrap.classList.remove("is-open");
          if (searchToggle) searchToggle.setAttribute("aria-expanded", "false");
        }
      });
      document.addEventListener("keydown", (event) => {
        if (
          event.key === "/" &&
          document.activeElement?.tagName !== "INPUT" &&
          document.activeElement?.tagName !== "TEXTAREA"
        ) {
          event.preventDefault();
          openSearch();
        }
      });
    }
  }

  /* ---------- Code Block Header & Copy ---------- */
  document.querySelectorAll(".prose .highlight").forEach((block) => {
    const code = block.querySelector("pre code");
    if (!code) return;
    const lang = code.dataset.lang || "text";
    const head = document.createElement("div");
    head.className = "code-block-head";
    head.innerHTML = `<span>${lang}</span><button type="button" class="code-copy-btn">复制</button>`;
    const copyBtn = head.querySelector(".code-copy-btn");
    copyBtn.addEventListener("click", () => {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(code.textContent || "").then(() => {
        copyBtn.textContent = "已复制";
        setTimeout(() => { copyBtn.textContent = "复制"; }, 1400);
      });
    });
    block.prepend(head);
  });

  /* ---------- Reading Progress, TOC Scrollspy, Anchors, Lightbox & Back-to-Top ---------- */
  if (document.body.classList.contains("is-article-page")) {
    const progressEl = document.getElementById("reading-progress");
    const backToTopBtn = document.getElementById("back-to-top");
    const backToTopRing = document.getElementById("back-to-top-progress");
    const ringCircumference = 2 * Math.PI * 18;
    const tocLinks = Array.from(document.querySelectorAll("#TableOfContents a"));
    const headings = tocLinks
      .map((link) => {
        const href = link.getAttribute("href") || "";
        const id = decodeURIComponent(href.replace(/^#/, ""));
        return { link, el: id ? document.getElementById(id) : null };
      })
      .filter((entry) => entry.el);

    /* Heading anchors (# copy link) */
    document.querySelectorAll(".prose h2[id], .prose h3[id]").forEach((heading) => {
      const anchor = document.createElement("a");
      anchor.className = "heading-anchor";
      anchor.href = `#${heading.id}`;
      anchor.textContent = "#";
      anchor.setAttribute("aria-label", "复制小节链接");
      anchor.title = "复制小节链接";
      anchor.addEventListener("click", (event) => {
        if (!navigator.clipboard) return;
        event.preventDefault();
        const url = `${window.location.origin}${window.location.pathname}#${heading.id}`;
        window.history.replaceState(null, "", `#${heading.id}`);
        navigator.clipboard.writeText(url).then(() => {
          anchor.textContent = "✓";
          anchor.classList.add("is-copied");
          setTimeout(() => {
            anchor.textContent = "#";
            anchor.classList.remove("is-copied");
          }, 1400);
        });
      });
      heading.appendChild(anchor);
    });

    /* Native Image Lightbox */
    const proseImages = Array.from(document.querySelectorAll(".prose img"));
    if (proseImages.length) {
      const overlay = document.createElement("div");
      overlay.className = "lightbox";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.hidden = true;
      const previewImg = document.createElement("img");
      const captionEl = document.createElement("p");
      captionEl.className = "lightbox-caption";
      overlay.append(previewImg, captionEl);
      document.body.appendChild(overlay);

      const closeLightbox = () => {
        overlay.classList.remove("is-open");
        setTimeout(() => { overlay.hidden = true; }, 180);
      };

      overlay.addEventListener("click", closeLightbox);
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !overlay.hidden) {
          closeLightbox();
        }
      });

      proseImages.forEach((img) => {
        img.addEventListener("click", () => {
          previewImg.src = img.currentSrc || img.src;
          previewImg.alt = img.alt || "";
          captionEl.textContent = img.alt || "";
          captionEl.hidden = !img.alt;
          overlay.hidden = false;
          requestAnimationFrame(() => overlay.classList.add("is-open"));
        });
      });
    }

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      if (progressEl) {
        progressEl.classList.add("is-visible");
        progressEl.style.transform = `scaleX(${ratio})`;
      }
      if (backToTopBtn) {
        backToTopBtn.classList.toggle("is-visible", window.scrollY > 320);
      }
      if (backToTopRing) {
        backToTopRing.style.strokeDashoffset = String(ringCircumference * (1 - ratio));
      }

      if (headings.length) {
        let active = headings[0];
        for (const item of headings) {
          if (item.el.getBoundingClientRect().top <= 120) {
            active = item;
          }
        }
        for (const item of headings) {
          item.link.classList.toggle("is-active", item === active);
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
