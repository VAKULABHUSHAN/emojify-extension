# Emojify — Chrome Web Store Listing & Privacy Disclosure

## Store Metadata
- **Name:** Emojify
- **Version:** 1.10.0
- **Category:** Communication
- **Short Description (124 chars):**
  Express beyond words. Browse 540+ creative emoji combinations, smart-search by mood, and insert straight into WhatsApp Web.

## Detailed Description
Emojify brings 540+ expressive emoji combinations to your browser in a sleek dark liquid-glass popup designed for fast, effortless messaging on WhatsApp Web and beyond.

**Key Features:**
- **540+ Curated Emoji Combinations:** Organized across 14 categories including Trending, Funny, Reactions, Love, Savage, Mini Stories, Emotional, Gaming, Developer Life, Work & Study, Food & Cravings, Party & Vibes, Travel & Outdoors, and Random & Misc.
- **Smart Context-Aware Search:** Search naturally by mood, situation, synonyms, or keywords (e.g., *"Monday office mood"*, *"I won the game"*, *"exam"*) — 100% offline and instant.
- **Direct WhatsApp Web Insertion:** Insert any combination directly into your active WhatsApp Web chat composer while preserving existing text (never auto-sends).
- **One-Click Copy:** Copy any expression to your clipboard with instant visual confirmation.
- **Favorites & Recently Used:** Save your go-to combinations with a heart and quickly revisit your latest 50 used expressions.
- **Custom Combos & Emoji Picker:** Build, edit, and delete your own emoji combinations with a categorized emoji picker, search, skin-tone modifiers, and sequence reordering.
- **Dark Liquid-Glass UI:** Frosted-glass surfaces, keyboard navigation (`/` or `Ctrl+K` to search, `Esc` to clear/close), and `prefers-reduced-motion` support.

---

## Privacy Disclosure
- **Data Stored Locally (`chrome.storage.local`):**
  - `favorites`: Array of favorited combination IDs.
  - `recent`: Up to 50 recently copied/inserted combination IDs with timestamps.
  - `customCombos`: User-created custom emoji sequences, titles, descriptions, and timestamps.
  - `initializedAt`: ISO timestamp of initial extension setup.
- **Data Accessed on WhatsApp Web (`https://web.whatsapp.com/*`):**
  - On user-triggered Insert only, the content script locates the active chat's message composer (`#main footer [contenteditable="true"]`), checks trailing whitespace to format spacing, and inserts the selected emoji string at the caret. No messages, contacts, or chat histories are read, stored, or transmitted.
- **Network & External Services:**
  - **None.** Emojify operates 100% offline. No user data leaves the device, and no analytics, tracking, or external APIs are used.
- **Permissions Justification:**
  - `storage`: Required to persist Favorites, Recently Used history, and Custom Combos locally.
  - `host_permissions` (`https://web.whatsapp.com/*`): Required to detect an open WhatsApp Web tab and insert selected emoji combinations into the active chat composer.
