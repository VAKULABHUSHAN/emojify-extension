"use strict";

const DEFAULT_STORAGE_STATE = {
  favorites: [],
  recent: [],
  customCombos: []
};

/**
 * Initialize default local storage keys on install or update.
 */
chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get([
    "favorites",
    "recent",
    "customCombos",
    "initializedAt"
  ]);

  const updates = {};

  if (!Array.isArray(existing.favorites)) {
    updates.favorites = DEFAULT_STORAGE_STATE.favorites;
  }

  if (!Array.isArray(existing.recent)) {
    updates.recent = DEFAULT_STORAGE_STATE.recent;
  }

  if (!Array.isArray(existing.customCombos)) {
    updates.customCombos = DEFAULT_STORAGE_STATE.customCombos;
  }

  if (!existing.initializedAt) {
    updates.initializedAt = new Date().toISOString();
  }

  if (Object.keys(updates).length > 0) {
    await chrome.storage.local.set(updates);
  }
});

/**
 * Basic message router placeholder for future extension phases.
 */
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message && message.type === "PING") {
    sendResponse({ ok: true, source: "service-worker" });
  }
});
