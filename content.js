// Declared with run_at "document_end": the DOM is ready, and DOMContentLoaded
// may already have fired, so run right away instead of waiting for it.
// When a script is stored, the outcome is reported to background.js, which sets
// the icon: "active" once the script element was appended, "error" if reading
// the storage or appending it threw.
function reportResult(status) {
  browser.runtime
    .sendMessage({ type: "injection-result", status })
    .catch((e) => {
      console.debug(`Could not report the injection result: ${e}`);
    });
}

browser.storage.local
  .get(window.location.href)
  .then((result) => {
    const script = result[window.location.href];
    if (script) {
      const existingScript = document.getElementById("injectedScript");
      if (existingScript) existingScript.remove();

      const scriptElement = document.createElement("script");
      scriptElement.id = "injectedScript";
      scriptElement.textContent = script;
      document.body.appendChild(scriptElement);
      reportResult("active");
    }
  })
  .catch((e) => {
    console.debug(`Could not inject the stored script: ${e}`);
    reportResult("error");
  });
