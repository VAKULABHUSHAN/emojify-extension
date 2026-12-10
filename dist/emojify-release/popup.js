"use strict";

const MAX_RECENT_ITEMS = 50;

const SEARCH_STOP_WORDS = new Set([
  "i", "im", "am", "is", "are", "was", "were", "be", "been", "being",
  "the", "a", "an", "to", "of", "in", "on", "at", "for", "with", "by",
  "when", "while", "where", "who", "what", "why", "how",
  "she", "he", "they", "we", "you", "me", "my", "your", "his", "her", "their", "it", "its",
  "that", "this", "these", "those", "and", "or", "but", "so", "very", "really", "just",
  "feeling", "feel", "like", "about", "into", "from", "not", "do", "does", "did", "have", "has"
]);

const IRREGULAR_STEMS = {
  won: "win",
  ran: "run",
  crying: "cry",
  cried: "cry",
  ignores: "ignor",
  ignoring: "ignor",
  ignored: "ignor",
  pretending: "pretend",
  pretended: "pretend",
  missing: "miss",
  missed: "miss",
  betrayed: "betray",
  betraying: "betray",
  working: "work",
  worked: "work",
  coding: "code",
  coded: "code",
  gaming: "game",
  sleeping: "sleep",
  slept: "sleep",
  broken: "break",
  broke: "break",
  laughing: "laugh",
  laughed: "laugh"
};

const SYNONYM_GROUPS = [
  ["ignore", "ignored", "ghosted", "read", "avoid", "unbothered", "silent", "wall", "cold"],
  ["innocent", "angel", "halo", "pure", "pretend"],
  ["miss", "missing", "distance", "nostalgia", "memories", "lonely", "apart"],
  ["monday", "office", "work", "job", "meeting", "boss", "coffee", "desk", "sloth", "clocked"],
  ["betray", "betrayed", "fake", "snake", "liar", "trust", "heartbreak", "exposed", "hurt"],
  ["win", "won", "victory", "trophy", "champ", "clutch", "gg", "streak", "success", "beaten"],
  ["game", "gaming", "match", "ranked", "multiplayer", "squad", "boss", "fps", "rpg"],
  ["code", "coding", "developer", "programming", "bug", "debug", "prod", "deploy", "git", "css", "sql", "api", "script"],
  ["broken", "bug", "crash", "error", "exploded", "fix", "fail", "disaster", "oops"],
  ["sad", "cry", "crying", "tears", "heartbreak", "lonely", "grief", "emotional", "comfort"],
  ["happy", "excited", "joy", "celebrate", "party", "hype", "proud", "awesome", "yay"],
  ["love", "romantic", "crush", "affection", "heart", "couple", "date", "cute", "flirt", "sweet"],
  ["angry", "mad", "fuming", "rage", "annoyed", "frustrated", "tilt", "steam"],
  ["tired", "sleepy", "exhausted", "sleep", "nap", "bed", "burnout", "yawn"],
  ["escape", "run", "running", "sprint", "exit", "bye", "nope"],
  ["food", "hungry", "eat", "pizza", "snack", "dinner", "breakfast", "ramen", "tacos", "coffee"],
  ["exam", "study", "school", "college", "textbook", "test", "graduation"]
];

const PHRASE_CONCEPTS = [
  { phrase: "not working", terms: ["broken", "bug", "crash", "error", "fail", "fix", "exploded"] },
  { phrase: "left on read", terms: ["ignore", "ghosted", "avoid"] },
  { phrase: "running away", terms: ["escape", "sprint", "running", "bye"] },
  { phrase: "office mood", terms: ["monday", "work", "job", "coffee", "sloth", "meeting"] }
];

const SUGGESTION_TERMS = ["mood", "crying", "love", "gaming", "developer", "monday"];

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

const HEART_OUTLINE_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </svg>
`;

const HEART_FILLED_SVG = `
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </svg>
`;

const INSERT_ICON_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <path d="M12 7v6" />
    <path d="m9 10 3-3 3 3" />
  </svg>
`;

const EDIT_ICON_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
  </svg>
`;

const DELETE_ICON_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
`;

const state = {
  categories: [],
  combinations: [],
  customCombos: [],
  emojiPickerData: [],
  combinationById: new Map(),
  searchIndex: new Map(),
  activeView: "all",
  activeCategory: "All",
  searchQuery: "",
  favorites: [],
  favoriteSet: new Set(),
  recent: []
};

const builderState = {
  editingId: null,
  tokens: [],
  selectedIndex: -1,
  pickerCategory: "Smileys",
  pickerQuery: "",
  skinTone: ""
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
 * Check whether chrome.storage.local is available.
 */
function hasChromeStorage() {
  return (
    typeof chrome !== "undefined" &&
    chrome.storage &&
    chrome.storage.local &&
    typeof chrome.storage.local.get === "function"
  );
}

/**
 * Read persisted keys from chrome.storage.local (with localStorage fallback).
 */
async function readStorage(keys) {
  if (hasChromeStorage()) {
    try {
      return await chrome.storage.local.get(keys);
    } catch (_err) {
      return {};
    }
  }

  const result = {};
  keys.forEach((key) => {
    try {
      const raw = window.localStorage.getItem(`emojify_${key}`);
      if (raw !== null) {
        result[key] = JSON.parse(raw);
      }
    } catch (_err) {
      // Ignore storage fallback errors.
    }
  });
  return result;
}

/**
 * Write persisted keys to chrome.storage.local (with localStorage fallback).
 */
async function writeStorage(payload) {
  if (hasChromeStorage()) {
    try {
      await chrome.storage.local.set(payload);
      return true;
    } catch (_err) {
      return false;
    }
  }

  try {
    Object.entries(payload).forEach(([key, value]) => {
      window.localStorage.setItem(`emojify_${key}`, JSON.stringify(value));
    });
    return true;
  } catch (_err) {
    return false;
  }
}

/**
 * Normalize favorite IDs into a deduplicated array.
 */
function normalizeFavorites(rawFavorites) {
  if (!Array.isArray(rawFavorites)) {
    return [];
  }
  const seen = new Set();
  const normalized = [];
  rawFavorites.forEach((id) => {
    if (typeof id === "string" && id.length > 0 && !seen.has(id)) {
      seen.add(id);
      normalized.push(id);
    }
  });
  return normalized;
}

/**
 * Normalize recent items into [{ id, timestamp }] sorted newest-first, max 50 unique.
 */
function normalizeRecent(rawRecent) {
  if (!Array.isArray(rawRecent)) {
    return [];
  }
  const sorted = rawRecent
    .filter((entry) => entry && typeof entry.id === "string" && entry.id.length > 0)
    .map((entry) => ({
      id: entry.id,
      timestamp: typeof entry.timestamp === "number" ? entry.timestamp : 0
    }))
    .sort((a, b) => b.timestamp - a.timestamp);

  const seen = new Set();
  const unique = [];
  for (const entry of sorted) {
    if (!seen.has(entry.id)) {
      seen.add(entry.id);
      unique.push(entry);
      if (unique.length >= MAX_RECENT_ITEMS) {
        break;
      }
    }
  }
  return unique;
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
function showToast(message, variant = "default") {
  const toastEl = document.getElementById("toast");
  if (!toastEl) {
    return;
  }

  toastEl.textContent = message;
  toastEl.classList.remove("is-success", "is-error");
  if (variant === "success") {
    toastEl.classList.add("is-success");
  } else if (variant === "error") {
    toastEl.classList.add("is-error");
  }
  toastEl.hidden = false;

  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 1700);
}

/**
 * Update Favorites and Recent tab badges, header shortcut, and Clear Recent controls.
 */
function syncNavigationUI() {
  const favBadge = document.getElementById("favorites-count");
  const recentBadge = document.getElementById("recent-count");
  const customBadge = document.getElementById("custom-count");
  const favShortcut = document.getElementById("favorites-shortcut");
  const viewTabs = document.querySelectorAll("#view-tabs .view-tab");

  if (favBadge) {
    favBadge.textContent = String(state.favorites.length);
    favBadge.hidden = state.favorites.length === 0;
  }

  if (recentBadge) {
    recentBadge.textContent = String(state.recent.length);
    recentBadge.hidden = state.recent.length === 0;
  }

  if (customBadge) {
    customBadge.textContent = String(state.customCombos.length);
    customBadge.hidden = state.customCombos.length === 0;
  }

  if (favShortcut) {
    const isFavView = state.activeView === "favorites";
    favShortcut.classList.toggle("is-active", isFavView);
    favShortcut.setAttribute("aria-pressed", String(isFavView));
  }

  viewTabs.forEach((tab) => {
    const isActive = tab.dataset.view === state.activeView;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  syncClearRecentControls(false);
}

/**
 * Toggle visibility of Clear Recent button and inline confirmation.
 */
function syncClearRecentControls(confirmOpen) {
  const controls = document.getElementById("clear-recent-controls");
  const clearBtn = document.getElementById("clear-recent-btn");
  const confirmBox = document.getElementById("clear-recent-confirm");

  if (!controls || !clearBtn || !confirmBox) {
    return;
  }

  const showControls = state.activeView === "recent" && state.recent.length > 0;
  controls.hidden = !showControls;
  clearBtn.hidden = !showControls || confirmOpen;
  confirmBox.hidden = !showControls || !confirmOpen;
}

/**
 * Switch between All, Favorites, and Recent views.
 */
function setActiveView(view) {
  if (state.activeView === view) {
    return;
  }
  state.activeView = view;
  syncNavigationUI();
  updateCombinationView();
}

/**
 * Toggle an expression ID in Favorites and persist to storage.
 */
async function toggleFavorite(id, favBtnEl) {
  const isAlreadyFav = state.favoriteSet.has(id);

  if (isAlreadyFav) {
    state.favoriteSet.delete(id);
    state.favorites = state.favorites.filter((favId) => favId !== id);
  } else {
    state.favoriteSet.add(id);
    state.favorites = [id, ...state.favorites];
  }

  if (favBtnEl) {
    const nowFav = state.favoriteSet.has(id);
    favBtnEl.classList.toggle("is-favorited", nowFav);
    favBtnEl.setAttribute("aria-pressed", String(nowFav));
    favBtnEl.title = nowFav ? "Remove from favorites" : "Add to favorites";
    favBtnEl.innerHTML = nowFav ? HEART_FILLED_SVG : HEART_OUTLINE_SVG;
  }

  syncNavigationUI();
  const saved = await writeStorage({ favorites: state.favorites });
  if (saved) {
    showToast(isAlreadyFav ? "Removed from favorites" : "Added to favorites");
  } else {
    showToast("Could not update favorites", "error");
  }

  if (state.activeView === "favorites") {
    updateCombinationView();
  }
}

/**
 * Record a successful copy/insertion in Recently Used (max 50 unique, newest first).
 */
async function recordRecentUsage(id) {
  const filtered = state.recent.filter((entry) => entry.id !== id);
  state.recent = [{ id, timestamp: Date.now() }, ...filtered].slice(0, MAX_RECENT_ITEMS);

  syncNavigationUI();
  await writeStorage({ recent: state.recent });

  if (state.activeView === "recent") {
    updateCombinationView();
  }
}

/**
 * Clear Recently Used history only, leaving Favorites untouched.
 */
async function clearRecentHistory() {
  state.recent = [];
  syncNavigationUI();
  await writeStorage({ recent: [] });
  updateCombinationView();
  showToast("Recent history cleared");
}

/**
 * Render category filter chips.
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
 * Lightweight deterministic English stemmer for offline search.
 */
function stemWord(word) {
  if (IRREGULAR_STEMS[word]) {
    return IRREGULAR_STEMS[word];
  }
  if (word.length <= 3) {
    return word;
  }
  if (word.endsWith("ies") && word.length > 4) {
    return `${word.slice(0, -3)}y`;
  }
  if (word.endsWith("ied") && word.length > 4) {
    return `${word.slice(0, -3)}y`;
  }
  if (word.endsWith("ing") && word.length > 5) {
    return word.slice(0, -3);
  }
  if (word.endsWith("ed") && word.length > 4) {
    return word.slice(0, -2);
  }
  if (word.endsWith("es") && word.length > 4) {
    return word.slice(0, -2);
  }
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 3) {
    return word.slice(0, -1);
  }
  return word;
}

/**
 * Tokenize a string into lowercase alphanumeric words.
 */
function tokenizeWords(text) {
  const cleaned = String(text || "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s]+/g, " ")
    .trim();
  if (!cleaned) {
    return [];
  }
  return cleaned.split(/\s+/).filter(Boolean);
}

/**
 * Build bidirectional synonym lookup keyed by stemmed word.
 */
function buildSynonymLookup() {
  const lookup = new Map();
  SYNONYM_GROUPS.forEach((group) => {
    const stems = group.map(stemWord);
    stems.forEach((stem) => {
      if (!lookup.has(stem)) {
        lookup.set(stem, new Set());
      }
      const target = lookup.get(stem);
      stems.forEach((other) => {
        if (other !== stem) {
          target.add(other);
        }
      });
    });
  });
  return lookup;
}

const SYNONYM_LOOKUP = buildSynonymLookup();

/**
 * Check if two words are within Levenshtein edit distance 1 (for minor typos).
 */
function isEditDistanceOne(a, b) {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > 1) {
    return false;
  }
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < lenA && j < lenB) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      edits += 1;
      if (edits > 1) {
        return false;
      }
      if (lenA > lenB) {
        i += 1;
      } else if (lenB > lenA) {
        j += 1;
      } else {
        i += 1;
        j += 1;
      }
    }
  }
  if (i < lenA || j < lenB) {
    edits += 1;
  }
  return edits === 1;
}

/**
 * Precompute search index for all combinations once at startup.
 */
function buildSearchIndex(combinations) {
  const index = new Map();

  combinations.forEach((item) => {
    const meaningLower = (item.meaning || "").toLowerCase();
    const keywordsList = Array.isArray(item.keywords) ? item.keywords : [];
    const keywordsLower = keywordsList.join(" ").toLowerCase();
    const categoryLower = (item.category || "").toLowerCase();

    const meaningWords = tokenizeWords(meaningLower);
    const keywordWords = tokenizeWords(keywordsLower);
    const categoryWords = tokenizeWords(categoryLower);

    index.set(item.id, {
      emojis: item.emojis || "",
      meaningLower,
      keywordsLower,
      categoryLower,
      meaningWordSet: new Set(meaningWords),
      keywordWordSet: new Set(keywordWords),
      categoryWordSet: new Set(categoryWords),
      meaningStemSet: new Set(meaningWords.map(stemWord)),
      keywordStemSet: new Set(keywordWords.map(stemWord)),
      categoryStemSet: new Set(categoryWords.map(stemWord)),
      allWords: Array.from(new Set([...meaningWords, ...keywordWords]))
    });
  });

  return index;
}

/**
 * Parse user query into normalized phrase, core tokens, stems, and concept expansions.
 */
function parseSearchQuery(rawQuery) {
  const normalized = rawQuery.trim().toLowerCase().replace(/\s+/g, " ");
  const rawWords = tokenizeWords(normalized);
  const filteredWords = rawWords.filter((w) => !SEARCH_STOP_WORDS.has(w));
  const coreWords = filteredWords.length > 0 ? filteredWords : rawWords;

  const extraTerms = [];
  PHRASE_CONCEPTS.forEach((entry) => {
    if (normalized.includes(entry.phrase)) {
      extraTerms.push(...entry.terms);
    }
  });

  const coreTokens = coreWords.map((word) => {
    const stem = stemWord(word);
    const synonyms = SYNONYM_LOOKUP.get(stem) || new Set();
    return { word, stem, synonyms };
  });

  const expansionStems = new Set(extraTerms.map(stemWord));

  return {
    normalized,
    coreTokens,
    expansionStems
  };
}

/**
 * Score a combination against a parsed search query. Returns { score, highlightTerms }.
 */
function scoreCombination(indexed, queryInfo) {
  if (!indexed) {
    return { score: 0, highlightTerms: [] };
  }

  const { normalized, coreTokens, expansionStems } = queryInfo;
  let score = 0;
  let matchedCoreCount = 0;
  const highlightTerms = new Set();

  if (indexed.emojis.includes(normalized)) {
    score += 110;
  }
  if (normalized.length >= 2 && indexed.meaningLower.includes(normalized)) {
    score += 120;
  } else if (normalized.length >= 2 && indexed.keywordsLower.includes(normalized)) {
    score += 90;
  }

  coreTokens.forEach(({ word, stem, synonyms }) => {
    let tokenScore = 0;

    if (indexed.meaningWordSet.has(word)) {
      tokenScore = Math.max(tokenScore, 44);
      highlightTerms.add(word);
    }
    if (indexed.keywordWordSet.has(word)) {
      tokenScore = tokenScore > 0 ? tokenScore + 8 : 36;
    }
    if (indexed.meaningStemSet.has(stem)) {
      tokenScore = Math.max(tokenScore, 26);
      highlightTerms.add(word);
      highlightTerms.add(stem);
    }
    if (indexed.keywordStemSet.has(stem)) {
      tokenScore = Math.max(tokenScore, 22);
    }

    if (tokenScore === 0 && word.length >= 3) {
      for (const candidate of indexed.allWords) {
        if (candidate.startsWith(word) || candidate.startsWith(stem)) {
          tokenScore = Math.max(tokenScore, 18);
          highlightTerms.add(candidate);
          break;
        }
      }
    }

    if (tokenScore === 0 && word.length >= 4) {
      for (const candidate of indexed.allWords) {
        if (isEditDistanceOne(word, candidate)) {
          tokenScore = Math.max(tokenScore, 14);
          highlightTerms.add(candidate);
          break;
        }
      }
    }

    if (tokenScore === 0 && synonyms.size > 0) {
      for (const synStem of synonyms) {
        if (indexed.meaningStemSet.has(synStem) || indexed.keywordStemSet.has(synStem)) {
          tokenScore = Math.max(tokenScore, 13);
          break;
        }
      }
    }

    if (indexed.categoryWordSet.has(word) || indexed.categoryStemSet.has(stem)) {
      tokenScore = Math.max(tokenScore, 11);
    }

    if (tokenScore > 0) {
      matchedCoreCount += 1;
      score += tokenScore;
    }
  });

  if (expansionStems.size > 0) {
    let conceptHits = 0;
    for (const cStem of expansionStems) {
      if (indexed.meaningStemSet.has(cStem) || indexed.keywordStemSet.has(cStem)) {
        conceptHits += 1;
      }
    }
    if (conceptHits > 0) {
      score += Math.min(28, conceptHits * 14);
    }
  }

  if (coreTokens.length > 1 && matchedCoreCount > 0) {
    score += Math.round((matchedCoreCount / coreTokens.length) * 30);
  }

  // Filter out weak single-generic-token noise when user wrote a multi-word phrase
  const minThreshold = coreTokens.length >= 3 ? 13 : 10;
  if (score < minThreshold) {
    return { score: 0, highlightTerms: [] };
  }

  return { score, highlightTerms: Array.from(highlightTerms) };
}

/**
 * Filter and rank combinations by active view, category, and smart search query.
 */
function getFilteredCombinations(
  combinations,
  activeView,
  activeCategory,
  searchQuery,
  favoriteSet,
  recentList,
  combinationById,
  searchIndex
) {
  let sourceList = [...(Array.isArray(combinations) ? combinations : state.combinations), ...state.customCombos];

  if (activeView === "favorites") {
    sourceList = sourceList.filter((item) => favoriteSet.has(item.id));
  } else if (activeView === "recent") {
    sourceList = recentList
      .map((entry) => combinationById.get(entry.id))
      .filter(Boolean);
  } else if (activeView === "custom") {
    sourceList = state.customCombos;
  }

  const categoryFiltered = sourceList.filter(
    (item) =>
      activeView === "custom" ||
      activeCategory === "All" ||
      (activeCategory === "Trending" && item.trending === true) ||
      item.category === activeCategory
  );

  const trimmed = searchQuery.trim();
  if (!trimmed) {
    return categoryFiltered.map((item) => ({ item, highlightTerms: [] }));
  }

  const queryInfo = parseSearchQuery(trimmed);
  const scored = [];

  categoryFiltered.forEach((item, originalOrder) => {
    const indexed = searchIndex.get(item.id);
    const { score, highlightTerms } = scoreCombination(indexed, queryInfo);
    if (score > 0) {
      scored.push({ item, score, originalOrder, highlightTerms });
    }
  });

  scored.sort((a, b) => b.score - a.score || a.originalOrder - b.originalOrder);
  return scored.map(({ item, highlightTerms }) => ({ item, highlightTerms }));
}

/**
 * Insert an emoji combination into the active WhatsApp Web chat composer.
 */
async function insertIntoWhatsApp(text) {
  if (typeof chrome === "undefined" || !chrome.tabs || typeof chrome.tabs.query !== "function") {
    return { ok: false, message: "WhatsApp insertion requires Chrome extension context" };
  }

  let targetTab = null;

  try {
    const activeTabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (
      activeTabs.length > 0 &&
      typeof activeTabs[0].url === "string" &&
      activeTabs[0].url.startsWith("https://web.whatsapp.com/")
    ) {
      targetTab = activeTabs[0];
    }

    if (!targetTab) {
      const whatsappTabs = await chrome.tabs.query({ url: "https://web.whatsapp.com/*" });
      if (whatsappTabs.length > 0) {
        targetTab = whatsappTabs.find((tab) => tab.active) || whatsappTabs[0];
      }
    }
  } catch (_err) {
    return { ok: false, message: "Could not access WhatsApp Web tab" };
  }

  if (!targetTab || typeof targetTab.id !== "number") {
    return { ok: false, message: "Open WhatsApp Web first" };
  }

  try {
    const response = await chrome.tabs.sendMessage(targetTab.id, {
      type: "INSERT_EMOJI",
      text
    });

    if (response && response.ok) {
      return { ok: true };
    }

    if (response && response.reason === "NO_ACTIVE_CHAT") {
      return { ok: false, message: "Select a chat in WhatsApp Web" };
    }

    return { ok: false, message: "Could not insert into WhatsApp Web" };
  } catch (_err) {
    return { ok: false, message: "Refresh WhatsApp Web tab and try again" };
  }
}

/**
 * Mark a card as inserted for visual confirmation.
 */
function indicateCardInserted(cardEl, insertBtnEl) {
  cardEl.classList.add("is-inserted");
  insertBtnEl.innerHTML = CHECK_ICON_SVG;
  insertBtnEl.setAttribute("aria-label", "Inserted");

  if (cardEl._insertTimer) {
    clearTimeout(cardEl._insertTimer);
  }

  cardEl._insertTimer = setTimeout(() => {
    cardEl.classList.remove("is-inserted");
    insertBtnEl.innerHTML = INSERT_ICON_SVG;
    insertBtnEl.setAttribute("aria-label", "Insert into WhatsApp Web");
  }, 1500);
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
 * Safely render text with highlighted search matches using DOM nodes.
 */
function renderHighlightedText(container, text, highlightTerms) {
  if (!Array.isArray(highlightTerms) || highlightTerms.length === 0) {
    container.textContent = text;
    return;
  }

  const escaped = highlightTerms
    .filter((t) => typeof t === "string" && t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (escaped.length === 0) {
    container.textContent = text;
    return;
  }

  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);

  parts.forEach((part, idx) => {
    if (!part) {
      return;
    }
    if (idx % 2 === 1) {
      const mark = document.createElement("mark");
      mark.className = "search-highlight";
      mark.textContent = part;
      container.appendChild(mark);
    } else {
      container.appendChild(document.createTextNode(part));
    }
  });
}

/**
 * Build a single combination card element with favorite toggle, copy, and insert buttons.
 */
function createCombinationCard(item, highlightTerms = []) {
  const card = document.createElement("article");
  card.className = "combination-card";
  card.setAttribute("role", "listitem");
  card.setAttribute("tabindex", "0");
  card.setAttribute("aria-label", `${item.title || item.meaning}: ${item.emojis}`);

  const content = document.createElement("div");
  content.className = "card-content";

  const emojis = document.createElement("div");
  emojis.className = "card-emojis";
  emojis.textContent = item.emojis;

  content.appendChild(emojis);

  if (item.title) {
    const titleEl = document.createElement("p");
    titleEl.className = "card-title";
    renderHighlightedText(titleEl, item.title, highlightTerms);
    content.appendChild(titleEl);
  }

  const meaning = document.createElement("p");
  meaning.className = "card-meaning";
  renderHighlightedText(meaning, item.meaning, highlightTerms);

  content.appendChild(meaning);

  let deleteConfirmEl = null;
  if (item.isCustom) {
    deleteConfirmEl = document.createElement("div");
    deleteConfirmEl.className = "card-delete-confirm";
    deleteConfirmEl.hidden = true;

    const confirmLabel = document.createElement("span");
    confirmLabel.className = "confirm-label";
    confirmLabel.textContent = "Delete combo?";

    const confirmDelBtn = document.createElement("button");
    confirmDelBtn.type = "button";
    confirmDelBtn.className = "confirm-btn is-danger";
    confirmDelBtn.textContent = "Delete";
    confirmDelBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteCustomCombo(item.id);
    });

    const cancelDelBtn = document.createElement("button");
    cancelDelBtn.type = "button";
    cancelDelBtn.className = "confirm-btn";
    cancelDelBtn.textContent = "Cancel";
    cancelDelBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteConfirmEl.hidden = true;
    });

    deleteConfirmEl.appendChild(confirmLabel);
    deleteConfirmEl.appendChild(confirmDelBtn);
    deleteConfirmEl.appendChild(cancelDelBtn);
    content.appendChild(deleteConfirmEl);
  }

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const isFav = state.favoriteSet.has(item.id);
  const favBtn = document.createElement("button");
  favBtn.type = "button";
  favBtn.className = "fav-btn";
  if (isFav) {
    favBtn.classList.add("is-favorited");
  }
  favBtn.setAttribute("aria-label", isFav ? `Remove ${item.meaning} from favorites` : `Favorite ${item.meaning}`);
  favBtn.setAttribute("aria-pressed", String(isFav));
  favBtn.title = isFav ? "Remove from favorites" : "Add to favorites";
  favBtn.innerHTML = isFav ? HEART_FILLED_SVG : HEART_OUTLINE_SVG;

  favBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleFavorite(item.id, favBtn);
  });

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
      showToast("Copied to clipboard", "success");
      await recordRecentUsage(item.id);
    } else {
      showToast("Could not copy", "error");
    }
  };

  copyBtn.addEventListener("click", handleCopy);
  card.addEventListener("click", handleCopy);
  card.addEventListener("keydown", (event) => {
    if (event.target === card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      handleCopy(event);
    }
  });

  const insertBtn = document.createElement("button");
  insertBtn.type = "button";
  insertBtn.className = "insert-btn";
  insertBtn.setAttribute("aria-label", `Insert ${item.meaning} into WhatsApp Web`);
  insertBtn.title = "Insert into WhatsApp Web";
  insertBtn.innerHTML = INSERT_ICON_SVG;

  insertBtn.addEventListener("click", async (event) => {
    event.stopPropagation();
    const result = await insertIntoWhatsApp(item.emojis);
    if (result.ok) {
      indicateCardInserted(card, insertBtn);
      showToast("Inserted into WhatsApp", "success");
      await recordRecentUsage(item.id);
    } else {
      showToast(result.message, "error");
    }
  });

  actions.appendChild(favBtn);
  actions.appendChild(copyBtn);
  actions.appendChild(insertBtn);

  if (item.isCustom) {
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "edit-btn";
    editBtn.setAttribute("aria-label", `Edit ${item.title || item.meaning}`);
    editBtn.title = "Edit combo";
    editBtn.innerHTML = EDIT_ICON_SVG;
    editBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      openComboModal(item);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.setAttribute("aria-label", `Delete ${item.title || item.meaning}`);
    deleteBtn.title = "Delete combo";
    deleteBtn.innerHTML = DELETE_ICON_SVG;
    deleteBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      if (deleteConfirmEl) {
        deleteConfirmEl.hidden = !deleteConfirmEl.hidden;
      }
    });

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
  }

  card.appendChild(content);
  card.appendChild(actions);

  return card;
}

/**
 * Render clickable alternative search suggestion chips in the empty state.
 */
function renderEmptySuggestions(container) {
  if (!container) {
    return;
  }
  container.innerHTML = "";

  if (!state.searchQuery.trim()) {
    container.hidden = true;
    return;
  }

  container.hidden = false;
  const fragment = document.createDocumentFragment();
  SUGGESTION_TERMS.forEach((term) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "suggestion-chip";
    btn.textContent = term;
    btn.addEventListener("click", () => {
      const searchInput = document.getElementById("search-input");
      const searchClear = document.getElementById("search-clear");
      const searchShortcut = document.getElementById("search-shortcut");
      state.searchQuery = term;
      if (searchInput) {
        searchInput.value = term;
        searchInput.focus();
      }
      if (searchClear) searchClear.hidden = false;
      if (searchShortcut) searchShortcut.hidden = true;
      updateCombinationView();
    });
    fragment.appendChild(btn);
  });
  container.appendChild(fragment);
}

/**
 * Render the filtered list of combination cards and contextual empty state.
 */
function renderCombinations(results) {
  const gridEl = document.getElementById("combination-grid");
  const emptyEl = document.getElementById("empty-state");
  const emptyIconEl = document.getElementById("empty-icon");
  const emptyTitleEl = document.getElementById("empty-title");
  const emptyCopyEl = document.getElementById("empty-copy");
  const resetBtn = document.getElementById("empty-reset-btn");
  const suggestionsEl = document.getElementById("empty-suggestions");
  const emptyCreateBtn = document.getElementById("empty-create-btn");
  const countEl = document.getElementById("results-count");

  if (!gridEl || !emptyEl || !countEl) {
    return;
  }

  gridEl.innerHTML = "";
  const label = results.length === 1 ? "expression" : "expressions";
  countEl.textContent = `${results.length} ${label}`;

  if (results.length === 0) {
    emptyEl.hidden = false;

    if (state.activeView === "favorites" && state.favorites.length === 0) {
      if (emptyIconEl) emptyIconEl.textContent = "♡";
      if (emptyTitleEl) emptyTitleEl.textContent = "No favorites yet";
      if (emptyCopyEl) emptyCopyEl.textContent = "Tap the heart on any expression to save it here.";
      if (resetBtn) resetBtn.hidden = true;
      if (suggestionsEl) suggestionsEl.hidden = true;
      if (emptyCreateBtn) emptyCreateBtn.hidden = true;
    } else if (state.activeView === "recent" && state.recent.length === 0) {
      if (emptyIconEl) emptyIconEl.textContent = "🕒";
      if (emptyTitleEl) emptyTitleEl.textContent = "No recently used combinations yet";
      if (emptyCopyEl) emptyCopyEl.textContent = "Copy or insert any expression and your latest 50 will appear here.";
      if (resetBtn) resetBtn.hidden = true;
      if (suggestionsEl) suggestionsEl.hidden = true;
      if (emptyCreateBtn) emptyCreateBtn.hidden = true;
    } else if (state.activeView === "custom" && state.customCombos.length === 0) {
      if (emptyIconEl) emptyIconEl.textContent = "✨";
      if (emptyTitleEl) emptyTitleEl.textContent = "No custom combos yet";
      if (emptyCopyEl) emptyCopyEl.textContent = "Build your own emoji combinations with the emoji picker.";
      if (resetBtn) resetBtn.hidden = true;
      if (suggestionsEl) suggestionsEl.hidden = true;
      if (emptyCreateBtn) emptyCreateBtn.hidden = false;
    } else {
      if (emptyIconEl) emptyIconEl.textContent = "🔍";
      if (emptyTitleEl) emptyTitleEl.textContent = "No matching expressions";
      if (emptyCopyEl) emptyCopyEl.textContent = "Try another keyword, switch category, or pick a suggestion:";
      if (resetBtn) resetBtn.hidden = state.activeCategory === "All";
      if (emptyCreateBtn) emptyCreateBtn.hidden = true;
      renderEmptySuggestions(suggestionsEl);
    }
    return;
  }

  emptyEl.hidden = true;
  const fragment = document.createDocumentFragment();
  results.forEach(({ item, highlightTerms }) => {
    fragment.appendChild(createCombinationCard(item, highlightTerms));
  });
  gridEl.appendChild(fragment);
}

/**
 * Recompute filtered combinations and re-render the list.
 */
function updateCombinationView() {
  const filtered = getFilteredCombinations(
    state.combinations,
    state.activeView,
    state.activeCategory,
    state.searchQuery,
    state.favoriteSet,
    state.recent,
    state.combinationById,
    state.searchIndex
  );
  renderCombinations(filtered);
}

/**
 * Wire up view tabs, search input, Clear Recent confirmation, and header actions.
 */
function bindEvents() {
  const searchInput = document.getElementById("search-input");
  const searchClear = document.getElementById("search-clear");
  const searchShortcut = document.getElementById("search-shortcut");
  const emptyResetBtn = document.getElementById("empty-reset-btn");
  const favoritesBtn = document.getElementById("favorites-shortcut");
  const settingsBtn = document.getElementById("settings-btn");
  const viewTabs = document.querySelectorAll("#view-tabs .view-tab");
  const clearRecentBtn = document.getElementById("clear-recent-btn");
  const confirmClearBtn = document.getElementById("confirm-clear-recent");
  const cancelClearBtn = document.getElementById("cancel-clear-recent");

  const categoryList = document.getElementById("category-list");
  if (categoryList) {
    categoryList.addEventListener(
      "wheel",
      (event) => {
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          event.preventDefault();
          categoryList.scrollLeft += event.deltaY;
        }
      },
      { passive: false }
    );
  }

  viewTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveView(tab.dataset.view || "all");
    });
  });

  if (favoritesBtn) {
    favoritesBtn.addEventListener("click", () => {
      setActiveView(state.activeView === "favorites" ? "all" : "favorites");
    });
  }

  if (clearRecentBtn) {
    clearRecentBtn.addEventListener("click", () => {
      syncClearRecentControls(true);
    });
  }

  if (cancelClearBtn) {
    cancelClearBtn.addEventListener("click", () => {
      syncClearRecentControls(false);
    });
  }

  if (confirmClearBtn) {
    confirmClearBtn.addEventListener("click", () => {
      clearRecentHistory();
    });
  }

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
      const modal = document.getElementById("combo-modal");
      const modalOpen = modal && !modal.hidden;

      if (event.key === "Escape" && modalOpen) {
        event.preventDefault();
        closeComboModal();
        const createBtnEl = document.getElementById("create-combo-btn");
        if (createBtnEl) createBtnEl.focus();
        return;
      }

      if (modalOpen) {
        return;
      }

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

  if (settingsBtn) {
    settingsBtn.addEventListener("click", () => {
      showToast("Settings coming soon");
    });
  }

  const createBtn = document.getElementById("create-combo-btn");
  const emptyCreateBtn = document.getElementById("empty-create-btn");
  const modalCloseBtn = document.getElementById("combo-modal-close");
  const modalCancelBtn = document.getElementById("combo-modal-cancel");
  const modalSaveBtn = document.getElementById("combo-modal-save");
  const emojiSearchInput = document.getElementById("emoji-search-input");
  const moveLeftBtn = document.getElementById("builder-move-left");
  const moveRightBtn = document.getElementById("builder-move-right");
  const clearSeqBtn = document.getElementById("builder-clear-seq");
  const toneButtons = document.querySelectorAll("#skin-tone-bar .tone-dot");

  if (createBtn) {
    createBtn.addEventListener("click", () => openComboModal(null));
  }
  if (emptyCreateBtn) {
    emptyCreateBtn.addEventListener("click", () => openComboModal(null));
  }
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeComboModal);
  }
  if (modalCancelBtn) {
    modalCancelBtn.addEventListener("click", closeComboModal);
  }
  if (modalSaveBtn) {
    modalSaveBtn.addEventListener("click", saveComboFromModal);
  }
  if (emojiSearchInput) {
    emojiSearchInput.addEventListener("input", () => {
      builderState.pickerQuery = emojiSearchInput.value;
      renderEmojiPickerGrid();
    });
  }
  if (moveLeftBtn) {
    moveLeftBtn.addEventListener("click", () => moveSelectedToken(-1));
  }
  if (moveRightBtn) {
    moveRightBtn.addEventListener("click", () => moveSelectedToken(1));
  }
  if (clearSeqBtn) {
    clearSeqBtn.addEventListener("click", () => {
      builderState.tokens = [];
      builderState.selectedIndex = -1;
      renderBuilderSequence();
    });
  }
  toneButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      builderState.skinTone = btn.dataset.tone || "";
      toneButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderEmojiPickerGrid();
    });
  });
}

/**
 * Apply Fitzpatrick skin-tone modifier to compatible Unicode emoji sequences.
 */
function applySkinTone(emojiChar, tone, supportsTone) {
  if (!tone || !supportsTone) {
    return emojiChar;
  }
  if (emojiChar.includes("\u200D")) {
    const parts = emojiChar.split("\u200D");
    const base = parts[0].replace(/\uFE0F/g, "");
    return [base + tone, ...parts.slice(1)].join("\u200D");
  }
  return `${emojiChar.replace(/\uFE0F/g, "")}${tone}`;
}

/**
 * Split an emoji string into grapheme clusters for editing.
 */
function splitEmojiGraphemes(text) {
  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment).filter(
      (g) => g.trim().length > 0
    );
  }
  return Array.from(text).filter((g) => g.trim().length > 0);
}

/**
 * Normalize persisted custom combos into clean objects.
 */
function normalizeCustomCombos(raw) {
  if (!Array.isArray(raw)) {
    return [];
  }
  const seen = new Set();
  const list = [];
  raw.forEach((item) => {
    if (
      item &&
      typeof item.id === "string" &&
      item.id.length > 0 &&
      typeof item.emojis === "string" &&
      item.emojis.length > 0 &&
      !seen.has(item.id)
    ) {
      seen.add(item.id);
      list.push({
        id: item.id,
        emojis: item.emojis,
        title: typeof item.title === "string" ? item.title : "",
        meaning: typeof item.meaning === "string" ? item.meaning : "",
        category: "My Combos",
        keywords: Array.isArray(item.keywords) ? item.keywords : [],
        isCustom: true,
        createdAt: item.createdAt || Date.now(),
        updatedAt: item.updatedAt || Date.now()
      });
    }
  });
  return list;
}

/**
 * Rebuild combined ID lookup and search index across built-in and custom combos.
 */
function rebuildCombinedLookup() {
  const all = [...state.combinations, ...state.customCombos];
  state.combinationById = new Map(all.map((item) => [item.id, item]));
  state.searchIndex = buildSearchIndex(all);
}

/**
 * Open the Create/Edit Combo modal.
 */
function openComboModal(existingCombo) {
  const modal = document.getElementById("combo-modal");
  const modalTitle = document.getElementById("combo-modal-title");
  const titleInput = document.getElementById("combo-title-input");
  const descInput = document.getElementById("combo-desc-input");
  const emojiSearchInput = document.getElementById("emoji-search-input");
  const errorEl = document.getElementById("combo-modal-error");

  if (!modal) {
    return;
  }

  builderState.editingId = existingCombo ? existingCombo.id : null;
  builderState.tokens = existingCombo ? splitEmojiGraphemes(existingCombo.emojis) : [];
  builderState.selectedIndex = builderState.tokens.length > 0 ? builderState.tokens.length - 1 : -1;
  builderState.pickerQuery = "";
  if (!builderState.pickerCategory && state.emojiPickerData.length > 0) {
    builderState.pickerCategory = state.emojiPickerData[0].category;
  }

  if (modalTitle) {
    modalTitle.textContent = existingCombo ? "Edit Combo" : "Create Combo";
  }
  if (titleInput) {
    titleInput.value = existingCombo ? existingCombo.title || "" : "";
  }
  if (descInput) {
    descInput.value = existingCombo ? existingCombo.meaning || "" : "";
  }
  if (emojiSearchInput) {
    emojiSearchInput.value = "";
  }
  if (errorEl) {
    errorEl.hidden = true;
  }

  renderBuilderSequence();
  renderEmojiPickerCategories();
  renderEmojiPickerGrid();
  modal.hidden = false;
}

/**
 * Close the Create/Edit Combo modal.
 */
function closeComboModal() {
  const modal = document.getElementById("combo-modal");
  if (modal) {
    modal.hidden = true;
  }
}

/**
 * Render the live emoji sequence preview and interactive removable/reorderable tokens.
 */
function renderBuilderSequence() {
  const previewEl = document.getElementById("builder-preview");
  const tokensEl = document.getElementById("builder-tokens");
  const moveLeftBtn = document.getElementById("builder-move-left");
  const moveRightBtn = document.getElementById("builder-move-right");
  const clearBtn = document.getElementById("builder-clear-seq");

  if (!previewEl || !tokensEl) {
    return;
  }

  const combined = builderState.tokens.join("");
  if (combined.length === 0) {
    previewEl.textContent = "Pick emojis below to build your combo...";
    previewEl.classList.add("is-placeholder");
  } else {
    previewEl.textContent = combined;
    previewEl.classList.remove("is-placeholder");
  }

  tokensEl.innerHTML = "";
  const fragment = document.createDocumentFragment();

  builderState.tokens.forEach((emojiChar, idx) => {
    const token = document.createElement("span");
    token.className = "builder-token";
    if (idx === builderState.selectedIndex) {
      token.classList.add("is-selected");
    }
    token.textContent = emojiChar;
    token.title = "Click to select for reordering";
    token.addEventListener("click", () => {
      builderState.selectedIndex = idx;
      renderBuilderSequence();
    });

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "token-remove";
    removeBtn.setAttribute("aria-label", `Remove ${emojiChar}`);
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      builderState.tokens.splice(idx, 1);
      if (builderState.selectedIndex >= builderState.tokens.length) {
        builderState.selectedIndex = builderState.tokens.length - 1;
      }
      renderBuilderSequence();
    });

    token.appendChild(removeBtn);
    fragment.appendChild(token);
  });

  tokensEl.appendChild(fragment);

  const hasTokens = builderState.tokens.length > 0;
  const sel = builderState.selectedIndex;
  if (moveLeftBtn) moveLeftBtn.disabled = !hasTokens || sel <= 0;
  if (moveRightBtn) moveRightBtn.disabled = !hasTokens || sel < 0 || sel >= builderState.tokens.length - 1;
  if (clearBtn) clearBtn.disabled = !hasTokens;
}

/**
 * Move the currently selected emoji token left (-1) or right (+1).
 */
function moveSelectedToken(delta) {
  const idx = builderState.selectedIndex;
  const next = idx + delta;
  if (idx < 0 || next < 0 || next >= builderState.tokens.length) {
    return;
  }
  const temp = builderState.tokens[idx];
  builderState.tokens[idx] = builderState.tokens[next];
  builderState.tokens[next] = temp;
  builderState.selectedIndex = next;
  renderBuilderSequence();
}

/**
 * Render category chips inside the Emoji Picker.
 */
function renderEmojiPickerCategories() {
  const container = document.getElementById("picker-cats");
  if (!container) {
    return;
  }
  container.innerHTML = "";
  const fragment = document.createDocumentFragment();

  state.emojiPickerData.forEach((group) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "picker-cat-chip";
    btn.textContent = group.category;
    if (group.category === builderState.pickerCategory) {
      btn.classList.add("is-active");
    }
    btn.addEventListener("click", () => {
      builderState.pickerCategory = group.category;
      renderEmojiPickerCategories();
      renderEmojiPickerGrid();
    });
    fragment.appendChild(btn);
  });

  container.appendChild(fragment);
}

/**
 * Render selectable emojis in the Emoji Picker grid.
 */
function renderEmojiPickerGrid() {
  const grid = document.getElementById("picker-grid");
  if (!grid) {
    return;
  }
  grid.innerHTML = "";

  const query = builderState.pickerQuery.trim().toLowerCase();
  let items = [];

  if (query) {
    state.emojiPickerData.forEach((group) => {
      group.emojis.forEach((e) => {
        if (e.name.toLowerCase().includes(query) || e.char.includes(query)) {
          items.push(e);
        }
      });
    });
  } else {
    const activeGroup = state.emojiPickerData.find(
      (g) => g.category === builderState.pickerCategory
    );
    items = activeGroup ? activeGroup.emojis : [];
  }

  const fragment = document.createDocumentFragment();
  items.forEach((entry) => {
    const displayChar = applySkinTone(entry.char, builderState.skinTone, entry.skintone);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "picker-emoji-btn";
    btn.textContent = displayChar;
    btn.title = entry.name;
    btn.setAttribute("aria-label", `Add ${entry.name}`);
    btn.addEventListener("click", () => {
      builderState.tokens.push(displayChar);
      builderState.selectedIndex = builderState.tokens.length - 1;
      renderBuilderSequence();
    });
    fragment.appendChild(btn);
  });

  grid.appendChild(fragment);
}

/**
 * Validate and save a newly created or edited custom combo to storage.
 */
async function saveComboFromModal() {
  const titleInput = document.getElementById("combo-title-input");
  const descInput = document.getElementById("combo-desc-input");
  const errorEl = document.getElementById("combo-modal-error");

  const emojis = builderState.tokens.join("").trim();
  const title = titleInput ? titleInput.value.trim() : "";
  const meaning = descInput ? descInput.value.trim() : "";

  if (!emojis) {
    if (errorEl) {
      errorEl.textContent = "Pick at least one emoji";
      errorEl.hidden = false;
    }
    return;
  }

  if (!title || !meaning) {
    if (errorEl) {
      errorEl.textContent = "Enter both a title and description";
      errorEl.hidden = false;
    }
    return;
  }

  const keywords = Array.from(
    new Set([...tokenizeWords(title), ...tokenizeWords(meaning)])
  );
  const now = Date.now();

  if (builderState.editingId) {
    state.customCombos = state.customCombos.map((item) =>
      item.id === builderState.editingId
        ? { ...item, emojis, title, meaning, keywords, updatedAt: now }
        : item
    );
    showToast("Combo updated", "success");
  } else {
    const newId = `custom-${now}-${Math.random().toString(36).slice(2, 6)}`;
    const newCombo = {
      id: newId,
      emojis,
      title,
      meaning,
      category: "My Combos",
      keywords,
      isCustom: true,
      createdAt: now,
      updatedAt: now
    };
    state.customCombos = [newCombo, ...state.customCombos];
    showToast("Custom combo saved", "success");
  }

  rebuildCombinedLookup();
  await writeStorage({ customCombos: state.customCombos });

  closeComboModal();
  state.activeView = "custom";
  syncNavigationUI();
  updateCombinationView();
}

/**
 * Delete a custom combination without affecting built-in combos, Favorites, or Recent.
 */
async function deleteCustomCombo(id) {
  state.customCombos = state.customCombos.filter((item) => item.id !== id);
  rebuildCombinedLookup();
  await writeStorage({ customCombos: state.customCombos });
  syncNavigationUI();
  updateCombinationView();
  showToast("Combo deleted", "success");
}

/**
 * Initialize popup data, persisted Favorites/Recent/Custom state, and UI.
 */
async function initPopup() {
  bindEvents();

  try {
    const [categories, combinations, pickerData, stored] = await Promise.all([
      loadJson("data/categories.json"),
      loadJson("data/combinations.json"),
      loadJson("data/emoji-picker.json"),
      readStorage(["favorites", "recent", "customCombos"])
    ]);

    state.categories = categories;
    state.combinations = combinations;
    state.emojiPickerData = Array.isArray(pickerData) ? pickerData : [];
    state.customCombos = normalizeCustomCombos(stored.customCombos);
    rebuildCombinedLookup();

    state.favorites = normalizeFavorites(stored.favorites);
    state.favoriteSet = new Set(state.favorites);
    state.recent = normalizeRecent(stored.recent);

    renderCategories(state.categories, state.activeCategory);
    syncNavigationUI();
    updateCombinationView();
  } catch (_error) {
    const countEl = document.getElementById("results-count");
    if (countEl) {
      countEl.textContent = "Unable to load expressions";
    }
  }
}

document.addEventListener("DOMContentLoaded", initPopup);
