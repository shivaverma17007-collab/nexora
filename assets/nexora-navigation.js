/* NEXORA navigation controller.
   Owns module registry, drawer state, view switching and navigation listeners.
   Loaded after core state and before feature modules; classic globals are
   retained deliberately until the remaining legacy handlers are migrated. */

/* =====================================================================
   NAVIGATION & DRAWER
   ===================================================================== */
const MODULES = [
  { id: "home", label: "Home — My Trackers", icon: "🏠" },
  { id: "tracking", label: "All Trackers (Sprint/Freestyle)", icon: "🎯" },
  { id: "discipline", label: "Discipline Sanctuary", icon: "🏹" },
  { id: "study", label: "Study Space & Timer", icon: "📖" },
  { id: "mindful", label: "Mindful Moments", icon: "🪷" },
  { id: "flow", label: "NEXORA Flow (Music)", icon: "🎧" },
  { id: "hydration", label: "Hydration Log", icon: "💧" },
  { id: "quizzes", label: "Quizzes & PYQs", icon: "📝" },
  { id: "analytics", label: "Analytics & History", icon: "📈" },
  { id: "social", label: "Social & Reviews", icon: "🌐" },
  { id: "leaderboard", label: "Leaderboard & XP", icon: "🏆" },
  { id: "journal", label: "Private Journal", icon: "📓" },
  { id: "settings", label: "Profile & Settings", icon: "⚙️" }
];

function renderDrawer() {
  const container = document.getElementById("drawerLinks");
  container.innerHTML = MODULES.map(m => `
    <button class="drawer-item" data-drawer="${m.id}" onclick="navigateTo('${m.id}'); closeDrawer();">
      <span>${m.icon} &nbsp;${m.label}</span>
      <span style="opacity:0.5;">›</span>
    </button>
  `).join("");
}

function openDrawer() {
  document.getElementById("drawerBackdrop").classList.add("open");
  document.getElementById("menuPanel").classList.add("open");
}
function closeDrawer() {
  document.getElementById("drawerBackdrop").classList.remove("open");
  document.getElementById("menuPanel").classList.remove("open");
}
document.getElementById("openDrawerBtn").addEventListener("click", openDrawer);
document.getElementById("topAccountBtn").addEventListener("click", () => navigateTo("settings"));

function navigateTo(viewId) {
  document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
  const target = document.getElementById("view-" + viewId);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-tab").forEach(tab => {
    tab.classList.toggle("active", tab.getAttribute("data-nav") === viewId);
  });
