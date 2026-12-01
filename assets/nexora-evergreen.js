/* NEXORA primary navigation and small presentation bridges.
   Feature handlers and their underlying data logic stay in their feature modules. */
(() => {
  "use strict";
  if (window.__NEXORA_EVERGREEN_V2__) return;
  window.__NEXORA_EVERGREEN_V2__ = true;

  const $ = (id) => document.getElementById(id);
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
    if (document.readyState === "complete") window.setTimeout(hideSplash, 220);
    else window.addEventListener("load",() => window.setTimeout(hideSplash,260),{once:true});
    window.setTimeout(hideSplash,2800);
    regroupDrawer();
    addHomeProgressShortcut();
    decorateHydration();
    installMiniPlayerControls();
    polishExistingLabels();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",boot,{once:true});
  else boot();
})();
