import { updateIcon } from "./utils.js";

// Show whether the loaded page has a saved script. content.js injects it.
browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete") {
    const url = tab.url;
    if (!url.startsWith("http") && !url.startsWith("https")) {
      return; // Ignore special pages like about:newtab
    }

    const result = await browser.storage.local.get(url);
    updateIcon(tabId, result[url] ? "active" : "no-script");
  }
});
