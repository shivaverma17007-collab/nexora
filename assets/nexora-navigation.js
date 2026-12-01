/* NEXORA navigation controller.
   Owns module registry, drawer state, view switching and navigation listeners.
   Loaded after core state and before feature modules; classic globals are
   retained deliberately until the remaining legacy handlers are migrated. */

/* =====================================================================
   NAVIGATION & DRAWER
   ===================================================================== */
const MODULES = [
  { id: "home", label: "Home — My Trackers", icon: "🏠" },
  { id: "syllabus", label: "Syllabus Tracker", icon: "📚" },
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
const topAccountBtn = document.getElementById("topAccountBtn");
if (topAccountBtn) topAccountBtn.addEventListener("click", () => navigateTo("settings"));

function navigateTo(viewId) {
  if (viewId === "profile") viewId = "settings";
  document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
  const target = document.getElementById("view-" + viewId);
  if (target) target.classList.add("active");

  const activeKey = ({home:"home",tracking:"progress",analytics:"progress",quizzes:"quiz",social:"social",flow:"flow"})[viewId] || "";
  document.querySelectorAll(".nav-tab").forEach(tab => {
    const active = tab.getAttribute("data-nav") === activeKey;
    tab.classList.toggle("active", active);
    if (active) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  document.querySelectorAll(".drawer-item").forEach(item => {
    item.classList.toggle("active", item.getAttribute("data-drawer") === viewId);
  });

  if (viewId === "home") renderHomeTrackers();
  if (viewId === "syllabus" && typeof window.renderSyllabus === "function") window.renderSyllabus();
  if (viewId === "tracking") renderAllTrackers();
  if (viewId === "discipline") renderDiscipline();
  if (viewId === "study") renderStudy();
  if (viewId === "mindful") renderMindful();
  if (viewId === "flow") renderFlowTracks();
  if (viewId === "hydration") renderHydration();
  if (viewId === "analytics") renderAnalytics();
  if (viewId === "quizzes") {
    if (typeof window.NEXORA_MOUNT_QUIZ === "function") window.NEXORA_MOUNT_QUIZ();
  }
  if (viewId === "journal") renderJournal();
  if (viewId === "leaderboard") renderLeaderboard();
  if (viewId === "social") loadSocialFeed();
  if (viewId === "settings") renderSettings();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* The five persistent destinations have a single owner: this controller. */
const PRIMARY_NAV = [
  {key:"home",route:"home",label:"Home",path:"M3 10.8 12 3l9 7.8M5.5 9.5V21h13V9.5M9 21v-6h6v6"},
  {key:"progress",route:"analytics",label:"Progress",path:"M4 19V5m0 14h16M8 15l3-4 3 2 5-7"},
  {key:"quiz",route:"quizzes",label:"Quiz",path:"M8 3h8l4 4v14H4V3h4zm1 9h6m-6 4h6"},
  {key:"social",route:"social",label:"Social",path:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8-6a4 4 0 0 1 0 8m5 8v-2a4 4 0 0 0-3-3.87"},
  {key:"flow",route:"flow",label:"Flow",path:"M8 5v14l11-7z"}
];
function renderPrimaryNavigation() {
  const nav = document.querySelector(".bottom-nav");
  if (!nav || nav.dataset.nxNavigationOwner === "1") return;
  nav.dataset.nxNavigationOwner = "1";
  nav.setAttribute("aria-label", "Primary navigation");
  nav.innerHTML = PRIMARY_NAV.map(item =>
    '<button class="nav-tab" type="button" data-nav="' + item.key + '" data-route="' + item.route + '" aria-label="' + item.label + '">' +
    '<span class="nav-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + item.path + '"/></svg></span><span>' + item.label + '</span></button>'
  ).join("");
  nav.addEventListener("click", event => {
    const button = event.target.closest(".nav-tab");
    if (!button) return;
    event.preventDefault();
    navigateTo(button.dataset.route);
  });
}
renderPrimaryNavigation();
