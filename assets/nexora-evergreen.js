/* NEXORA primary navigation and small presentation bridges.
   Feature handlers and their underlying data logic stay in their feature modules. */
(() => {
  "use strict";
  if (window.__NEXORA_EVERGREEN_V2__) return;
  window.__NEXORA_EVERGREEN_V2__ = true;

  const $ = (id) => document.getElementById(id);
  const navItems = [
    {key:"home",label:"Home",path:"M3 10.8 12 3l9 7.8M5.5 9.5V21h13V9.5M9 21v-6h6v6"},
    {key:"tracking",label:"Trackers",path:"M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l6-6"},
    {key:"study",label:"Study",path:"M12 8v4l2.5 1.5M9 2h6M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"},
    {key:"flow",label:"Flow",path:"M8 5v14l11-7z"},
    {key:"settings",label:"Settings",path:"M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.6v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H6v-2.6h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.8.3 1.7 1.7 0 0 0 1-1.5V5h2.6v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1h.2v2.6h-.2a1.7 1.7 0 0 0-1.5 1z"}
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
    if (!nav || nav.dataset.nxEvergreen === "2") return;
    nav.dataset.nxEvergreen = "2";
    nav.setAttribute("aria-label","Primary navigation");
    nav.innerHTML = navItems.map((item) =>
      '<button class="nav-tab" type="button" data-nav="' + item.key + '" aria-label="' + item.label + '">' +
        '<span class="nav-ico" aria-hidden="true"><svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="' + item.path + '"/></svg></span>' +
        '<span>' + item.label + '</span></button>'
    ).join("");
    setActive("home");

    nav.addEventListener("click", (event) => {
      const button = event.target.closest(".nav-tab");
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      const key = button.dataset.nav;
      if (typeof window.navigateTo === "function") window.navigateTo(key);
    }, true);
  }

  function installRouteBridge() {
    if (typeof window.navigateTo !== "function" || window.navigateTo.__nxEvergreenWrapped) return;
    const original = window.navigateTo;
    const wrapped = function(viewId) {
      const actual = viewId === "profile" ? "settings" : viewId;
      const result = original.apply(this,[actual].concat(Array.prototype.slice.call(arguments,1)));
      const activeMap = {
        home:"home", tracking:"tracking", study:"study", flow:"flow", settings:"settings",
        analytics:null, quizzes:null, social:null, discipline:null, mindful:null,
        hydration:null, journal:null, leaderboard:null, help:null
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
    if (!container || container.dataset.nxGrouped === "1") return;
    const items = Array.from(container.querySelectorAll(".drawer-item"));
    if (!items.length) return;
    const groups = [
      {label:"YOUR DAY",ids:["home","tracking","discipline","study"]},
      {label:"FOCUS & WELLBEING",ids:["flow","hydration","mindful"]},
      {label:"LEARNING",ids:["quizzes","analytics"]},
      {label:"PERSONAL SPACE",ids:["journal","help"]},
      {label:"COMMUNITY",ids:["social","leaderboard"]}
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
    const settingsItem = items.find((item) => item.dataset.drawer === "settings");
    const footer = document.createElement("footer");
    footer.className = "nx-drawer-footer";
    footer.innerHTML = '<span class="nx-drawer-footer-label">YOUR ACCOUNT</span><div class="nx-drawer-profile-meta"><span class="nx-drawer-profile-mark" aria-hidden="true">N</span><span id="nxDrawerFooterUserLabel">Guest Explorer</span></div>';
    if (settingsItem) footer.appendChild(settingsItem);
    const userLabel = $("drawerUserLabel");
    const footerLabel = footer.querySelector("#nxDrawerFooterUserLabel");
    const syncUserLabel = () => { if (userLabel && footerLabel) footerLabel.textContent = userLabel.textContent || "Guest Explorer"; };
    syncUserLabel();
    if (userLabel && typeof MutationObserver === "function") new MutationObserver(syncUserLabel).observe(userLabel,{childList:true,characterData:true,subtree:true});
    container.appendChild(footer);
    items.filter((item) => !container.contains(item)).forEach((item) => container.appendChild(item));
    container.dataset.nxGrouped = "1";
  }
  function addHomeProgressShortcut() {
    const list = $("homeTrackersList");
    if (!list || $("nxHomeProgressShortcut")) return;
    const shortcut = document.createElement("div");
    shortcut.className = "nx-home-progress";
    shortcut.id = "nxHomeProgressShortcut";
    shortcut.innerHTML = '<div><strong>Your progress, in one view</strong><span>See study time, completed tasks and your consistency at a glance.</span></div><button type="button">View progress <span aria-hidden="true">→</span></button>';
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
    ["hydroTodayVal","hydroGoalVal","hydroPctVal"].forEach((id) => {
      if ($(id)) observer.observe($(id),{childList:true,characterData:true,subtree:true});
    });
  }

  function installMiniPlayerControls() {
    const player = $("miniPlayer");
    if (!player || $("nxMiniCollapse")) return;
    const controls = player.lastElementChild;
    if (controls) {
      const hide = document.createElement("button");
      hide.type = "button";
      hide.id = "nxMiniCollapse";
      hide.className = "icon-btn";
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
    const drawerButton = $("openDrawerBtn");
    if (drawerButton) {
      drawerButton.setAttribute("aria-label","Open all NEXORA modules");
      drawerButton.title = "All modules";
    }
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
    else window.addEventListener("load",() => window.setTimeout(hideSplash,260),{once:true});
    window.setTimeout(hideSplash,2800);
    installRouteBridge();
    regroupDrawer();
    addHomeProgressShortcut();
    decorateHydration();
    installMiniPlayerControls();
    polishExistingLabels();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",boot,{once:true});
  else boot();
})();
