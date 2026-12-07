"use strict";

/**
 * Phase 1 content script foundation for WhatsApp Web (https://web.whatsapp.com/*).
 * Message insertion and composer integration will be added in a later phase.
 */
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message && message.type === "PING") {
    sendResponse({
      ok: true,
      source: "whatsapp-content-script",
      url: window.location.origin
    });
  }
});
