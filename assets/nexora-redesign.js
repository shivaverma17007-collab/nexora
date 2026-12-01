/* NEXORA agreed product blueprint: Today / Progress / Trackers / NOVA / More */
(() => {
  "use strict";
  if (window.__NEXORA_REDESIGN_V1__) return;
  window.__NEXORA_REDESIGN_V1__ = true;
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const localDate = () => new Intl.DateTimeFormat("en-IN", { weekday:"long", day:"numeric", month:"long" }).format(new Date());

  function addHelpView() {
    if ($("view-help")) return;
    const main = document.querySelector(".app-shell");
    if (!main) return;
    const section = document.createElement("section");
    section.id = "view-help";
    section.className = "view-section";
    section.innerHTML = [
      '<div class="nx-help-hero"><span class="nx-eyebrow">NEXORA SUPPORT</span><h1>Let’s make things clear.</h1><p>Quick explanations and practical steps for using NEXORA. Search a topic or open a guide below.</p><input id="nxHelpSearch" class="nx-help-search" type="search" placeholder="Search trackers, study, backup, account…" autocomplete="off" aria-label="Search help guides"></div>',
      '<div class="nx-help-grid" id="nxHelpGrid">',
      '<article class="nx-help-card" data-help-search="trackers goals sprint freestyle end date checklist"><span class="nx-help-icon">🎯</span><h3>Trackers & goals</h3><p>Create a goal, choose Sprint, Freestyle or End-Date mode, and break it into smaller tasks. Use Progress for the combined view.</p></article>',
      '<article class="nx-help-card" data-help-search="progress analytics consistency study history"><span class="nx-help-icon">📈</span><h3>Progress & insights</h3><p>Progress brings together the records already saved by your modules. Open a module for its detailed history and controls.</p></article>',
      '<article class="nx-help-card" data-help-search="study focus timer subject session"><span class="nx-help-icon">📚</span><h3>Study Space</h3><p>Choose a focus preset, select a subject when available, and finish or stop the session to keep your study record accurate.</p></article>',
      '<article class="nx-help-card" data-help-search="guest explore account login google email sync cloud"><span class="nx-help-icon">🔐</span><h3>Guest & account</h3><p>Guest mode keeps progress on this device. Sign in with email or Google to use account-backed services and cloud sync.</p></article>',
      '<article class="nx-help-card" data-help-search="backup restore merge cloud data export import"><span class="nx-help-icon">☁️</span><h3>Backup & restore</h3><p>Use Export for a local JSON copy. Signed-in users can use cloud backup and restore from Profile & Settings. Review previews before restoring.</p></article>',
      '<article class="nx-help-card" data-help-search="nova ai assistant login chats conversations"><span class="nx-help-icon">✦</span><h3>NOVA AI</h3><p>NOVA is available after sign-in. Guest mode does not send messages to the AI service.</p></article>',
      '<article class="nx-help-card" data-help-search="hydration water goal daily log"><span class="nx-help-icon">💧</span><h3>Hydration</h3><p>Use quick-add buttons or the Hydration section to log water. Adjust the goal in that section if the current target does not suit you.</p></article>',
      '<article class="nx-help-card" data-help-search="journal privacy reflection save"><span class="nx-help-icon">📓</span><h3>Private Journal</h3><p>Choose a mood, write a reflection and save it. Keep your device secure, and make a backup before changing devices.</p></article>',
      '</div><div class="nx-help-empty" id="nxHelpEmpty">No guide matched that search. Try a shorter word.</div>',
      '<div class="nx-help-faq"><span class="nx-eyebrow">COMMON QUESTIONS</span>',
      '<details><summary>Does guest progress automatically sync?</summary><p>No. Guest progress stays on the current device. Sign in before relying on cloud sync, and make a local export when you need an extra copy.</p></details>',
      '<details><summary>Why is NOVA asking me to sign in?</summary><p>NOVA AI is a logged-in feature. This keeps the AI endpoint protected and prevents unauthenticated requests.</p></details>',
      '<details><summary>Where do I find all the modules?</summary><p>Open More in the bottom navigation. The drawer groups modules by daily use, learning, community and account.</p></details>',
      '<details><summary>What if I miss a day?</summary><p>A missed day is a signal to adjust the plan, not erase your progress. Return with a smaller next action and continue recording consistently.</p></details>',
      '</div><div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn btn-primary" type="button" id="nxHelpBack">Back to Today</button></div>'
    ].join("");
    main.appendChild(section);
    const search = $("nxHelpSearch");
    if (search) search.addEventListener("input", function() { window.nexoraFilterHelp(search.value); });
    $("nxHelpBack")?.addEventListener("click", function() { window.navigateTo && window.navigateTo("home"); });
  }

  function renderHelpDrawerItem() {
    const container = $("drawerLinks");
    if (!container || container.querySelector('[data-drawer="help"]')) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "drawer-item";
    button.setAttribute("data-drawer", "help");
    button.innerHTML = '<span>❔ &nbsp;Help & Guides</span><span style="opacity:.5">›</span>';
    button.addEventListener("click", function() {
      window.navigateTo && window.navigateTo("help");
      window.closeDrawer && window.closeDrawer();
    });
    container.appendChild(button);
  }

  function addTopHelpButton() {
    const right = document.querySelector(".topbar-right");
    if (!right || $("nxHelpTopBtn")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.id = "nxHelpTopBtn";
    button.className = "icon-btn";
    button.title = "Help & Guides";
    button.setAttribute("aria-label","Open Help & Guides");
    button.textContent = "?";
    button.addEventListener("click", function() { window.navigateTo && window.navigateTo("help"); });
    const streak = right.querySelector(".streak-pill");
    if (streak && streak.nextSibling) right.insertBefore(button, streak.nextSibling);
    else right.appendChild(button);
  }

  function enhanceHome() {
    const home = $("view-home");
    if (!home || home.querySelector(".nx-today-progress")) return;
    const heroContent = home.querySelector(".scene-hero-content");
    if (heroContent && !$("nxTodayDate")) {
      const date = document.createElement("span");
      date.className = "nx-today-date";
      date.id = "nxTodayDate";
      date.textContent = localDate();
      const quote = heroContent.querySelector("#dailyQuoteText");
      if (quote) quote.insertAdjacentElement("beforebegin", date);
      else heroContent.appendChild(date);
    }
    const stats = home.querySelector(".grid-4");
    if (stats) stats.setAttribute("aria-label", "Your daily overview");
    const taskTile = $("statTodayTasks")?.closest(".stat-tile");
    if (taskTile) { const label = taskTile.querySelector(".stat-lbl"); if (label) label.textContent = "Tracker tasks"; }

    const progress = document.createElement("section");
    progress.className = "nx-today-progress";
    progress.setAttribute("aria-label", "Today tracker progress");
    progress.innerHTML = '<div class="nx-today-ring" role="img" aria-label="Percentage of tracker tasks completed today"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="nx-ring-track" cx="50" cy="50" r="40"></circle><circle class="nx-ring-value" id="nxTodayRingProgress" cx="50" cy="50" r="40"></circle></svg><div class="nx-today-ring-center"><strong id="nxTodayPercent">0%</strong><span>complete</span></div></div><div class="nx-today-progress-copy"><span>TODAY’S MOMENTUM</span><h3 id="nxTodayTaskCount">0 of 0 tasks</h3><p id="nxTodayProgressMessage">Create a small plan and begin with one clear action.</p></div>';
    const hero = home.querySelector(".scene-hero");
    if (hero) hero.insertAdjacentElement("afterend", progress);
    else home.insertBefore(progress, home.firstChild);

    const actions = document.createElement("div");
    actions.className = "nx-quick-actions";
    actions.innerHTML = [
      '<button type="button" class="nx-action-tile" data-nx-action="focus"><span class="nx-action-icon">◷</span><span class="nx-action-label">Start focus</span></button>',
      '<button type="button" class="nx-action-tile" data-nx-action="tracker"><span class="nx-action-icon">＋</span><span class="nx-action-label">New tracker</span></button>',
      '<button type="button" class="nx-action-tile" data-nx-action="syllabus"><span class="nx-action-icon">▤</span><span class="nx-action-label">Syllabus</span></button>',
      '<button type="button" class="nx-action-tile" data-nx-action="journal"><span class="nx-action-icon">✎</span><span class="nx-action-label">Journal</span></button>'
    ].join("");
    actions.querySelectorAll("[data-nx-action]").forEach(function(button) {
      button.addEventListener("click", function() {
        const action = button.getAttribute("data-nx-action");
        if (action === "focus" && window.navigateTo) window.navigateTo("study");
        if (action === "tracker" && window.openCreateTrackerModal) window.openCreateTrackerModal();
        if (action === "syllabus" && window.navigateTo) window.navigateTo("syllabus");
        if (action === "journal" && window.navigateTo) window.navigateTo("journal");
      });
    });
    if (stats) stats.insertAdjacentElement("afterend", actions);
    else progress.insertAdjacentElement("afterend", actions);

    const next = document.createElement("div");
    next.className = "nx-next-step";
    next.id = "nxTodayNextStep";
    next.innerHTML = '<div><strong>Next best step</strong><p>Keep your plan small and move one thing forward.</p></div><button type="button">Open trackers</button>';
    next.querySelector("button").addEventListener("click", function() { window.navigateTo && window.navigateTo("tracking"); });
    actions.insertAdjacentElement("afterend", next);
    updateHomeSummary();
  }
  function updateHomeSummary() {
    const panel = $("nxTodayNextStep");
    const parts = ($("statTodayTasks")?.textContent || "0/0").split("/");
    const done = Math.max(0, parseInt(parts[0], 10) || 0);
    const total = Math.max(0, parseInt(parts[1], 10) || 0);
    const percent = total ? Math.max(0, Math.min(100, Math.round(done / total * 100))) : 0;
    const ring = $("nxTodayRingProgress");
    if (ring) ring.style.strokeDashoffset = String(251.33 * (1 - percent / 100));
    const percentLabel = $("nxTodayPercent");
    if (percentLabel) percentLabel.textContent = percent + "%";
    const taskCount = $("nxTodayTaskCount");
    if (taskCount) taskCount.textContent = total ? done + " of " + total + " tasks" : "No tasks planned yet";
    const progressMessage = $("nxTodayProgressMessage");
    if (progressMessage) progressMessage.textContent = !total ? "Create a small plan and begin with one clear action." : done === total ? "Everything on today’s tracker list is complete. Keep the momentum gentle." : "A steady next step is enough. You have " + (total - done) + " tasks left today.";
    if (!panel) return;
    const focus = $("statFocusToday")?.textContent || "0m";
    const title = panel.querySelector("strong");
    const copy = panel.querySelector("p");
    const button = panel.querySelector("button");
    if (!title || !copy || !button) return;
    if (!total) {
      title.textContent = "Start with one small goal";
      copy.textContent = "Create a tracker and turn your next intention into a clear action.";
      button.textContent = "Create tracker";
      button.onclick = function() { window.openCreateTrackerModal && window.openCreateTrackerModal(); };
    } else if (done < total) {
      title.textContent = "Your next step is waiting";
      copy.textContent = done + " of " + total + " tracker tasks complete. A short focus session can move one forward.";
      button.textContent = "View tasks";
      button.onclick = function() { window.navigateTo && window.navigateTo("tracking"); };
    } else {
      title.textContent = "A strong start";
      copy.textContent = "All " + total + " tracker tasks are checked. You have logged " + focus + " of focus today.";
      button.textContent = "Start focus";
      button.onclick = function() { window.navigateTo && window.navigateTo("study"); };
    }
  }
  function enhanceModuleIntros() {
    const screens = [
      {id:"flow", kicker:"NEXORA FLOW", title:"Your sound, your space.", copy:"Find a soundtrack for deep focus, quiet breaks, meditation and rest."},
      {id:"hydration", kicker:"DAILY WELLBEING", title:"Build a steadier hydration rhythm.", copy:"Track today's intake, adjust your goal and see your recent consistency."},
      {id:"social", kicker:"NEXORA COMMUNITY", title:"Grow alongside others.", copy:"Share an update, discover people and manage your community activity."},
      {id:"leaderboard", kicker:"MILESTONES & REWARDS", title:"Celebrate the work you put in.", copy:"See your earned XP and the community leaderboard."},
      {id:"quizzes", kicker:"LEARNING & PRACTICE", title:"Prepare with purpose.", copy:"Choose your exam, subject and practice mode using the live NEXORA quiz experience."},
      {id:"journal", kicker:"PRIVATE SPACE", title:"Make room to reflect.", copy:"Capture a thought, name your mood and keep your personal entries in one place."},
      {id:"settings", kicker:"YOUR NEXORA", title:"Make this space yours.", copy:"Manage your profile, account, appearance and backup preferences."}
    ];
    screens.forEach(function(item) {
      const section = $("view-" + item.id);
      if (!section || section.querySelector(".nx-screen-intro") || section.querySelector(".scene-hero")) return;
      const intro = document.createElement("header");
      intro.className = "nx-screen-intro";
      intro.innerHTML = '<span class="nx-screen-intro-kicker">' + item.kicker + '</span><h1>' + item.title + '</h1><p>' + item.copy + '</p>';
      section.insertBefore(intro, section.firstElementChild);
    });
  }
  function enhanceProgress() {
    const section = $("view-analytics");
    if (!section || section.querySelector(".nx-progress-intro")) return;
    const shell = section.querySelector(".glass-card");
    if (!shell) return;
    const title = shell.querySelector(".card-title");
    const subtitle = shell.querySelector(".card-sub");
    if (title) title.textContent = "Progress & Insights";
    if (subtitle) subtitle.textContent = "A combined view of the activity you have recorded across NEXORA.";
    const intro = document.createElement("div");
    intro.className = "nx-progress-intro";
    intro.innerHTML = '<span class="nx-eyebrow">YOUR GROWTH, IN ONE VIEW</span><h2>Consistency over perfection.</h2><p>Use this overview to spot patterns, then open an individual module for its detailed records. Only saved activity is counted.</p><div class="nx-progress-shortcuts"><button type="button" data-go="tracking">Trackers</button><button type="button" data-go="study">Study</button><button type="button" data-go="discipline">Discipline</button></div>';
    shell.insertBefore(intro, shell.querySelector(".grid-4") || shell.firstChild);
    intro.querySelectorAll("[data-go]").forEach(function(button) {
      button.addEventListener("click", function() { window.navigateTo && window.navigateTo(button.getAttribute("data-go")); });
    });
  }

  function updateTrackerSummary() {
    const panel = $("nxTrackerSummary");
    const list = $("allTrackersList");
    if (!panel || !list) return;
    const cards = Array.from(list.querySelectorAll(".tracker-card"));
    const checkboxes = Array.from(list.querySelectorAll(".tracker-card input[type=checkbox]"));
    const done = checkboxes.filter(function(input){return input.checked;}).length;
    const total = checkboxes.length;
    const title = $("nxTrackerSummaryTitle");
    const copy = $("nxTrackerSummaryCopy");
    if (title) title.textContent = cards.length + (cards.length === 1 ? " active tracker" : " active trackers");
    if (copy) copy.textContent = total ? done + " of " + total + " tasks checked across your trackers." : "Add your first tracker and break a goal into manageable actions.";
  }

  function enhanceTrackers() {
    const section = $("view-tracking");
    if (!section || section.querySelector(".nx-tracking-intro")) return;
    const shell = section.querySelector(".glass-card");
    if (!shell) return;
    const intro = document.createElement("div");
    intro.className = "nx-tracking-intro";
    intro.innerHTML = '<span class="nx-eyebrow">UNIFIED OVERVIEW · INDIVIDUAL DETAIL</span><h2>Make progress visible.</h2><p>See every goal together, then filter by Sprint, Freestyle or End-Date mode to focus on one kind of work.</p><strong id="nxTrackerSummaryTitle" style="display:block;margin-top:10px;font-size:.84rem"></strong><p id="nxTrackerSummaryCopy">Your tracker summary will appear here.</p><button type="button" class="nx-inline-help" id="nxTrackerHelp" aria-label="Explain tracker modes" style="margin-top:10px">?</button>';
    shell.insertBefore(intro, shell.firstChild);
    const summaryTitle = intro.querySelector("#nxTrackerSummaryTitle");
    const summaryCopy = intro.querySelector("#nxTrackerSummaryCopy");
    if (summaryTitle) summaryTitle.textContent = "0 active trackers";
    if (summaryCopy) summaryCopy.textContent = "Add your first tracker and break a goal into manageable actions.";
    $("nxTrackerHelp")?.addEventListener("click", function() { window.navigateTo && window.navigateTo("help"); if ($("nxHelpSearch")) { $("nxHelpSearch").value = "trackers"; window.nexoraFilterHelp("trackers"); } });
  }

  function addContextHelpButtons() {
    [["view-home","today"],["view-analytics","progress"],["view-tracking","trackers"],["view-study","study"],["view-discipline","discipline"],["view-hydration","hydration"]].forEach(function(pair) {
      const section = $(pair[0]);
      if (!section || section.querySelector(".nx-context-help")) return;
      const header = section.querySelector(".card-header");
      if (!header) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nx-inline-help nx-context-help";
      button.textContent = "?";
      button.setAttribute("aria-label","Open help for " + pair[1]);
      button.addEventListener("click", function() {
        window.navigateTo && window.navigateTo("help");
        const search = $("nxHelpSearch");
        if (search) { search.value = pair[1]; window.nexoraFilterHelp(pair[1]); }
      });
      header.appendChild(button);
    });
  }

  window.nexoraFilterHelp = function(query) {
    const q = String(query || "").trim().toLowerCase();
    const cards = Array.from(document.querySelectorAll("#nxHelpGrid [data-help-search]"));
    let shown = 0;
    cards.forEach(function(card) {
      const match = !q || (card.getAttribute("data-help-search") + " " + card.textContent).toLowerCase().includes(q);
      card.hidden = !match;
      if (match) shown++;
    });
    const empty = $("nxHelpEmpty");
    if (empty) empty.style.display = shown ? "none" : "block";
  };
  window.nexoraOpenHelp = function(topic) {
    window.navigateTo && window.navigateTo("help");
    const search = $("nxHelpSearch");
    if (search && topic) { search.value = topic; window.nexoraFilterHelp(topic); }
  };

  function installConfirmDialog() {
    window.nexoraConfirm = function(message, title) {
      return new Promise(function(resolve) {
        let settled = false;
        const finish = function(value) {
          if (settled) return;
          settled = true;
          window.__nexoraConfirmResolve = null;
          window.closeModal && window.closeModal();
          resolve(!!value);
        };
        window.__nexoraConfirmResolve = finish;
        const safeMessage = esc(message);
        const safeTitle = esc(title || "Please confirm");
        const html = '<section class="nx-confirm"><span class="nx-eyebrow">NEXORA</span><h2 style="font-size:1.12rem;margin:8px 0">' + safeTitle + '</h2><p style="font-size:.84rem;line-height:1.55;color:var(--text-muted)">' + safeMessage + '</p><div style="display:flex;justify-content:flex-end;gap:9px;margin-top:20px"><button type="button" class="btn" onclick="window.__nexoraConfirmResolve(false)">Cancel</button><button type="button" class="btn btn-danger" onclick="window.__nexoraConfirmResolve(true)">Delete</button></div></section>';
        if (typeof window.openModal === "function") window.openModal(html);
        else finish(false);
      });
    };
    const overlay = $("appModal");
    overlay?.addEventListener("click", function(event) {
      if (event.target === overlay && typeof window.__nexoraConfirmResolve === "function") window.__nexoraConfirmResolve(false);
    });
    document.addEventListener("keydown", function(event) {
      if (event.key === "Escape" && typeof window.__nexoraConfirmResolve === "function") window.__nexoraConfirmResolve(false);
    });
  }

  function boot() {
    addHelpView();
    renderHelpDrawerItem();
    addTopHelpButton();
    enhanceModuleIntros();
    enhanceHome();
    enhanceProgress();
    enhanceTrackers();
    installConfirmDialog();
    addContextHelpButtons();
    const homeObserver = new MutationObserver(updateHomeSummary);
    ["statTodayTasks","statFocusToday","statActiveTrackers","statHydrationHome"].forEach(function(id) {
      const node = $(id);
      if (node) homeObserver.observe(node,{childList:true,characterData:true,subtree:true});
    });
    const trackerList = $("allTrackersList");
    if (trackerList) new MutationObserver(updateTrackerSummary).observe(trackerList,{childList:true,subtree:true,attributes:true,attributeFilter:["checked"]});
    if ($("view-tracking") && typeof window.renderAllTrackers === "function") {
      try { window.renderAllTrackers(); updateTrackerSummary(); } catch (_) {}
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, {once:true});
  else boot();
})();