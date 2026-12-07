"use strict";

/**
 * Locate the active WhatsApp Web chat message composer without relying on fragile CSS classes.
 * Scoped to `#main footer` so the sidebar chat-search box is never targeted.
 */
function findActiveComposer() {
  const mainPane = document.getElementById("main");
  if (!mainPane) {
    return null;
  }

  const footer = mainPane.querySelector("footer");
  if (!footer) {
    return null;
  }

  const candidates = footer.querySelectorAll(
    '[contenteditable="true"][role="textbox"], [contenteditable="true"][data-lexical-editor="true"], [contenteditable="true"]'
  );

  for (const el of candidates) {
    if (el.getAttribute("aria-disabled") === "true") {
      continue;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }

  return null;
}

/**
 * Determine whether a space should be prepended before inserting new text.
 */
function shouldPrependSpace(existingText) {
  if (!existingText) {
    return false;
  }
  const cleaned = existingText.replace(/\u200B/g, "");
  if (cleaned.trim().length === 0) {
    return false;
  }
  return !/\s$/.test(cleaned);
}

/**
 * Move the selection caret to the end of the composer element.
 */
function moveCaretToEnd(element) {
  const selection = window.getSelection();
  if (!selection) {
    return;
  }
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

/**
 * Insert text into the active WhatsApp Web composer without sending the message.
 */
function insertTextIntoComposer(emojiText) {
  if (typeof emojiText !== "string" || emojiText.length === 0) {
    return { ok: false, reason: "EMPTY_TEXT" };
  }

  const composer = findActiveComposer();
  if (!composer) {
    return { ok: false, reason: "NO_ACTIVE_CHAT" };
  }

  composer.focus();
  moveCaretToEnd(composer);

  const currentText = composer.textContent || "";
  const textToInsert = shouldPrependSpace(currentText) ? ` ${emojiText}` : emojiText;

  let inserted = false;
  try {
    inserted = document.execCommand("insertText", false, textToInsert);
  } catch (_err) {
    inserted = false;
  }

  if (!inserted) {
    const beforeInput = new InputEvent("beforeinput", {
      inputType: "insertText",
      data: textToInsert,
      bubbles: true,
      cancelable: true
    });
    composer.dispatchEvent(beforeInput);

    if (composer.textContent === currentText) {
      composer.textContent = currentText + textToInsert;
      moveCaretToEnd(composer);
      composer.dispatchEvent(
        new InputEvent("input", {
          inputType: "insertText",
          data: textToInsert,
          bubbles: true
        })
      );
    }
  }

  return { ok: true };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message.type !== "string") {
    return;
  }

  if (message.type === "PING") {
    sendResponse({
      ok: true,
      source: "whatsapp-content-script",
      hasActiveComposer: Boolean(findActiveComposer())
    });
    return;
  }

  if (message.type === "INSERT_EMOJI") {
    const result = insertTextIntoComposer(message.text);
    sendResponse(result);
  }
});
