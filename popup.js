"use strict";

const COPY_ICON_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
`;

const CHECK_ICON_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
`;

const state = {
  categories: [],
  combinations: [],
  activeCategory: "All",
  searchQuery: ""
};

let toastTimer = null;

/**
 * Resolve a local extension asset URL, with a relative fallback for local preview.
 */
function resolveDataUrl(path) {
  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.getURL) {
    return chrome.runtime.getURL(path);
  }
  return `./${path}`;
}

/**
 * Fetch and parse a local JSON file.
 */
async function loadJson(path) {
  const response = await fetch(resolveDataUrl(path));
  if (!response.ok) {
    throw new Error(`Failed to load ${path}: ${response.status}`);
  }
  return response.json();
}

/**
 * Copy text to clipboard using the Clipboard API with a legacy fallback.
 */
async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_err) {
      // Fall through to textarea fallback.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
  return copied;
}

/**
 * Display a brief status toast at the bottom of the popup.
 */
function showToast(message) {
  const toastEl = document.getElementById("toast");
  if (!toastEl) {
    return;
  }

  toastEl.textContent = message;
  toastEl.hidden = false;

  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 1600);
}

/**
 * Render horizontal category filter chips.
 */
function renderCategories(categories, activeCategory) {
  const listEl = document.getElementById("category-list");
  if (!listEl) {
    return;
  }

  listEl.innerHTML = "";
  const fragment = document.createDocumentFragment();

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "category-chip";
    button.textContent = category;
    button.setAttribute("role", "tab");
    const isActive = category === activeCategory;
    button.setAttribute("aria-selected", String(isActive));

    if (isActive) {
      button.classList.add("is-active");
    }

    button.addEventListener("click", () => {
      if (state.activeCategory === category) {
        return;
      }
      state.activeCategory = category;
      renderCategories(state.categories, state.activeCategory);
      updateCombinationView();
    });

    fragment.appendChild(button);
  });

  listEl.appendChild(fragment);
}

/**
 * Filter combinations by active category and search query.
 */
function getFilteredCombinations(combinations, activeCategory, searchQuery) {
  const query = searchQuery.trim().toLowerCase();

  return combinations.filter((item) => {
    const matchesCategory =
      activeCategory === "All" ||
      (activeCategory === "Trending" && item.trending === true) ||
      item.category === activeCategory;

    if (!matchesCategory) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [
      item.emojis,
      item.meaning,
      item.category,
      ...(Array.isArray(item.keywords) ? item.keywords : [])
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });
}

/**
 * Mark a card as copied for visual confirmation.
 */
function indicateCardCopied(cardEl, copyBtnEl) {
  cardEl.classList.add("is-copied");
  copyBtnEl.innerHTML = CHECK_ICON_SVG;
  copyBtnEl.setAttribute("aria-label", "Copied");

  if (cardEl._copyTimer) {
    clearTimeout(cardEl._copyTimer);
  }

  cardEl._copyTimer = setTimeout(() => {
    cardEl.classList.remove("is-copied");
    copyBtnEl.innerHTML = COPY_ICON_SVG;
    copyBtnEl.setAttribute("aria-label", "Copy combination");
  }, 1500);
}

/**
 * Build a single combination card element.
 */
function createCombinationCard(item) {
  const card = document.createElement("article");
  card.className = "combination-card";
  card.setAttribute("role", "listitem");

  const content = document.createElement("div");
  content.className = "card-content";

  const emojis = document.createElement("div");
  emojis.className = "card-emojis";
  emojis.textContent = item.emojis;

  const meaning = document.createElement("p");
  meaning.className = "card-meaning";
  meaning.textContent = item.meaning;

  content.appendChild(emojis);
  content.appendChild(meaning);

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "copy-btn";
  copyBtn.setAttribute("aria-label", `Copy ${item.meaning}`);
  copyBtn.title = "Copy to clipboard";
  copyBtn.innerHTML = COPY_ICON_SVG;

  const handleCopy = async (event) => {
    event.stopPropagation();
    const ok = await copyText(item.emojis);
    if (ok) {
      indicateCardCopied(card, copyBtn);
      showToast("Copied to clipboard");
    } else {
      showToast("Could not copy");
    }
  };

  copyBtn.addEventListener("click", handleCopy);
  card.addEventListener("click", handleCopy);

  card.appendChild(content);
  card.appendChild(copyBtn);

  return card;
}

/**
 * Render the filtered list of combination cards and update metadata.
 */
function renderCombinations(items) {
  const gridEl = document.getElementById("combination-grid");
  const emptyEl = document.getElementById("empty-state");
  const countEl = document.getElementById("results-count");

  if (!gridEl || !emptyEl || !countEl) {
    return;
  }

  gridEl.innerHTML = "";
  const label = items.length === 1 ? "expression" : "expressions";
  countEl.textContent = `${items.length} ${label}`;

  if (items.length === 0) {
    emptyEl.hidden = false;
    const resetBtn = document.getElementById("empty-reset-btn");
    if (resetBtn) {
      resetBtn.hidden = state.activeCategory === "All";
    }
    return;
  }

  emptyEl.hidden = true;
  const fragment = document.createDocumentFragment();
  items.forEach((item) => {
    fragment.appendChild(createCombinationCard(item));
  });
  gridEl.appendChild(fragment);
}

/**
 * Recompute filtered combinations and re-render the list.
 */
function updateCombinationView() {
  const filtered = getFilteredCombinations(
    state.combinations,
    state.activeCategory,
    state.searchQuery
  );
  renderCombinations(filtered);
}

/**
 * Wire up search input and header button interactions.
 */
function bindEvents() {
  const searchInput = document.getElementById("search-input");
  const searchClear = document.getElementById("search-clear");
  const searchShortcut = document.getElementById("search-shortcut");
  const emptyResetBtn = document.getElementById("empty-reset-btn");
  const favoritesBtn = document.getElementById("favorites-shortcut");
  const settingsBtn = document.getElementById("settings-btn");

  const syncSearchControls = () => {
    if (!searchInput || !searchClear) {
      return;
    }
    const hasValue = searchInput.value.length > 0;
    searchClear.hidden = !hasValue;
    if (searchShortcut) {
      searchShortcut.hidden = hasValue;
    }
  };

  if (searchInput && searchClear) {
    searchInput.addEventListener("input", () => {
      state.searchQuery = searchInput.value;
      syncSearchControls();
      updateCombinationView();
    });

    searchClear.addEventListener("click", () => {
      searchInput.value = "";
      state.searchQuery = "";
      syncSearchControls();
      updateCombinationView();
      searchInput.focus();
    });

    document.addEventListener("keydown", (event) => {
      const isSlash = event.key === "/" && document.activeElement !== searchInput;
      const isCmdK = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
      if (isSlash || isCmdK) {
        event.preventDefault();
        searchInput.focus();
        searchInput.select();
      } else if (event.key === "Escape" && searchInput.value.length > 0) {
        event.preventDefault();
        searchInput.value = "";
        state.searchQuery = "";
        syncSearchControls();
        updateCombinationView();
      }
    });
  }

  if (emptyResetBtn) {
    emptyResetBtn.addEventListener("click", () => {
      state.activeCategory = "All";
      renderCategories(state.categories, state.activeCategory);
      updateCombinationView();
    });
  }

  if (favoritesBtn) {
    favoritesBtn.addEventListener("click", () => {
      showToast("Favorites coming soon");
    });
  }

  if (settingsBtn) {
    settingsBtn.addEventListener("click", () => {
      showToast("Settings coming soon");
    });
  }
}

/**
 * Initialize popup data and UI.
 */
async function initPopup() {
  bindEvents();

  try {
    const [categories, combinations] = await Promise.all([
      loadJson("data/categories.json"),
      loadJson("data/combinations.json")
    ]);

    state.categories = categories;
    state.combinations = combinations;

    renderCategories(state.categories, state.activeCategory);
    updateCombinationView();
  } catch (error) {
    const countEl = document.getElementById("results-count");
    if (countEl) {
      countEl.textContent = "Unable to load expressions";
    }
  }
}

document.addEventListener("DOMContentLoaded", initPopup);
