document.addEventListener("DOMContentLoaded", async () => {
  const editorElement = document.getElementById("scriptEditor");
  const lineNumbersElement = document.getElementById("line-numbers");

  // Load the utility functions from utils.js
  const { updateIcon, injectScript } = await import("./utils.js");

  // Function to update line numbers
  const updateLineNumbers = () => {
    const lines = editorElement.value.split("\n").length;
    lineNumbersElement.innerHTML = "";
    for (let i = 1; i <= lines; i++) {
      const lineNumber = document.createElement("span");
      lineNumber.textContent = i;
      lineNumbersElement.appendChild(lineNumber);
    }
  };

  // Update line numbers on input
  editorElement.addEventListener("input", updateLineNumbers);

  // Sync scroll position between textarea and line numbers
  editorElement.addEventListener("scroll", () => {
    lineNumbersElement.scrollTop = editorElement.scrollTop;
  });

  // Get the current active tab
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  const activeTab = tabs[0];
  const url = activeTab.url;

  console.log("Active tab URL:", url);

  // Load the script for the current active tab
  const result = await browser.storage.local.get(url);
  const script = result[url] || "";
  editorElement.value = script;

  console.log("Loaded script from localStorage:", script);

  // Initial update of line numbers
  updateLineNumbers();

  // Without a stored script the icon is "no-script". With one, the icon is
  // left alone: it is whatever the content script's report after the page load,
  // an injection or popup opening set (possibly "error"), which the popup cannot
  // read, so setting "active" here could hide a failure. The content script runs
  // on every page matched by <all_urls>, also non-http(s) ones such as file:.
  if (!script) {
    updateIcon(activeTab.id, "no-script");
  }

  // Focus the textarea input
  editorElement.focus();

  // Save the script, inject it, and update the icon when the textarea loses focus
  editorElement.addEventListener("blur", async (event) => {
    const newScript = editorElement.value;

    console.log("Script on blur:", newScript);

    await browser.storage.local.set({ [url]: newScript });

    // Inject the updated script into the current page
    if (newScript) {
      injectScript(activeTab.id, url, newScript);
    } else {
      updateIcon(activeTab.id, "no-script");
    }
  });

  // Apply theme-based styling
  const applyTheme = () => {
    const isDarkMode = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    if (isDarkMode) {
      document.body.classList.add("dark-mode");
      editorElement.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
      editorElement.classList.remove("dark-mode");
    }
  };

  // Listen for theme changes
  window.matchMedia("(prefers-color-scheme: dark)").addListener(applyTheme);
  applyTheme();
});
