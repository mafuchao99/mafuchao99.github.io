(() => {
  "use strict";

  /* ---------- Theme Toggle ---------- */
  const toggleBtn = document.getElementById("theme-toggle");
  const labelEl = document.getElementById("theme-label");

  function currentTheme() {
    const explicit = document.documentElement.dataset.theme;
    if (explicit === "dark" || explicit === "light") return explicit;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function syncThemeButton() {
    const dark = currentTheme() === "dark";
    if (labelEl) labelEl.textContent = dark ? "素笺" : "夜读";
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

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
      document.addEventListener("keydown", (event) => {
        if (
          event.key === "/" &&
          document.activeElement?.tagName !== "INPUT" &&
          document.activeElement?.tagName !== "TEXTAREA"
        ) {
          event.preventDefault();
          searchInput.focus();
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

  /* ---------- Reading Progress & TOC Scrollspy ---------- */
  if (document.body.classList.contains("is-article-page")) {
    const progressEl = document.getElementById("reading-progress");
    const tocLinks = Array.from(document.querySelectorAll("#TableOfContents a"));
    const headings = tocLinks
      .map((link) => {
        const href = link.getAttribute("href") || "";
        const id = decodeURIComponent(href.replace(/^#/, ""));
        return { link, el: id ? document.getElementById(id) : null };
      })
      .filter((entry) => entry.el);

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      if (progressEl) {
        progressEl.classList.add("is-visible");
        progressEl.style.transform = `scaleX(${ratio})`;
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
