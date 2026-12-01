/* NEXORA application bootstrap.
   Loads the document shell first, then the existing feature modules in a
   deterministic classic-script order so legacy shared globals remain intact.
   Feature code can migrate to ES modules incrementally without breaking data. */
const SHELL_PARTS = [
  "./pages/shell-top.html",
  "./pages/features/personal-growth.html",
  "./pages/features/flow-wellbeing.html",
  "./pages/features/community-insights.html",
  "./pages/shell-bottom.html"
];
const FEATURE_SCRIPTS = [
  "./assets/nexora-core.js",
  "./assets/nexora-syllabus.js",
  "./assets/nexora-navigation.js",
  "./assets/nexora-tracking.js",
  "./assets/nexora-discipline.js",
  "./assets/nexora-study.js",
  "./assets/nexora-wellness.js",
  "./assets/nexora-flow.js",
  "./assets/nexora-hydration.js",
  "./assets/nexora-community.js",
  "./assets/nexora-insights.js",
  "./assets/nexora-auth.js",
  "./assets/nexora-account.js",
  "./assets/nexora-backup.js",
  "./assets/nexora-nova.js",
  "./assets/nexora-init.js",
  "./assets/nexora-polish.js",
  "./assets/nexora-quiz-v2.js",
  "./assets/nexora-redesign.js",
  "./assets/nexora-evergreen.js",
  "./assets/nexora-inline-extracted.js"
];

function showBootError(message) {
  document.body.innerHTML = `<main class="nx-boot-error"><h1>NEXORA could not start</h1><p>${message}</p><p>Your locally saved data has not been changed. Reload the page or check your connection.</p></main>`;
}

function loadClassicScript(path) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = new URL(path, document.baseURI).href;
    script.async = false;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Unable to load ${path}`));
    document.body.appendChild(script);
  });
}

(async () => {
try {
  const fragments = await Promise.all(SHELL_PARTS.map(async (path) => {
    const response = await fetch(new URL(path, document.baseURI), { cache: "no-cache" });
    if (!response.ok) throw new Error(`App template request failed (${path}: ${response.status})`);
    return response.text();
  }));
  document.body.innerHTML = fragments.join("\n");
  for (const path of FEATURE_SCRIPTS) await loadClassicScript(path);
} catch (error) {
  console.error("NEXORA bootstrap failed:", error);
  showBootError(error.message || "An unexpected startup error occurred.");
}
})();
