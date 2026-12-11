/**
 * ADDA & BITES — Full Menu Filtering, Search & Sorting
 */
document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("menu-grid");
  const tabsHost = document.getElementById("menu-category-tabs");
  if (!grid || !tabsHost) return;

  const searchInput = document.getElementById("menu-search");
  const sortSelect = document.getElementById("menu-sort");
  const vegToggle = document.getElementById("filter-veg");
  const spicyToggle = document.getElementById("filter-spicy");
  const countEl = document.getElementById("menu-count");
  const clearBtn = document.getElementById("menu-clear-filters");

  let allItems = [];
  let categories = [];
  const params = new URLSearchParams(window.location.search);
  let state = {
    category: params.get("category") || "all",
    search: "",
    sort: "featured",
    vegOnly: false,
    spicyOnly: false
  };

  try {
    [categories, allItems] = await Promise.all([
      window.AddaAPI.getCategories(),
      window.AddaAPI.getMenuItems()
    ]);
  } catch (err) {
    grid.innerHTML = `<p class="error-note">Could not load menu items. Please serve via a local HTTP server.</p>`;
    return;
  }

  function renderTabs() {
    const esc = window.AddaUI.escapeHtml;
    const tabs = [{ id: "all", name: "All Dishes" }, ...categories];
    tabsHost.innerHTML = tabs
      .map(
        (c) => `
        <button type="button" class="filter-tab ${state.category === c.id ? "is-active" : ""}" data-cat="${esc(c.id)}">
          ${esc(c.name)}
        </button>
      `
      )
      .join("");
  }

  function renderGrid() {
    let list = [...allItems];
    if (state.category !== "all") {
      list = list.filter((i) => i.categoryId === state.category);
    }
    if (state.vegOnly) {
      list = list.filter((i) => i.isVegetarian);
    }
    if (state.spicyOnly) {
      list = list.filter((i) => i.isSpicy);
    }
    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          (i.ingredients || []).some((ing) => ing.toLowerCase().includes(q))
      );
    }

    if (state.sort === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (state.sort === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (state.sort === "name-asc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (countEl) {
      countEl.textContent = `Showing ${list.length} of ${allItems.length} dishes`;
    }

    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>No dishes match your filters</h3>
          <p>Try clearing your search or switching category tabs.</p>
          <button type="button" class="btn btn--primary" id="empty-reset-btn">Reset All Filters</button>
        </div>
      `;
      document.getElementById("empty-reset-btn")?.addEventListener("click", resetFilters);
      return;
    }

    const favs = window.AddaStorage.getFavorites();
    grid.innerHTML = list.map((item) => window.AddaUI.renderFoodCard(item, favs)).join("");
  }

  function resetFilters() {
    state = { category: "all", search: "", sort: "featured", vegOnly: false, spicyOnly: false };
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "featured";
    if (vegToggle) vegToggle.checked = false;
    if (spicyToggle) spicyToggle.checked = false;
    renderTabs();
    renderGrid();
  }

  tabsHost.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    state.category = btn.dataset.cat;
    renderTabs();
    renderGrid();
  });

  searchInput?.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderGrid();
  });
  sortSelect?.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderGrid();
  });
  vegToggle?.addEventListener("change", (e) => {
    state.vegOnly = e.target.checked;
    renderGrid();
  });
  spicyToggle?.addEventListener("change", (e) => {
    state.spicyOnly = e.target.checked;
    renderGrid();
  });
  clearBtn?.addEventListener("click", resetFilters);

  renderTabs();
  renderGrid();
});
