(function () {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");
  const toast = document.getElementById("toast");
  const yearEl = document.getElementById("year");
  let toastTimer = null;

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function updateThemeIcon(theme) {
    if (!toggleBtn) return;
    if (theme === "light") {
      toggleBtn.innerHTML =
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
      toggleBtn.title = "切换到深色主题";
      toggleBtn.setAttribute("aria-label", "切换到深色主题");
    } else {
      toggleBtn.innerHTML =
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
      toggleBtn.title = "切换到浅色主题";
      toggleBtn.setAttribute("aria-label", "切换到浅色主题");
    }
  }

  const savedTheme = localStorage.getItem("site-theme");
  const initialTheme =
    savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : root.getAttribute("data-theme") || "dark";
  root.setAttribute("data-theme", initialTheme);
  updateThemeIcon(initialTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("site-theme", next);
      updateThemeIcon(next);
    });
  }

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    const originalText = btn.textContent;
    let resetTimer = null;

    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast("已复制: " + text);
      } catch {
        const input = document.createElement("textarea");
        input.value = text;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        showToast("已复制到剪贴板");
      }

      if (btn.classList.contains("copy-btn") || btn.classList.contains("btn")) {
        btn.classList.add("copied");
        btn.textContent = "已复制 ✓";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          btn.classList.remove("copied");
          btn.textContent = originalText;
        }, 1400);
      }
    });
  });

  // Generic category + search filtering for Projects and Repos pages
  const filterContainer = document.querySelector("[data-filter-list]");
  if (filterContainer) {
    const pills = document.querySelectorAll(".filter-pill[data-filter]");
    const searchInput = document.getElementById("filterSearch");
    const emptyState = document.getElementById("emptyState");
    const items = Array.from(filterContainer.querySelectorAll("[data-category]"));
    let activeCategory = "all";

    function applyFilter() {
      const keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";
      let visibleCount = 0;

      items.forEach((item) => {
        const cat = item.getAttribute("data-category") || "";
        const text = item.textContent.toLowerCase();
        const catMatch = activeCategory === "all" || cat === activeCategory;
        const textMatch = !keyword || text.includes(keyword);
        const visible = catMatch && textMatch;
        item.style.display = visible ? "" : "none";
        if (visible) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.classList.toggle("show", visibleCount === 0);
      }
    }

    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        pills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        activeCategory = pill.getAttribute("data-filter") || "all";
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }
  }

  // QR Zoom Modal
  const qrModal = document.getElementById("qrModal");
  const qrModalImg = document.getElementById("qrModalImg");
  const qrModalTitle = document.getElementById("qrModalTitle");
  const qrModalClose = document.getElementById("qrModalClose");

  if (qrModal && qrModalImg && qrModalTitle) {
    function closeQrModal() {
      qrModal.classList.remove("open");
    }

    document.querySelectorAll("[data-qr-src]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        qrModalImg.src = trigger.getAttribute("data-qr-src") || "";
        qrModalImg.alt = trigger.getAttribute("data-qr-title") || "收款码";
        qrModalTitle.textContent = trigger.getAttribute("data-qr-title") || "扫码赞赏";
        qrModal.classList.add("open");
      });
    });

    if (qrModalClose) qrModalClose.addEventListener("click", closeQrModal);
    qrModal.addEventListener("click", (e) => {
      if (e.target === qrModal) closeQrModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && qrModal.classList.contains("open")) closeQrModal();
    });
  }

  // Tabs (used on sponsor page)
  const tabBtns = document.querySelectorAll(".tab-btn[data-tab]");
  const panels = document.querySelectorAll(".panel");
  if (tabBtns.length && panels.length) {
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        tabBtns.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        panels.forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        const panel = document.getElementById("panel-" + target);
        if (panel) panel.classList.add("active");
      });
    });
  }
})();
