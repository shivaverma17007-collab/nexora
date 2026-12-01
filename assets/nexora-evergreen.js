/* NEXORA Evergreen interaction layer.
   Reuses existing routes and business logic; only reshapes navigation and presentation. */
(() => {
  "use strict";
  if (window.__NEXORA_EVERGREEN_V1__) return;
  window.__NEXORA_EVERGREEN_V1__ = true;

  const $ = (id) => document.getElementById(id);
  const navItems = [
    {key:"home",label:"Home",path:"M3 10.8 12 3l9 7.8M5.5 9.5V21h13V9.5M9 21v-6h6v6"},
    {key:"nova",label:"NOVA",path:"M12 2.8 14.5 9.5 21.2 12 14.5 14.5 12 21.2 9.5 14.5 2.8 12 9.5 9.5z"},
    {key:"profile",label:"Profile",path:"M20 21a8 8 0 0 0-16 0M12 12a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4z"},
    {key:"quiz",label:"Quiz",path:"M5 3.5h14a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5zM8 8h8M8 12h8M8 16h5"},
    {key:"social",label:"Social",path:"M16 20.5v-1.7a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1.7M9.5 10.8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17 4.2a3.5 3.5 0 0 1 0 6.8M21 20.5v-1.7a4 4 0 0 0-3-3.9"}
  ];

  function setActive(key) {
    const nav = document.querySelector(".bottom-nav");
    if (!nav) return;
    nav.querySelectorAll(".nav-tab").forEach((button) => {
      const active = button.dataset.nav === key;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current","page");
      else button.removeAttribute("aria-current");
    });
  }

  function mountPrimaryNavigation() {
    const nav = document.querySelector(".bottom-nav");
    if (!nav || nav.dataset.nxEvergreen === "1") return;
    nav.dataset.nxEvergreen = "1";
    nav.setAttribute("aria-label","Primary navigation");
    nav.innerHTML = navItems.map((item) =>
      '<button class="nav-tab" type="button" data-nav="' + item.key + '" aria-label="' + item.label + '">' +
        '<span class="nav-ico" aria-hidden="true"><svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="' + item.path + '"/></svg></span>' +
        '<span>' + item.label + '</span></button>'
    ).join("");
    setActive("home");

    // Capture before the legacy redesign's delegated listener so its obsolete routes cannot run.
    nav.addEventListener("click", (event) => {
      const button = event.target.closest(".nav-tab");
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      const key = button.dataset.nav;
      if (key === "nova") {
        setActive("nova");
        if (typeof window.openNovaAssistant === "function") window.openNovaAssistant();
        return;
      }
      if (key === "profile") {
        if (typeof window.navigateTo === "function") window.navigateTo("profile");
        return;
      }
      if (key === "quiz") {
        if (typeof window.navigateTo === "function") window.navigateTo("quizzes");
        return;
      }
      if (typeof window.navigateTo === "function") window.navigateTo(key);
    }, true);
  }

  function installRouteBridge() {
    if (typeof window.navigateTo !== "function" || window.navigateTo.__nxEvergreenWrapped) return;
    const original = window.navigateTo;
    const wrapped = function(viewId) {
      if (viewId === "nova") {
        setActive("nova");
        if (typeof window.openNovaAssistant === "function") window.openNovaAssistant();
        return;
      }
      const actual = viewId === "profile" ? "settings" : viewId;
      const result = original.apply(this,[actual].concat(Array.prototype.slice.call(arguments,1)));
      const activeMap = {
        home:"home", settings:"profile", quizzes:"quiz", social:"social",
        analytics:null, tracking:null, discipline:null, study:null,
        mindful:null, hydration:null, flow:null, journal:null, leaderboard:null, help:null
      };
      if (Object.prototype.hasOwnProperty.call(activeMap,actual)) setActive(activeMap[actual]);
      return result;
    };
    wrapped.__nxEvergreenWrapped = true;
    window.navigateTo = wrapped;
    setActive("home");
  }

  function regroupDrawer() {
    const container = $("drawerLinks");
    if (!container) return;
    const items = Array.from(container.querySelectorAll(".drawer-item"));
    if (!items.length) return;
    const groups = [
      {label:"PRODUCTIVITY",ids:["home","tracking","discipline","study","flow"]},
      {label:"WELLNESS",ids:["hydration","mindful"]},
      {label:"LEARNING",ids:["quizzes","analytics"]},
      {label:"PERSONAL GROWTH",ids:["journal"]},
      {label:"COMMUNITY",ids:["social","leaderboard"]},
      {label:"ACCOUNT",ids:["settings","help"]}
    ];
    container.innerHTML = "";
    groups.forEach((group) => {
      const existing = group.ids.map((id) => items.find((item) => item.dataset.drawer === id)).filter(Boolean);
      if (!existing.length) return;
      const section = document.createElement("section");
      section.className = "nx-drawer-group";
      const heading = document.createElement("div");
      heading.className = "nx-drawer-label";
      heading.textContent = group.label;
      section.appendChild(heading);
      existing.forEach((item) => section.appendChild(item));
      container.appendChild(section);
    });
    items.filter((item) => !container.contains(item)).forEach((item) => container.appendChild(item));
  }

  function addHomeProgressShortcut() {
    const list = $("homeTrackersList");
    if (!list || $("nxHomeProgressShortcut")) return;
    const shortcut = document.createElement("div");
    shortcut.className = "nx-home-progress";
    shortcut.id = "nxHomeProgressShortcut";
    shortcut.innerHTML = '<div><strong>See your bigger picture</strong><span>Open saved activity, study history and progress insights.</span></div><button type="button">View progress <span aria-hidden="true">→</span></button>';
    shortcut.querySelector("button").addEventListener("click", () => window.navigateTo && window.navigateTo("analytics"));
    list.insertAdjacentElement("afterend",shortcut);
  }

  function decorateHydration() {
    const section = $("view-hydration");
    if (!section || $("nxHydrationHighlight")) return;
    const grid = section.querySelector(".grid-3");
    if (!grid) return;
    const highlight = document.createElement("div");
    highlight.className = "nx-hydration-highlight";
    highlight.id = "nxHydrationHighlight";
    highlight.innerHTML = '<div class="nx-hydration-ring" id="nxHydrationRing"><span id="nxHydrationRingPercent">0%</span></div><div class="nx-hydration-copy"><b>Your daily rhythm</b><p id="nxHydrationRingCopy">Small, regular sips help you stay consistent throughout the day.</p></div>';
    grid.insertAdjacentElement("beforebegin",highlight);
    const completion = $("hydroPctVal")?.closest(".stat-tile");
    if (completion) completion.hidden = true;

    const update = () => {
      const pct = Math.max(0,Math.min(100,parseInt($("hydroPctVal")?.textContent || "0",10) || 0));
      const amount = $("hydroTodayVal")?.textContent || "0 ml";
      const goal = $("hydroGoalVal")?.textContent || "3000 ml";
      $("nxHydrationRing")?.style.setProperty("--nx-hydro-progress",pct + "%");
      if ($("nxHydrationRingPercent")) $("nxHydrationRingPercent").textContent = pct + "%";
      if ($("nxHydrationRingCopy")) $("nxHydrationRingCopy").textContent = amount + " logged of " + goal + ". Add a glass when it fits your day.";
    };
    update();
    const observer = new MutationObserver(update);
    ["hydroTodayVal","hydroGoalVal","hydroPctVal"].forEach((id) => { if ($(id)) observer.observe($(id),{childList:true,characterData:true,subtree:true}); });
  }

  function installMiniPlayerControls() {
    const player = $("miniPlayer");
    if (!player || $("nxMiniCollapse")) return;
    const controls = player.lastElementChild;
    if (controls) {
      const hide = document.createElement("button");
      hide.type = "button";
      hide.id = "nxMiniCollapse";
      hide.setAttribute("aria-label","Hide mini player");
      hide.title = "Hide player";
      hide.textContent = "×";
      hide.addEventListener("click",() => document.body.classList.add("nx-mini-dismissed"));
      controls.appendChild(hide);
    }
    const restore = document.createElement("button");
    restore.type = "button";
    restore.className = "nx-mini-restore";
    restore.id = "nxMiniRestore";
    restore.textContent = "♫";
    restore.setAttribute("aria-label","Show mini player");
    restore.title = "Show audio player";
    restore.addEventListener("click",() => document.body.classList.remove("nx-mini-dismissed"));
    document.body.appendChild(restore);

    if (typeof window.updatePlayerUi === "function" && !window.updatePlayerUi.__nxEvergreenWrapped) {
      const original = window.updatePlayerUi;
      const wrapped = function(isPlaying) {
        if (isPlaying) document.body.classList.remove("nx-mini-dismissed");
        return original.apply(this,arguments);
      };
      wrapped.__nxEvergreenWrapped = true;
      window.updatePlayerUi = wrapped;
    }
  }

  function polishExistingLabels() {
    const settings = $("view-settings");
    if (settings) {
      const title = settings.querySelector(".card-title");
      const subtitle = settings.querySelector(".card-sub");
      if (title) title.textContent = "Profile, account & preferences";
      if (subtitle) subtitle.textContent = "Manage your identity, sign-in, appearance and personal data.";
    }
    const themeButtons = Array.from(settings?.querySelectorAll("button") || []);
    const dark = themeButtons.find((button) => (button.getAttribute("onclick") || "").includes("setThemeMode") && (button.getAttribute("onclick") || "").includes("'dark'"));
    const light = themeButtons.find((button) => (button.getAttribute("onclick") || "").includes("setThemeMode") && (button.getAttribute("onclick") || "").includes("'light'"));
    const system = themeButtons.find((button) => (button.getAttribute("onclick") || "").includes("setThemeMode") && (button.getAttribute("onclick") || "").includes("'system'"));
    if (dark) dark.textContent = "Evergreen dark";
    if (light) light.textContent = "Warm ivory";
    if (system) system.textContent = "Match device";
    const allModes = Array.from(document.querySelectorAll('#view-home button[onclick]')).find((button) => (button.getAttribute("onclick") || "").includes("navigateTo('tracking')"));
    if (allModes) allModes.textContent = "View all goals";
  }

  function hideSplash() {
    const splash = $("nexoraSplash");
    if (!splash || splash.classList.contains("is-hidden")) return;
    splash.classList.add("is-hidden");
    window.setTimeout(() => splash.remove(), 520);
  }

  function boot() {
    mountPrimaryNavigation();
    if (document.readyState === "complete") window.setTimeout(hideSplash, 220);
    else window.addEventListener("load", () => window.setTimeout(hideSplash, 260), {once:true});
    window.setTimeout(hideSplash, 2800);
    installRouteBridge();
    regroupDrawer();
    addHomeProgressShortcut();
    decorateHydration();
    installMiniPlayerControls();
    polishExistingLabels();

    const drawerButton = $("openDrawerBtn");
    if (drawerButton) {
      drawerButton.setAttribute("aria-label","Open modules menu");
      drawerButton.title = "All modules";
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",boot,{once:true});
  else boot();
})();