import { updateIcon } from "./utils.js";

// Show whether the loaded page has a saved script. content.js injects it and
// reports the outcome (see the onMessage listener below), so a stored script
// does not set the icon here: it would turn green without anything injected.
browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete") {
    const url = tab.url;
    if (!url.startsWith("http") && !url.startsWith("https")) {
      return; // Ignore special pages like about:newtab
    }

    const result = await browser.storage.local.get(url);
    if (!result[url]) {
      updateIcon(tabId, "no-script");
    }
  }
});

// The icon for a stored script is what content.js reports for its own
// injection. It runs in the top frame only, so other frames are ignored.
browser.runtime.onMessage.addListener((message, sender) => {
  if (
    message?.type === "injection-result" &&
    (message.status === "active" || message.status === "error") &&
    sender.tab &&
    sender.frameId === 0
  ) {
    updateIcon(sender.tab.id, message.status);
  }
});
