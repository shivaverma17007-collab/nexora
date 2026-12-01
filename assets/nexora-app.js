/* =====================================================================
       NEXORA CORE STATE, SUPABASE WIRING & ZERO-NATIVE-DIALOG ARCHITECTURE
       ===================================================================== */
    const SUPABASE_URL = "https://reixlvsdqxlhvhzcjynq.supabase.co";
    const SUPABASE_KEY = "sb_publishable_tOZu9amwcmUzQJN8FPTH_Q_bfOfm8uu";
    const OWNER_ID = "2951452f-f9bd-4047-a5a1-517c0d095496";
    const STORAGE_KEY = "nexora";

    let sb = null;
    try {
      if (window.supabase && window.supabase.createClient) {
        sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            storage: window.localStorage,
            storageKey: "nexora-supabase-auth"
          }
        });
      }
    } catch (e) { console.warn("Supabase init skipped:", e); }
    window.nexoraSupabase = sb;

    const todayStr = () => new Date().toISOString().slice(0, 10);

    const DEFAULT_STATE = {
      profile: { name: "Seeker", goal: "SSC CGL — MEA ASO", theme: "light" },
      trackers: [
        {
          id: "trk_ssc_core",
          title: "SSC CGL Daily Core",
          mode: "sprint",
          endDate: "",
          tasks: [
            { id: "t1", text: "Maths Pratham Batch Practice (40 Qs)", done: false },
            { id: "t2", text: "English Vocab + Editorial Reading", done: false },
            { id: "t3", text: "Shorthand & Typing 30 mins", done: false },
            { id: "t4", text: "Lucent GK/GS Revision", done: false }
          ]
        },
        {
          id: "trk_wellness",
          title: "Daily Mind & Body",
          mode: "freestyle",
          endDate: "",
          tasks: [
            { id: "t5", text: "Morning Workout & Mobility", done: false },
            { id: "t6", text: "Mindfulness Meditation (6 mins)", done: false }
          ]
        }
      ],
      discipline: {
        program: "14",
        intensity: "Steady",
        rules: [
          { id: "r1", text: "Wake up on time & avoid morning phone scroll", status: "pending" },
          { id: "r2", text: "Complete 4+ hours of focused deep study", status: "pending" },
          { id: "r3", text: "Clean home nutrition — zero junk cravings", status: "pending" },
          { id: "r4", text: "Evening review & tomorrow's target setup", status: "pending" }
        ],
        pillars: [
          { name: "Vidya (Knowledge & Exam Mastery)", progress: 72 },
          { name: "Tapas (Daily Self-Discipline)", progress: 68 },
          { name: "Prana (Fitness, Breath & Hydration)", progress: 80 },
          { name: "Dhyana (Calm & Digital Restraint)", progress: 64 }
        ],
        dayHistory: {}
      },
      study: {
        subjects: ["Mathematics", "English", "Reasoning", "GK / GS", "Shorthand & Typing"],
        activeSubject: "Mathematics",
        history: []
      },
      hydration: {
        goalMl: 3000,
        logs: {}
      },
      meditationSessions: [],
      journals: [],
      quizHistory: [],
      flow: {
        favorites: [],
        recent: [],
        playlists: [{ id: "pl_focus", name: "Late Night SSC Focus", trackIds: ["hz_1", "hz_4", "pc_1"] }]
      }
    };

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
        if (!localStorage.getItem("nexora_rebuild_v2_preflight")) {
          localStorage.setItem("nexora_rebuild_v2_preflight", raw);
        }
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_STATE,
          ...parsed,
          profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
          discipline: { ...DEFAULT_STATE.discipline, ...(parsed.discipline || {}) },
          study: { ...DEFAULT_STATE.study, ...(parsed.study || {}) },
          hydration: { ...DEFAULT_STATE.hydration, ...(parsed.hydration || {}) },
          flow: { ...DEFAULT_STATE.flow, ...(parsed.flow || {}) }
        };
      } catch (e) {
        return JSON.parse(JSON.stringify(DEFAULT_STATE));
      }
    }

    let state = loadState();
    let currentUser = null;

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        showToast("Storage limit reached — export JSON backup");
      }
      refreshTopCounters();
    }

    function showToast(msg) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
    }

    function openModal(html) {
      document.getElementById("appModalContent").innerHTML = html;
      document.getElementById("appModal").classList.add("open");
    }
    function closeModal() {
      document.getElementById("appModal").classList.remove("open");
      document.getElementById("appModalContent").classList.remove("nexora-auth-modal");
    }

    function escapeHtml(str) {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    /* =====================================================================
       THEME ENGINE (DARK / LIGHT / SYSTEM)
       ===================================================================== */
    function applyTheme(mode) {
      let resolved = mode || state.profile.theme || "dark";
      if (resolved === "system") {
        resolved = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
      }
      document.documentElement.setAttribute("data-theme", resolved);
      const btn = document.getElementById("quickThemeBtn");
      if (btn) btn.textContent = resolved === "dark" ? "☀️" : "🌙";
    }

    function setThemeMode(mode) {
      state.profile.theme = mode;
      saveState();
      applyTheme(mode);
      showToast("Theme updated: " + mode.toUpperCase());
    }

    document.getElementById("quickThemeBtn").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      setThemeMode(cur === "dark" ? "light" : "dark");
    });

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
      document.querySelectorAll(".drawer-item").forEach(item => {
        item.classList.toggle("active", item.getAttribute("data-drawer") === viewId);
      });

      if (viewId === "home") renderHomeTrackers();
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

    /* =====================================================================
       1 & 5. MY TRACKERS (CREATE, EDIT, RENAME, DELETE, TASKS, MODES)
       ===================================================================== */
    let currentTrackerFilter = "all";

    const TRACKER_CATEGORIES = {
      study:{label:"Study & exams",image:"./assets/tracker-study.svg",tint:"study"},
      fitness:{label:"Fitness & movement",image:"./assets/tracker-fitness.svg",tint:"fitness"},
      hydration:{label:"Hydration",image:"./assets/tracker-hydration.svg",tint:"hydration"},
      mindfulness:{label:"Mindfulness",image:"./assets/tracker-mindfulness.svg",tint:"mindfulness"},
      sleep:{label:"Sleep & recovery",image:"./assets/tracker-sleep.svg",tint:"sleep"},
      reading:{label:"Reading",image:"./assets/tracker-reading.svg",tint:"reading"},
      personal:{label:"Personal growth",image:"./assets/tracker-personal.svg",tint:"personal"}
    };
    function trackerCategoryMeta(category) {
      return TRACKER_CATEGORIES[category] || TRACKER_CATEGORIES.personal;
    }
    function updateTrackerCategoryPreview(category) {
      const meta = trackerCategoryMeta(category);
      const image = document.getElementById("newTrkCategoryArt");
      const label = document.getElementById("newTrkCategoryLabel");
      if (image) image.src = meta.image;
      if (label) label.textContent = meta.label;
    }

    function renderTrackerCardHtml(trk) {
      const total = trk.tasks.length;
      const done = trk.tasks.filter(t => t.done).length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      const meta = trackerCategoryMeta(trk.category);
      const modeLabel = trk.mode === "sprint" ? "Sprint" : trk.mode === "end-date" ? ("Due " + (trk.endDate || "Goal")) : "Freestyle";
      return `
        <article class="tracker-card nx-tracker-card nx-tracker-${meta.tint}" style="margin-bottom:12px;">
          <div class="nx-tracker-head">
            <div class="nx-tracker-art"><img src="${meta.image}" alt="" loading="lazy"></div>
            <div class="nx-tracker-info">
              <span class="nx-tracker-category">${meta.label}</span>
              <div class="nx-tracker-name">${escapeHtml(trk.title)}</div>
              <div class="nx-tracker-meta">${modeLabel} · ${done}/${total} tasks</div>
            </div>
            <div class="nx-tracker-percent" style="--nx-pct:${pct}%">${pct}%</div>
          </div>
          <div class="nx-tracker-progress"><span style="width:${pct}%"></span></div>
          <div class="nx-tracker-actions">
            <button class="btn btn-sm" onclick="openAddTaskToTrackerModal('${trk.id}')">+ Task</button>
            <button class="btn btn-sm" onclick="openEditTrackerModal('${trk.id}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="confirmDeleteTracker('${trk.id}')">Delete</button>
          </div>
          <div class="nx-tracker-task-list">
            ${trk.tasks.length === 0 ? `<div class="card-sub">No tasks yet. Add your first action step.</div>` : trk.tasks.map(task => `
              <div class="task-row ${task.done ? "done" : ""}">
                <label style="display:flex;align-items:center;gap:9px;cursor:pointer;flex:1;">
                  <input type="checkbox" ${task.done ? "checked" : ""} onchange="toggleTrackerTask('${trk.id}', '${task.id}')" />
                  <span class="task-text">${escapeHtml(task.text)}</span>
                </label>
                <button class="btn btn-sm" onclick="deleteTrackerTask('${trk.id}', '${task.id}')" title="Remove task">×</button>
              </div>
            `).join("")}
          </div>
        </article>
      `;
    }

    function renderHomeTrackers() {
      document.getElementById("homeGreeting").textContent = `Welcome back, ${state.profile.name || "Seeker"}`;
      const el = document.getElementById("homeTrackersList");
      if (!state.trackers.length) {
        el.innerHTML = `<div class="card-sub">No trackers yet. Create your first Sprint or Freestyle tracker above!</div>`;
      } else {
        el.innerHTML = state.trackers.map(renderTrackerCardHtml).join("");
      }
      refreshTopCounters();
    }

    function filterTrackers(mode, btn) {
      currentTrackerFilter = mode;
      document.querySelectorAll("#trackerFilterChips .chip").forEach(c => c.classList.remove("active"));
      if (btn) btn.classList.add("active");
      renderAllTrackers();
    }

    function renderAllTrackers() {
      const list = currentTrackerFilter === "all"
        ? state.trackers
        : state.trackers.filter(t => t.mode === currentTrackerFilter);
      const el = document.getElementById("allTrackersList");
      el.innerHTML = list.length
        ? list.map(renderTrackerCardHtml).join("")
        : `<div class="card-sub">No trackers in this mode yet. Tap + Create Tracker to add one.</div>`;
    }

    function openCreateTrackerModal() {
      openModal(`
        <div class="nx-tracker-create-head"><span class="nx-eyebrow">BUILD YOUR ROUTINE</span><h3>Create a tracker</h3><p>Choose a category. Your tracker gets its own visual identity.</p></div>
        <div class="nx-tracker-category-preview"><img id="newTrkCategoryArt" src="./assets/tracker-personal.svg" alt="Selected tracker category illustration"><div><span>SELECTED CATEGORY</span><b id="newTrkCategoryLabel">Personal growth</b></div></div>
        <label class="card-sub nx-tracker-form-label">Tracker name<input type="text" id="newTrkTitle" class="input" placeholder="e.g. SSC CGL daily preparation" maxlength="70"></label>
        <label class="card-sub nx-tracker-form-label">Choose a category
          <select id="newTrkCategory" class="select" onchange="updateTrackerCategoryPreview(this.value)">
            <option value="study">Study & exams</option><option value="fitness">Fitness & movement</option><option value="hydration">Hydration</option><option value="mindfulness">Mindfulness</option><option value="sleep">Sleep & recovery</option><option value="reading">Reading</option><option value="personal" selected>Personal growth</option>
          </select>
        </label>
        <label class="card-sub nx-tracker-form-label">Tracker mode
          <select id="newTrkMode" class="select"><option value="sprint">Sprint · focused daily actions</option><option value="freestyle">Freestyle · flexible ongoing habits</option><option value="end-date">End-date goal</option></select>
        </label>
        <label class="card-sub nx-tracker-form-label">Target end date <span class="nx-field-hint">Optional</span><input type="date" id="newTrkEndDate" class="input"></label>
        <div class="nx-tracker-form-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="createTracker()">Create tracker</button></div>
      `);
      updateTrackerCategoryPreview("personal");
    }

    function createTracker() {
      const title = document.getElementById("newTrkTitle").value.trim();
      const mode = document.getElementById("newTrkMode").value;
      const endDate = document.getElementById("newTrkEndDate").value;
      const category = document.getElementById("newTrkCategory").value;
      if (!title) { showToast("Please enter a tracker title"); return; }
      state.trackers.unshift({
        id: "trk_" + Date.now(),
        title,
        category,
        mode,
        endDate,
        tasks: []
      });
      saveState();
      closeModal();
      renderHomeTrackers();
      renderAllTrackers();
      showToast("Tracker created!");
    }

    function openEditTrackerModal(trkId) {
      const trk = state.trackers.find(t => t.id === trkId);
      if (!trk) return;
      openModal(`
        <div class="nx-tracker-create-head"><span class="nx-eyebrow">UPDATE YOUR ROUTINE</span><h3>Edit tracker</h3><p>Keep its category and goals aligned with your routine.</p></div>
        <label class="card-sub nx-tracker-form-label">Tracker name
          <input type="text" id="editTrkTitle" class="input" value="${escapeHtml(trk.title)}" maxlength="70">
        </label>
        <label class="card-sub nx-tracker-form-label">Category
          <select id="editTrkCategory" class="select">
            <option value="study" ${trk.category === "study" ? "selected" : ""}>Study & exams</option>
            <option value="fitness" ${trk.category === "fitness" ? "selected" : ""}>Fitness & movement</option>
            <option value="hydration" ${trk.category === "hydration" ? "selected" : ""}>Hydration</option>
            <option value="mindfulness" ${trk.category === "mindfulness" ? "selected" : ""}>Mindfulness</option>
            <option value="sleep" ${trk.category === "sleep" ? "selected" : ""}>Sleep & recovery</option>
            <option value="reading" ${trk.category === "reading" ? "selected" : ""}>Reading</option>
            <option value="personal" ${!trk.category || trk.category === "personal" ? "selected" : ""}>Personal growth</option>
          </select>
        </label>
        <div style="margin-bottom:10px;">
          <label class="card-sub">Mode</label>
          <select id="editTrkMode" class="select">
            <option value="sprint" ${trk.mode === "sprint" ? "selected" : ""}>⚡ Sprint Mode</option>
            <option value="freestyle" ${trk.mode === "freestyle" ? "selected" : ""}>🌊 Freestyle Mode</option>
            <option value="end-date" ${trk.mode === "end-date" ? "selected" : ""}>📅 End-Date Goal</option>
          </select>
        </div>
        <div style="margin-bottom:14px;">
          <label class="card-sub">End Date (Optional)</label>
          <input type="date" id="editTrkEnd" class="input" value="${trk.endDate || ""}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="saveTrackerEdit('${trkId}')">Save Changes</button>
        </div>
      `);
    }

    function saveTrackerEdit(trkId) {
      const trk = state.trackers.find(t => t.id === trkId);
      if (!trk) return;
      const title = document.getElementById("editTrkTitle").value.trim();
      if (!title) { showToast("Title cannot be empty"); return; }
      trk.title = title;
      trk.category = document.getElementById("editTrkCategory")?.value || trk.category || "personal";
      trk.mode = document.getElementById("editTrkMode").value;
      trk.endDate = document.getElementById("editTrkEnd").value;
      saveState();
      closeModal();
      renderHomeTrackers();
      renderAllTrackers();
      showToast("Tracker updated");
    }

    function confirmDeleteTracker(trkId) {
      openModal(`
        <h3 style="margin-bottom:8px;">Delete Tracker?</h3>
        <p class="card-sub" style="margin-bottom:16px;">This will remove the tracker and its tasks from your device.</p>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" onclick="closeModal()">Cancel</button>
          <button class="btn btn-danger" onclick="deleteTrackerConfirmed('${trkId}')">Delete</button>
        </div>
      `);
    }

    function deleteTrackerConfirmed(trkId) {
      state.trackers = state.trackers.filter(t => t.id !== trkId);
      saveState();
      closeModal();
      renderHomeTrackers();
      renderAllTrackers();
      showToast("Tracker deleted");
    }

    function openAddTaskToTrackerModal(trkId) {
      openModal(`
        <h3 style="margin-bottom:10px;">Add Task to Tracker</h3>
        <input type="text" id="newTrkTaskText" class="input" placeholder="e.g., Solve 50 Reasoning PYQs" style="margin-bottom:14px;" />
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="addTaskToTracker('${trkId}')">Add Task</button>
        </div>
      `);
    }

    function addTaskToTracker(trkId) {
      const trk = state.trackers.find(t => t.id === trkId);
      const txt = document.getElementById("newTrkTaskText").value.trim();
      if (!trk || !txt) return;
      trk.tasks.push({ id: "tsk_" + Date.now(), text: txt, done: false });
      saveState();
      closeModal();
      renderHomeTrackers();
      renderAllTrackers();
      showToast("Task added");
    }

    function toggleTrackerTask(trkId, taskId) {
      const trk = state.trackers.find(t => t.id === trkId);
      if (!trk) return;
      const t = trk.tasks.find(x => x.id === taskId);
      if (t) t.done = !t.done;
      saveState();
      renderHomeTrackers();
      renderAllTrackers();
    }

    function deleteTrackerTask(trkId, taskId) {
      const trk = state.trackers.find(t => t.id === trkId);
      if (!trk) return;
      trk.tasks = trk.tasks.filter(x => x.id !== taskId);
      saveState();
      renderHomeTrackers();
      renderAllTrackers();
    }

    /* =====================================================================
       2. DISCIPLINE SANCTUARY (7/10/14/UNLIMITED, TICK/CROSS, HISTORY, PILLARS)
       ===================================================================== */
    function renderDiscipline() {
      document.getElementById("disciplineProgramSelect").value = state.discipline.program || "14";
      const hist = state.discipline.dayHistory || {};
      const entries = Object.entries(hist);
      const doneDays = entries.filter(([, v]) => v === "done").length;
      const missedDays = entries.filter(([, v]) => v === "missed").length;

      let streak = 0;
      for (let i = 0; i < 60; i++) {
        const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
        if (hist[d] === "done") streak++;
        else if (i > 0) break;
      }

      document.getElementById("discStreakVal").textContent = streak + " Days";
      document.getElementById("discDoneDaysVal").textContent = doneDays;
      document.getElementById("discMissedDaysVal").textContent = missedDays;

      document.querySelectorAll("#intensityChips .chip").forEach(c => {
        c.classList.toggle("active", c.getAttribute("data-intensity") === state.discipline.intensity);
      });

      const listEl = document.getElementById("disciplineChecklist");
      listEl.innerHTML = state.discipline.rules.map(rule => `
        <div class="task-row">
          <span style="font-size:0.86rem;flex:1;${rule.status === "done" ? "color:var(--accent-green);font-weight:600;" : rule.status === "missed" ? "color:var(--accent-rose);" : ""}">
            ${escapeHtml(rule.text)}
          </span>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-sm ${rule.status === "done" ? "btn-primary" : ""}" onclick="setRuleStatus('${rule.id}', 'done')">✓</button>
            <button class="btn btn-sm ${rule.status === "missed" ? "btn-danger" : ""}" onclick="setRuleStatus('${rule.id}', 'missed')">×</button>
          </div>
        </div>
      `).join("");

      const pillarsEl = document.getElementById("lifePillarsList");
      pillarsEl.innerHTML = (state.discipline.pillars || []).map((p, idx) => `
        <div style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:600;margin-bottom:4px;">
            <span>${escapeHtml(p.name)}</span>
            <span>${p.progress}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${p.progress}%"></div>
          </div>
        </div>
      `).join("");

      const calEl = document.getElementById("disciplineCalendar");
      let cells = "";
      for (let i = 13; i >= 0; i--) {
        const dObj = new Date(Date.now() - i * 86400000);
        const key = dObj.toISOString().slice(0, 10);
        const st = hist[key] || "";
        cells += `<div class="cal-day ${st}">${dObj.getDate()}<span style="font-size:0.65rem;">${st === "done" ? "✓" : st === "missed" ? "×" : "•"}</span></div>`;
      }
      calEl.innerHTML = cells;
    }

    function switchDisciplineProgram(val) {
      state.discipline.program = val;
      saveState();
      renderDiscipline();
      showToast("Discipline program updated");
    }

    function setDisciplineIntensity(val) {
      state.discipline.intensity = val;
      saveState();
      renderDiscipline();
    }

    function setRuleStatus(ruleId, status) {
      const r = state.discipline.rules.find(x => x.id === ruleId);
      if (r) r.status = r.status === status ? "pending" : status;
      saveState();
      renderDiscipline();
    }

    function markDisciplineDayStatus(status) {
      state.discipline.dayHistory[todayStr()] = status;
      saveState();
      renderDiscipline();
      showToast(status === "done" ? "🔥 Today's Sankalp marked Complete!" : "Logged as Missed Day — rise stronger tomorrow.");
    }

    function openAddDisciplineTaskModal() {
      openModal(`
        <h3 style="margin-bottom:10px;">Add Discipline Rule</h3>
        <input type="text" id="newDiscRuleText" class="input" placeholder="e.g., No social media before 7 PM" style="margin-bottom:14px;" />
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="addDisciplineRule()">Add Rule</button>
        </div>
      `);
    }

    function addDisciplineRule() {
      const txt = document.getElementById("newDiscRuleText").value.trim();
      if (!txt) return;
      state.discipline.rules.push({ id: "r_" + Date.now(), text: txt, status: "pending" });
      saveState();
      closeModal();
      renderDiscipline();
    }

    /* =====================================================================
       3. STUDY SPACE (FOCUS TIMER, PRESETS, CUSTOM, STOPWATCH, SUBJECTS)
       ===================================================================== */
    let timerSeconds = 25 * 60;
    let timerTotalSeconds = 25 * 60;
    let timerMode = "Focus 25";
    let isStopwatch = false;
    let timerInterval = null;

    function renderStudy() {
      const sel = document.getElementById("studySubjectSelect");
      sel.innerHTML = state.study.subjects.map(s => `<option value="${escapeHtml(s)}" ${s === state.study.activeSubject ? "selected" : ""}>${escapeHtml(s)}</option>`).join("");
      document.getElementById("timerSubjectBadge").textContent = state.study.activeSubject;

      const histEl = document.getElementById("studyHistoryList");
      const totalMins = state.study.history.reduce((acc, s) => acc + (s.minutes || 0), 0);
      document.getElementById("totalStudySummary").textContent = `${totalMins} mins total logged`;

      histEl.innerHTML = state.study.history.length
        ? state.study.history.slice(0, 12).map(s => `
            <div class="task-row">
              <div>
                <div style="font-weight:700;font-size:0.86rem;">${escapeHtml(s.subject)} — ${escapeHtml(s.mode)}</div>
                <div class="card-sub">${escapeHtml(s.topic || "Focused Session")} • ${s.date}</div>
              </div>
              <span class="streak-pill">${s.minutes}m</span>
            </div>
          `).join("")
        : `<div class="card-sub">No study sessions logged yet. Start your first timer above!</div>`;
    }

    function updateTimerDisplay() {
      const mins = Math.floor(timerSeconds / 60);
      const secs = timerSeconds % 60;
      document.getElementById("timerDisplay").textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
      const circle = document.getElementById("timerProgressCircle");
      const circumference = 615.75;
      if (isStopwatch) {
        circle.style.strokeDashoffset = 0;
      } else {
        const ratio = timerTotalSeconds > 0 ? timerSeconds / timerTotalSeconds : 0;
        circle.style.strokeDashoffset = circumference * (1 - ratio);
      }
    }

    function selectTimerPreset(label, mins, btn) {
      clearInterval(timerInterval);
      timerInterval = null;
      isStopwatch = false;
      timerMode = label;
      timerSeconds = mins * 60;
      timerTotalSeconds = mins * 60;
      document.getElementById("timerModeLabel").textContent = label;
      document.getElementById("timerStartPauseBtn").textContent = "▶ Start";
      document.querySelectorAll("#studyModeChips .chip").forEach(c => c.classList.remove("active"));
      if (btn) btn.classList.add("active");
      updateTimerDisplay();
    }

    function selectStopwatchMode(btn) {
      clearInterval(timerInterval);
      timerInterval = null;
      isStopwatch = true;
      timerMode = "Stopwatch";
      timerSeconds = 0;
      timerTotalSeconds = 0;
      document.getElementById("timerModeLabel").textContent = "Stopwatch";
      document.getElementById("timerStartPauseBtn").textContent = "▶ Start";
      document.querySelectorAll("#studyModeChips .chip").forEach(c => c.classList.remove("active"));
      if (btn) btn.classList.add("active");
      updateTimerDisplay();
    }

    function openCustomTimerModal() {
      openModal(`
        <h3 style="margin-bottom:10px;">Custom Study Session</h3>
        <label class="card-sub">Duration in Minutes (1–180)</label>
        <input type="number" id="customTimerMins" class="input" min="1" max="180" value="50" style="margin:6px 0 14px;" />
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="applyCustomTimer()">Set Timer</button>
        </div>
      `);
    }

    function applyCustomTimer() {
      const m = Math.max(1, Math.min(180, parseInt(document.getElementById("customTimerMins").value || "50", 10)));
      closeModal();
      selectTimerPreset(`Custom (${m}m)`, m, null);
    }

    function toggleStudyTimer() {
      const btn = document.getElementById("timerStartPauseBtn");
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        btn.textContent = "▶ Resume";
        return;
      }
      btn.textContent = "⏸ Pause";
      timerInterval = setInterval(() => {
        if (isStopwatch) {
          timerSeconds++;
          updateTimerDisplay();
        } else if (timerSeconds > 0) {
          timerSeconds--;
          updateTimerDisplay();
        } else {
          clearInterval(timerInterval);
          timerInterval = null;
          btn.textContent = "▶ Start";
          completeStudySessionNow();
        }
      }, 1000);
    }

    function resetStudyTimer() {
      clearInterval(timerInterval);
      timerInterval = null;
      timerSeconds = isStopwatch ? 0 : timerTotalSeconds;
      document.getElementById("timerStartPauseBtn").textContent = "▶ Start";
      updateTimerDisplay();
    }

    function completeStudySessionNow() {
      clearInterval(timerInterval);
      timerInterval = null;
      document.getElementById("timerStartPauseBtn").textContent = "▶ Start";
      const elapsedMins = isStopwatch
        ? Math.max(1, Math.round(timerSeconds / 60))
        : Math.max(1, Math.round((timerTotalSeconds - timerSeconds) / 60) || Math.round(timerTotalSeconds / 60));
      const topic = document.getElementById("studyTopicInput").value.trim();
      state.study.history.unshift({
        id: "st_" + Date.now(),
        subject: state.study.activeSubject,
        mode: timerMode,
        topic,
        minutes: elapsedMins,
        date: todayStr()
      });
      saveState();
      renderStudy();
      showToast(`✓ Logged ${elapsedMins} mins of ${state.study.activeSubject}!`);
    }

    function updateActiveSubject(val) {
      state.study.activeSubject = val;
      saveState();
      document.getElementById("timerSubjectBadge").textContent = val;
    }

    function openAddSubjectModal() {
      openModal(`
        <h3 style="margin-bottom:10px;">Add Study Subject</h3>
        <input type="text" id="newSubjectName" class="input" placeholder="e.g., Current Affairs" style="margin-bottom:14px;" />
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="addStudySubject()">Add</button>
        </div>
      `);
    }

    function addStudySubject() {
      const s = document.getElementById("newSubjectName").value.trim();
      if (!s) return;
      if (!state.study.subjects.includes(s)) state.study.subjects.push(s);
      state.study.activeSubject = s;
      saveState();
      closeModal();
      renderStudy();
    }

    function toggleStudyMusicDrawer() {
      const d = document.getElementById("studyMusicDrawer");
      d.style.display = d.style.display === "none" ? "block" : "none";
    }

    /* =====================================================================
       4. MINDFUL MOMENTS (HINDI/ENGLISH GUIDED + BOX BREATHING)
       ===================================================================== */
    let medLang = "en";
    let medDuration = 5;
    let medRemaining = 300;
    let medInterval = null;
    let activeMedSession = null;

    const MEDITATION_PROGRAMS = [
      {
        id: "med_focus",
        enTitle: "Laser Exam Focus & Clarity",
        hiTitle: "एकाग्रता और मानसिक स्पष्टता ध्यान",
        enScript: "Close your eyes gently. Feel the cool underwater stillness around you. Inhale clarity, exhale scattered thoughts. Bring your full awareness to the point between your eyebrows.",
        hiScript: "अपनी आँखें कोमलता से बंद करें। अपने चारों ओर गहरे शांत जल की शीतलता महसूस करें। गहरी श्वास के साथ एकाग्रता भीतर लें और भटकाव बाहर छोड़ें।"
      },
      {
        id: "med_calm",
        enTitle: "Stress Release & Overthinking Reset",
        hiTitle: "तनाव मुक्ति और शांत मन साधना",
        enScript: "Let your shoulders drop away from your ears. Notice each breath rising like gentle bubbles toward sunlight. Nothing needs to be solved in this moment—simply observe and rest.",
        hiScript: "अपने कंधों को ढीला छोड़ दें। हर श्वास को सूर्य की किरणों की ओर उठते हुए शांत बुलबुलों की तरह देखें। इस क्षण कुछ भी सिद्ध नहीं करना है—बस शांत रहें।"
      },
      {
        id: "med_sleep",
        enTitle: "Deep Night Relaxation",
        hiTitle: "गहरी विश्राम और निद्रा ध्यान",
        enScript: "Scan slowly from the crown of your head down to your toes, releasing all tension with every slow exhalation.",
        hiScript: "सिर से लेकर पैरों तक पूरे शरीर को धीरे-धीरे शिथिल करें और प्रत्येक प्रश्वास के साथ सारी थकान छोड़ दें।"
      }
    ];

    function renderMindful() {
      const el = document.getElementById("meditationSessionCards");
      el.innerHTML = MEDITATION_PROGRAMS.map(p => `
        <div class="task-row" style="align-items:center;">
          <div>
            <div style="font-weight:700;font-size:0.88rem;">${medLang === "hi" ? p.hiTitle : p.enTitle}</div>
            <div class="card-sub">${medDuration} mins • ${medLang === "hi" ? "हिंदी निर्देशित" : "English Guided"}</div>
          </div>
          <button class="btn btn-primary btn-sm" onclick="startMeditationSession('${p.id}')">▶ Begin</button>
        </div>
      `).join("");
    }

    function setMeditationLang(lang) {
      medLang = lang;
      document.getElementById("medLangEn").classList.toggle("active", lang === "en");
      document.getElementById("medLangHi").classList.toggle("active", lang === "hi");
      renderMindful();
    }

    function setMeditationDuration(mins, btn) {
      medDuration = mins;
      document.querySelectorAll("#medDurationChips .chip").forEach(c => c.classList.remove("active"));
      if (btn) btn.classList.add("active");
      renderMindful();
    }

    function startMeditationSession(id) {
      activeMedSession = MEDITATION_PROGRAMS.find(x => x.id === id);
      if (!activeMedSession) return;
      clearInterval(medInterval);
      medRemaining = medDuration * 60;
      document.getElementById("activeMeditationPanel").style.display = "block";
      document.getElementById("activeMedTitle").textContent = medLang === "hi" ? activeMedSession.hiTitle : activeMedSession.enTitle;
      document.getElementById("activeMedPrompt").textContent = medLang === "hi" ? activeMedSession.hiScript : activeMedSession.enScript;
      speakCurrentMeditationPrompt();
      playCategoryQuick("Meditation");
      runMeditationClock();
    }

    function runMeditationClock() {
      clearInterval(medInterval);
      document.getElementById("medRunBtn").textContent = "⏸ Pause";
      medInterval = setInterval(() => {
        if (medRemaining > 0) {
          medRemaining--;
          const m = Math.floor(medRemaining / 60);
          const s = medRemaining % 60;
          document.getElementById("activeMedTimer").textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
        } else {
          stopMeditationSession(true);
        }
      }, 1000);
    }

    function toggleMeditationRun() {
      if (medInterval) {
        clearInterval(medInterval);
        medInterval = null;
        document.getElementById("medRunBtn").textContent = "▶ Resume";
      } else {
        runMeditationClock();
      }
    }

    function speakCurrentMeditationPrompt() {
      try {
        if (!("speechSynthesis" in window) || !activeMedSession) return;
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(medLang === "hi" ? activeMedSession.hiScript : activeMedSession.enScript);
        utter.lang = medLang === "hi" ? "hi-IN" : "en-US";
        utter.rate = 0.88;
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    }

    function stopMeditationSession(logIt) {
      clearInterval(medInterval);
      medInterval = null;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      document.getElementById("activeMeditationPanel").style.display = "none";
      if (logIt && activeMedSession) {
        state.meditationSessions.unshift({
          id: "med_" + Date.now(),
          title: medLang === "hi" ? activeMedSession.hiTitle : activeMedSession.enTitle,
          minutes: medDuration,
          lang: medLang,
          date: todayStr()
        });
        saveState();
        showToast(`🪷 Logged ${medDuration} mins of Mindful Meditation`);
      }
    }

    /* Breathing Orb */
    let breathPattern = "box";
    let breathTimer = null;
    let breathRunning = false;

    function setBreathPattern(p, btn) {
      breathPattern = p;
      document.querySelectorAll("#breathPatternChips .chip").forEach(c => c.classList.remove("active"));
      if (btn) btn.classList.add("active");
    }

    function toggleBreathingExercise() {
      const orb = document.getElementById("breathOrb");
      const inst = document.getElementById("breathInstruction");
      const btn = document.getElementById("breathToggleBtn");
      if (breathRunning) {
        breathRunning = false;
        clearTimeout(breathTimer);
        orb.className = "breath-orb";
        orb.textContent = "Ready";
        inst.textContent = "Breathing paused";
        btn.textContent = "Start Breathing";
        return;
      }
      breathRunning = true;
      btn.textContent = "Stop";
      const phases = breathPattern === "box"
        ? [{ label: "Inhale 4s", cls: "inhale", ms: 4000 }, { label: "Hold 4s", cls: "hold", ms: 4000 }, { label: "Exhale 4s", cls: "exhale", ms: 4000 }, { label: "Hold 4s", cls: "", ms: 4000 }]
        : breathPattern === "478"
        ? [{ label: "Inhale 4s", cls: "inhale", ms: 4000 }, { label: "Hold 7s", cls: "hold", ms: 7000 }, { label: "Exhale 8s", cls: "exhale", ms: 8000 }]
        : [{ label: "Inhale 5s", cls: "inhale", ms: 5000 }, { label: "Exhale 5s", cls: "exhale", ms: 5000 }];

      let idx = 0;
      const step = () => {
        if (!breathRunning) return;
        const ph = phases[idx % phases.length];
        orb.className = "breath-orb " + ph.cls;
        orb.textContent = ph.label;
        inst.textContent = "Follow the luminous orb smoothly";
        idx++;
        breathTimer = setTimeout(step, ph.ms);
      };
      step();
    }

    /* =====================================================================
       6. NEXORA FLOW — REAL HTML5 MP3 PLAYER (HOLIZNACC0 + PURRPLE CAT)
       ===================================================================== */
    const TRACK_LIBRARY = [
      /* 10 Proposed HoliznaCC0 CC0 Tracks (FMA Public Domain) */
      { id: "hz_1", title: "Calm Currents", artist: "HoliznaCC0", category: "Deep Focus", duration: "2:34", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Calm Currents ( Lofi , Relax , Calm ).mp3", art: "./nexora-home-scene.jpg" },
      { id: "hz_2", title: "Ease into Night", artist: "HoliznaCC0", category: "Sleep & Dreamscape", duration: "2:48", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Ease into Night ( Lofi , Relax , Chill ).mp3", art: "./1000030588.jpg" },
      { id: "hz_3", title: "Lucid", artist: "HoliznaCC0", category: "Meditation", duration: "2:22", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Lucid ( Lofi , Dreamy , Chill ).mp3", art: "./1000030582.png" },
      { id: "hz_4", title: "Moon Unit", artist: "HoliznaCC0", category: "Study Ambience", duration: "2:41", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Moon Unit ( Lofi , Reflection , Dreamy ).mp3", art: "./1000030581.png" },
      { id: "hz_5", title: "Peaceful Drift", artist: "HoliznaCC0", category: "Nature Sounds", duration: "2:19", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Peaceful Drift ( Lofi , Nostalgic , Calm ).mp3", art: "./nexora-home-scene.jpg" },
      { id: "hz_6", title: "One Night In France", artist: "HoliznaCC0", category: "Relax & Break", duration: "2:36", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - One Night In France ( Lofi, Nostalgic, Chill ).mp3", art: "./1000030580.png" },
      { id: "hz_7", title: "Still Life", artist: "HoliznaCC0", category: "Deep Focus", duration: "2:29", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Still Life ( Lofi , Chill , Nostalgic ).mp3", art: "./1000030581.png" },
      { id: "hz_8", title: "Tetrapod", artist: "HoliznaCC0", category: "Relax & Break", duration: "2:15", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Tetrapod ( LoFi , Relaxing ).mp3.mp3", art: "./1000030582.png" },
      { id: "hz_9", title: "Tokyo Sunset", artist: "HoliznaCC0", category: "Study Ambience", duration: "2:52", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Tokyo Sunset ( Lofi , Peaceful , Soft ).mp3", art: "./nexora-home-scene.jpg" },
      { id: "hz_10", title: "Warm Fuzz", artist: "HoliznaCC0", category: "Sleep & Dreamscape", duration: "2:30", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Warm Fuzz ( LoFi , Retro ).mp3", art: "./1000030588.jpg" },

      /* Verified Purrple Cat CC BY 4.0 HTTPS MP3 Streams across all 6 Categories */
      { id: "pc_1", title: "Cozy Fireplace", artist: "Purrple Cat", category: "Deep Focus", duration: "2:56", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-CozyFireplace-01-CozyFireplace.mp3", art: "./nexora-study-scene.png" },
      { id: "pc_2", title: "Still Waters", artist: "Purrple Cat", category: "Nature Sounds", duration: "3:12", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-StillWaters-01-StillWaters.mp3", art: "./nexora-mindful-scene.png" },
      { id: "pc_3", title: "Equinox", artist: "Purrple Cat", category: "Meditation", duration: "2:45", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-Equinox-01-Equinox.mp3", art: "./1000030582.png" },
      { id: "pc_4", title: "Midnight Snack", artist: "Purrple Cat", category: "Relax & Break", duration: "2:38", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-MidnightSnack-01-MidnightSnack.mp3", art: "./nexora-home-scene.jpg" },
      { id: "pc_5", title: "Field of Fireflies", artist: "Purrple Cat", category: "Sleep & Dreamscape", duration: "3:04", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-FieldOfFireflies-01-FieldOfFireflies.mp3", art: "./1000030588.jpg" },
      { id: "pc_6", title: "Green Tea", artist: "Purrple Cat", category: "Study Ambience", duration: "2:50", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-GreenTea-01-GreenTea.mp3", art: "./1000030581.png" }
    ];

    const audioEl = document.getElementById("nexoraAudio");
    let currentTrackIdx = 0;
    let flowCategory = "All";
    let flowCollection = "all";
    let isShuffle = false;
    let repeatMode = "off"; // off | all | one
    let sleepTimerTimeout = null;

    function formatSecs(sec) {
      if (!isFinite(sec) || sec < 0) return "0:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${String(s).padStart(2, "0")}`;
    }

    audioEl.addEventListener("timeupdate", () => {
      if (!audioEl.duration) return;
      const pct = (audioEl.currentTime / audioEl.duration) * 100;
      document.getElementById("audioSeekBar").value = pct;
      document.getElementById("audioCurrentTime").textContent = formatSecs(audioEl.currentTime);
      document.getElementById("audioDuration").textContent = formatSecs(audioEl.duration);
    });

    audioEl.addEventListener("ended", () => {
      if (repeatMode === "one") {
        audioEl.currentTime = 0;
        audioEl.play().catch(() => {});
      } else {
        nextTrack();
      }
    });

    audioEl.addEventListener("error", () => {
      const trk = TRACK_LIBRARY[currentTrackIdx];
      showToast(`Audio file not found in repo yet: ${trk ? trk.title : "track"} — switching to HTTPS stream`);
      const fallbackIdx = TRACK_LIBRARY.findIndex(t => t.src.startsWith("https://"));
      if (fallbackIdx >= 0 && fallbackIdx !== currentTrackIdx) {
        playTrackById(TRACK_LIBRARY[fallbackIdx].id);
      }
    });

    function playTrackById(trackId) {
      const idx = TRACK_LIBRARY.findIndex(t => t.id === trackId);
      if (idx < 0) return;
      currentTrackIdx = idx;
      const trk = TRACK_LIBRARY[idx];
      audioEl.src = trk.src;
      audioEl.play().then(() => {
        updatePlayerUi(true);
      }).catch(() => {
        updatePlayerUi(false);
      });

      if (!state.flow.recent.includes(trk.id)) {
        state.flow.recent.unshift(trk.id);
        state.flow.recent = state.flow.recent.slice(0, 15);
        saveState();
      }
      renderFlowTracks();
    }

    function updatePlayerUi(isPlaying) {
      const trk = TRACK_LIBRARY[currentTrackIdx];
      if (!trk) return;
      document.getElementById("flowCurrentTitle").textContent = `${trk.title} — ${trk.artist}`;
      document.getElementById("flowCurrentMeta").textContent = `${trk.category} • ${trk.license}`;
      document.getElementById("miniPlayerTitle").textContent = trk.title;
      document.getElementById("miniPlayerArtist").textContent = `${trk.artist} • ${trk.category}`;
      document.getElementById("miniPlayerArt").src = trk.art;
      document.getElementById("studyMusicStatus").textContent = `${isPlaying ? "Playing:" : "Paused:"} ${trk.title}`;
      const sym = isPlaying ? "⏸" : "▶";
      document.getElementById("miniPlayBtn").textContent = sym;
      document.getElementById("flowPlayPauseBtn").textContent = isPlaying ? "⏸ Pause" : "▶ Play";
    }

    function togglePlayPause() {
      if (!audioEl.src) {
        playTrackById(TRACK_LIBRARY[0].id);
        return;
      }
      if (audioEl.paused) {
        audioEl.play().then(() => updatePlayerUi(true)).catch(() => showToast("Tap a track to start audio"));
      } else {
        audioEl.pause();
        updatePlayerUi(false);
      }
    }

    function nextTrack() {
      if (isShuffle) {
        const next = Math.floor(Math.random() * TRACK_LIBRARY.length);
        playTrackById(TRACK_LIBRARY[next].id);
        return;
      }
      const next = (currentTrackIdx + 1) % TRACK_LIBRARY.length;
      if (next === 0 && repeatMode === "off" && audioEl.ended) {
        updatePlayerUi(false);
        return;
      }
      playTrackById(TRACK_LIBRARY[next].id);
    }

    function prevTrack() {
      const prev = (currentTrackIdx - 1 + TRACK_LIBRARY.length) % TRACK_LIBRARY.length;
      playTrackById(TRACK_LIBRARY[prev].id);
    }

    function seekAudio(val) {
      if (audioEl.duration) {
        audioEl.currentTime = (Number(val) / 100) * audioEl.duration;
      }
    }

    function setAudioVolume(val) {
      audioEl.volume = Math.max(0, Math.min(1, Number(val) / 100));
    }

    function toggleShuffle() {
      isShuffle = !isShuffle;
      document.getElementById("shuffleBtn").textContent = isShuffle ? "🔀 On" : "🔀 Off";
      showToast(isShuffle ? "Shuffle enabled" : "Shuffle off");
    }

    function cycleRepeat() {
      repeatMode = repeatMode === "off" ? "all" : repeatMode === "all" ? "one" : "off";
      document.getElementById("repeatBtn").textContent = repeatMode === "one" ? "🔂 One" : repeatMode === "all" ? "🔁 All" : "🔁 Off";
    }

    function setSleepTimer(minsStr) {
      clearTimeout(sleepTimerTimeout);
      const mins = parseInt(minsStr, 10);
      if (mins > 0) {
        sleepTimerTimeout = setTimeout(() => {
          audioEl.pause();
          updatePlayerUi(false);
          showToast("🌙 Sleep timer paused playback");
        }, mins * 60000);
        showToast(`Sleep timer set for ${mins} minutes`);
      }
    }

    function toggleFavoriteTrack(trackId, ev) {
      if (ev) ev.stopPropagation();
      const idx = state.flow.favorites.indexOf(trackId);
      if (idx >= 0) state.flow.favorites.splice(idx, 1);
      else state.flow.favorites.push(trackId);
      saveState();
      renderFlowTracks();
    }

    function setFlowCategory(cat, btn) {
      flowCategory = cat;
      document.querySelectorAll("#flowCategoryChips .chip").forEach(c => c.classList.remove("active"));
      if (btn) btn.classList.add("active");
      renderFlowTracks();
    }

    function setFlowCollection(col, btn) {
      flowCollection = col;
      ["flowTabAll", "flowTabFav", "flowTabRecent", "flowTabPlaylists"].forEach(id => {
        document.getElementById(id).classList.remove("active");
      });
      if (btn) btn.classList.add("active");
      renderFlowTracks();
    }

    function playCategoryQuick(cat) {
      const found = TRACK_LIBRARY.find(t => t.category === cat);
      if (found) playTrackById(found.id);
    }

    function handleLocalMp3Upload(ev) {
      const files = Array.from(ev.target.files || []);
      if (!files.length) return;
      files.forEach((file, idx) => {
        const blobUrl = URL.createObjectURL(file);
        TRACK_LIBRARY.unshift({
          id: "local_" + Date.now() + "_" + idx,
          title: file.name.replace(/\.mp3$/i, ""),
          artist: "Local Device Audio",
          category: "Deep Focus",
          duration: "MP3",
          license: "User Local File",
          sourceUrl: "",
          src: blobUrl,
          art: "./nexora-home-scene.jpg"
        });
      });
      renderFlowTracks();
      playTrackById(TRACK_LIBRARY[0].id);
      showToast(`Loaded ${files.length} local MP3 file(s)`);
    }

    function renderFlowTracks() {
      const q = (document.getElementById("flowSearchInput")?.value || "").toLowerCase().trim();
      let list = TRACK_LIBRARY.slice();
      if (flowCategory !== "All") list = list.filter(t => t.category === flowCategory);
      if (flowCollection === "favorites") list = list.filter(t => state.flow.favorites.includes(t.id));
      if (flowCollection === "recent") list = state.flow.recent.map(id => TRACK_LIBRARY.find(t => t.id === id)).filter(Boolean);
      if (q) list = list.filter(t => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));

      const container = document.getElementById("flowTracksContainer");
      if (flowCollection === "playlists") {
        container.innerHTML = `
          <div style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
            <strong>Your Custom Playlists</strong>
            <button class="btn btn-primary btn-sm" onclick="openCreatePlaylistModal()">+ New Playlist</button>
          </div>
          ${state.flow.playlists.map(pl => `
            <div class="task-row">
              <div>
                <div style="font-weight:700;">📑 ${escapeHtml(pl.name)}</div>
                <div class="card-sub">${pl.trackIds.length} tracks</div>
              </div>
              <button class="btn btn-sm btn-primary" onclick="if('${pl.trackIds[0] || ""}') playTrackById('${pl.trackIds[0] || "hz_1"}')">▶ Play</button>
            </div>
          `).join("")}
        `;
        return;
      }

      container.innerHTML = list.length ? list.map(trk => {
        const isCur = TRACK_LIBRARY[currentTrackIdx]?.id === trk.id;
        const isFav = state.flow.favorites.includes(trk.id);
        return `
          <div class="track-item ${isCur ? "playing" : ""}" onclick="playTrackById('${trk.id}')">
            <img src="${trk.art}" alt="${escapeHtml(trk.title)}" style="width:46px;height:46px;border-radius:10px;object-fit:cover;" onerror="this.src='./nexora-home-scene.jpg'" />
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(trk.title)}</div>
              <div class="card-sub">${escapeHtml(trk.artist)} • ${trk.category} • ${trk.license}</div>
            </div>
            <span class="card-sub">${trk.duration}</span>
            <button class="btn btn-sm" onclick="toggleFavoriteTrack('${trk.id}', event)" aria-label="Favorite">${isFav ? "♥" : "♡"}</button>
          </div>
        `;
      }).join("") : `<div class="card-sub">No tracks match your current filter.</div>`;
    }

    function openCreatePlaylistModal() {
      openModal(`
        <h3 style="margin-bottom:10px;">Create Music Playlist</h3>
        <input type="text" id="newPlaylistName" class="input" placeholder="e.g., Morning Shorthand Flow" style="margin-bottom:14px;" />
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="createPlaylist()">Create</button>
        </div>
      `);
    }

    function createPlaylist() {
      const name = document.getElementById("newPlaylistName").value.trim();
      if (!name) return;
      const curId = TRACK_LIBRARY[currentTrackIdx]?.id || "hz_1";
      state.flow.playlists.push({ id: "pl_" + Date.now(), name, trackIds: [curId] });
      saveState();
      closeModal();
      renderFlowTracks();
      showToast("Playlist created");
    }

    function openFullScreenPlayer() {
      const trk = TRACK_LIBRARY[currentTrackIdx] || TRACK_LIBRARY[0];
      openModal(`
        <div style="text-align:center;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <span class="scene-badge" style="margin:0;">🎧 NEXORA FLOW</span>
            <button class="icon-btn" onclick="closeModal()">✕</button>
          </div>
          <img src="${trk.art}" alt="${escapeHtml(trk.title)}" style="width:210px;height:210px;border-radius:24px;object-fit:cover;margin:0 auto 14px;border:1px solid var(--border-glow);box-shadow:var(--shadow-glow);" onerror="this.src='./nexora-home-scene.jpg'" />
          <h3 style="font-size:1.25rem;">${escapeHtml(trk.title)}</h3>
          <div class="card-sub" style="margin-bottom:6px;">${escapeHtml(trk.artist)} • ${trk.category}</div>
          <div class="badge-verified" style="margin-bottom:16px;">${escapeHtml(trk.license)}</div>
          <div style="display:flex;justify-content:center;gap:14px;align-items:center;margin-bottom:14px;">
            <button class="btn" onclick="prevTrack(); openFullScreenPlayer();">⏮ Prev</button>
            <button class="btn btn-primary" onclick="togglePlayPause()">⏯ Play / Pause</button>
            <button class="btn" onclick="nextTrack(); openFullScreenPlayer();">Next ⏭</button>
          </div>
          ${trk.sourceUrl ? `<a href="${trk.sourceUrl}" target="_blank" rel="noopener" class="card-sub" style="text-decoration:underline;">Verify Artist &amp; License Source ↗</a>` : ""}
        </div>
      `);
    }

    /* =====================================================================
       7. HYDRATION TRACKER
       ===================================================================== */
    function logWater(ml) {
      const k = todayStr();
      state.hydration.logs[k] = (state.hydration.logs[k] || 0) + ml;
      saveState();
      renderHydration();
      showToast(`💧 +${ml} ml logged`);
    }

    function resetTodayWater() {
      state.hydration.logs[todayStr()] = 0;
      saveState();
      renderHydration();
      showToast("Today's water counter reset");
    }

    function openHydrationGoalModal() {
      openModal(`
        <h3 style="margin-bottom:10px;">Set Daily Hydration Target</h3>
        <input type="number" id="newHydroGoal" class="input" min="500" max="8000" step="250" value="${state.hydration.goalMl || 3000}" style="margin-bottom:14px;" />
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="saveHydroGoal()">Save Target</button>
        </div>
      `);
    }

    function saveHydroGoal() {
      state.hydration.goalMl = Math.max(500, parseInt(document.getElementById("newHydroGoal").value || "3000", 10));
      saveState();
      closeModal();
      renderHydration();
    }

    function renderHydration() {
      const todayMl = state.hydration.logs[todayStr()] || 0;
      const goal = state.hydration.goalMl || 3000;
      const pct = Math.min(100, Math.round((todayMl / goal) * 100));
      document.getElementById("hydroTodayVal").textContent = todayMl + " ml";
      document.getElementById("hydroGoalVal").textContent = goal + " ml";
      document.getElementById("hydroPctVal").textContent = pct + "%";
      document.getElementById("hydroProgressBar").style.width = pct + "%";

      let bars = "";
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000);
        const key = d.toISOString().slice(0, 10);
        const val = state.hydration.logs[key] || 0;
        const w = Math.min(100, Math.round((val / goal) * 100));
        bars += `
          <div style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:3px;">
              <span>${key}</span><span>${val} / ${goal} ml</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${w}%"></div></div>
          </div>
        `;
      }
      document.getElementById("hydrationHistoryBars").innerHTML = bars;
    }

    /* =====================================================================
       8 & 9. SOCIAL, REVIEWS, LEADERBOARD & SUPABASE BACKEND
       ===================================================================== */
    function setSocialTab(tab, btn) {
      document.querySelectorAll("#view-social .chip").forEach(c => c.classList.remove("active"));
      if (btn) btn.classList.add("active");
      ["socialFeedView", "socialSearchView", "socialNotificationsView", "socialReviewsView"].forEach(id => {
        document.getElementById(id).style.display = "none";
      });
      if (tab === "feed") { document.getElementById("socialFeedView").style.display = "block"; loadSocialFeed(); }
      if (tab === "search") { document.getElementById("socialSearchView").style.display = "block"; }
      if (tab === "notifications") { document.getElementById("socialNotificationsView").style.display = "block"; loadNotifications(); }
      if (tab === "reviews") { document.getElementById("socialReviewsView").style.display = "block"; loadAppReviews(); }
    }

    async function loadSocialFeed() {
      const listEl = document.getElementById("socialPostsList");
      if (!sb) {
        listEl.innerHTML = `<div class="card-sub">Community Feed: <span class="badge-soon">Coming Soon / जल्द आ रहा है</span></div>`;
        return;
      }
      try {
        const { data, error } = await sb.from("nexora_posts").select("*").order("created_at", { ascending: false }).limit(20);
        if (error) throw error;
        listEl.innerHTML = (data && data.length) ? data.map(p => `
          <div class="task-row" style="flex-direction:column;align-items:flex-start;">
            <div style="display:flex;justify-content:space-between;width:100%;">
              <strong>${escapeHtml(p.author_name || "NEXORA Member")}</strong>
              <span class="card-sub">${new Date(p.created_at).toLocaleDateString()}</span>
            </div>
            <p style="font-size:0.88rem;margin:6px 0;">${escapeHtml(p.content)}</p>
            <button class="btn btn-sm" onclick="likePost('${p.id}')">♥ Like (${p.likes_count || 0})</button>
          </div>
        `).join("") : `<div class="card-sub">No community posts yet — be the first to share your progress!</div>`;
      } catch (e) {
        listEl.innerHTML = `<div class="card-sub">Community Feed sync is initializing — <span class="badge-soon">Coming Soon / जल्द आ रहा है</span></div>`;
      }
    }

    async function publishSocialPost() {
      const content = document.getElementById("newPostContent").value.trim();
      if (!content) return;
      if (!sb || !currentUser) {
        showToast("Sign in under Settings to publish to the live community feed");
        return;
      }
      try {
        const { error } = await sb.from("nexora_posts").insert({
          user_id: currentUser.id,
          author_name: state.profile.name || "Seeker",
          content
        });
        if (error) throw error;
        document.getElementById("newPostContent").value = "";
        showToast("Milestone posted!");
        loadSocialFeed();
      } catch (e) {
        showToast("Could not post right now");
      }
    }

    async function likePost(postId) {
      if (!sb || !currentUser) { showToast("Sign in to like posts"); return; }
      try {
        await sb.from("nexora_likes").insert({ post_id: postId, user_id: currentUser.id });
        loadSocialFeed();
      } catch (e) {}
    }

    async function searchCommunityUsers(q) {
      const el = document.getElementById("socialSearchResults");
      if (!sb || !q.trim()) { el.innerHTML = `<div class="card-sub">Type a username or name to search members.</div>`; return; }
      try {
        const { data } = await sb.from("profiles").select("id, username, full_name").ilike("full_name", `%${q}%`).limit(12);
        el.innerHTML = (data && data.length) ? data.map(u => `
          <div class="task-row">
            <div><strong>${escapeHtml(u.full_name || "Member")}</strong> <span class="card-sub">@${escapeHtml(u.username || "user")}</span></div>
            <button class="btn btn-sm btn-primary" onclick="followCommunityUser('${u.id}')">Follow</button>
          </div>
        `).join("") : `<div class="card-sub">No matching profiles found.</div>`;
      } catch (e) {
        el.innerHTML = `<span class="badge-soon">Coming Soon / जल्द आ रहा है</span>`;
      }
    }

    async function followCommunityUser(targetId) {
      if (!sb || !currentUser) { showToast("Sign in to follow members"); return; }
      try {
        await sb.rpc("nexora_follow_user", { target_user_id: targetId });
        showToast("Follow request sent");
      } catch (e) { showToast("Follow unavailable right now"); }
    }

    async function loadNotifications() {
      const el = document.getElementById("socialNotificationsList");
      if (!sb || !currentUser) { el.innerHTML = `<div class="card-sub">Sign in to view notifications &amp; follow requests.</div>`; return; }
      try {
        const { data } = await sb.from("nexora_notifications").select("*").eq("user_id", currentUser.id).order("created_at", { ascending: false }).limit(15);
        el.innerHTML = (data && data.length) ? data.map(n => `<div class="task-row"><span>${escapeHtml(n.message || "Notification")}</span></div>`).join("") : `<div class="card-sub">No notifications yet.</div>`;
      } catch (e) { el.innerHTML = `<span class="badge-soon">Coming Soon / जल्द आ रहा है</span>`; }
    }

    async function loadAppReviews() {
      const el = document.getElementById("socialReviewsList");
      if (!sb) { el.innerHTML = `<span class="badge-soon">Coming Soon / जल्द आ रहा है</span>`; return; }
      try {
        const { data } = await sb.from("nexora_reviews").select("*").order("created_at", { ascending: false }).limit(15);
        el.innerHTML = (data && data.length) ? data.map(r => `
          <div class="task-row" style="flex-direction:column;align-items:flex-start;">
            <div><strong>${escapeHtml(r.author_name || "Aspirant")}</strong> • ${"⭐".repeat(r.rating || 5)}</div>
            <div class="card-sub">${escapeHtml(r.comment || "")}</div>
          </div>
        `).join("") : `<div class="card-sub">No reviews yet — share your experience above!</div>`;
      } catch (e) { el.innerHTML = `<span class="badge-soon">Coming Soon / जल्द आ रहा है</span>`; }
    }

    async function submitAppReview() {
      const rating = parseInt(document.getElementById("reviewRatingSelect").value, 10);
      const comment = document.getElementById("reviewTextInput").value.trim();
      if (!comment) return;
      if (!sb || !currentUser) { showToast("Sign in to post a verified review"); return; }
      try {
        await sb.from("nexora_reviews").insert({ user_id: currentUser.id, author_name: state.profile.name, rating, comment });
        document.getElementById("reviewTextInput").value = "";
        showToast("Thank you for your review!");
        loadAppReviews();
      } catch (e) { showToast("Review could not be submitted"); }
    }

    function computeLocalXp() {
      const studyMins = state.study.history.reduce((a, b) => a + (b.minutes || 0), 0);
      const doneTasks = state.trackers.reduce((a, t) => a + t.tasks.filter(x => x.done).length, 0);
      const doneDays = Object.values(state.discipline.dayHistory || {}).filter(v => v === "done").length;
      return studyMins * 2 + doneTasks * 15 + doneDays * 50;
    }

    async function renderLeaderboard() {
      const xp = computeLocalXp();
      document.getElementById("userTotalXp").textContent = xp;
      const el = document.getElementById("leaderboardList");
      if (!sb) {
        el.innerHTML = `<div class="task-row"><strong>#1 ${escapeHtml(state.profile.name)} (You)</strong><span class="streak-pill">${xp} XP</span></div>`;
        return;
      }
      try {
        const { data } = await sb.from("nexora_leaderboard").select("*").order("points", { ascending: false }).limit(15);
        el.innerHTML = (data && data.length) ? data.map((row, idx) => `
          <div class="task-row">
            <div><strong>#${idx + 1} ${escapeHtml(row.display_name || "Aspirant")}</strong></div>
            <span class="streak-pill">${row.points || 0} XP</span>
          </div>
        `).join("") : `<div class="task-row"><strong>#1 ${escapeHtml(state.profile.name)} (You)</strong><span class="streak-pill">${xp} XP</span></div>`;
      } catch (e) {
        el.innerHTML = `<div class="task-row"><strong>#1 ${escapeHtml(state.profile.name)} (You)</strong><span class="streak-pill">${xp} XP</span></div>`;
      }
    }

    /* =====================================================================
       10, 11, 12. ANALYTICS, QUIZZES & PRIVATE JOURNAL
       ===================================================================== */
    function renderAnalytics() {
      const studyMins = state.study.history.reduce((a, b) => a + (b.minutes || 0), 0);
      const tasksDone = state.trackers.reduce((a, t) => a + t.tasks.filter(x => x.done).length, 0);
      const medMins = state.meditationSessions.reduce((a, b) => a + (b.minutes || 0), 0);
      document.getElementById("anStudyMins").textContent = studyMins;
      document.getElementById("anTasksDone").textContent = tasksDone;
      document.getElementById("anMedMins").textContent = medMins;
      document.getElementById("anQuizCount").textContent = state.quizHistory.length;

      let html = "";
      for (let i = 6; i >= 0; i--) {
        const key = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
        const mins = state.study.history.filter(s => s.date === key).reduce((a, b) => a + (b.minutes || 0), 0);
        const pct = Math.min(100, Math.round((mins / 240) * 100));
        html += `
          <div style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:3px;">
              <span>${key}</span><span>${mins} mins</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      }
      document.getElementById("analyticsStudyChart").innerHTML = html;
    }

    /* Legacy sample quiz code removed: Quiz v2 owns this screen. */

    /* Private Journal */
    let selectedJournalMood = "Focused";
    function selectJournalMood(m, btn) {
      selectedJournalMood = m;
      document.querySelectorAll("#journalMoodChips .chip").forEach(c => c.classList.remove("active"));
      if (btn) btn.classList.add("active");
    }

    function saveJournalEntry() {
      const txt = document.getElementById("journalEntryInput").value.trim();
      if (!txt) return;
      state.journals.unshift({ id: "j_" + Date.now(), mood: selectedJournalMood, text: txt, date: new Date().toLocaleString() });
      document.getElementById("journalEntryInput").value = "";
      saveState();
      renderJournal();
      showToast("📓 Journal entry saved");
    }

    function renderJournal() {
      const el = document.getElementById("journalEntriesList");
      el.innerHTML = state.journals.length
        ? state.journals.map(j => `
            <div class="task-row" style="flex-direction:column;align-items:flex-start;">
              <div style="display:flex;justify-content:space-between;width:100%;">
                <span class="badge-ai">${escapeHtml(j.mood)}</span>
                <span class="card-sub">${escapeHtml(j.date)}</span>
              </div>
              <p style="font-size:0.88rem;margin-top:6px;">${escapeHtml(j.text)}</p>
            </div>
          `).join("")
        : `<div class="card-sub">Your private reflections appear here.</div>`;
    }

    /* =====================================================================
       13. SETTINGS, GOOGLE/EMAIL AUTH & NON-DESTRUCTIVE GUEST MERGE
       ===================================================================== */
    function renderSettings() {
      document.getElementById("profileNameInput").value = state.profile.name || "";
      document.getElementById("profileGoalInput").value = state.profile.goal || "";
      const signedIn = Boolean(currentUser);
      const authDiagnostic = document.getElementById("authRestoreDiagnostic");
      if (authDiagnostic && !authDiagnostic.dataset.detail) {
        authDiagnostic.textContent = signedIn ? "Session active: " + (currentUser.email || "account connected") : "No active session detected";
      }
      document.getElementById("guestAuthControls").style.display = signedIn ? "none" : "block";
      document.getElementById("signedInControls").style.display = signedIn ? "block" : "none";
      document.getElementById("authStatusBadge").textContent = signedIn ? "Cloud Connected" : "Guest Mode";
      document.getElementById("drawerUserLabel").textContent = signedIn ? (currentUser.email || "Signed In") : "Guest Explorer";
      if (signedIn) {
        document.getElementById("signedInEmailLabel").textContent = currentUser.email || "Connected Account";
        document.getElementById("signedInUidLabel").textContent = "User ID: " + currentUser.id.slice(0, 8) + "…";
      }
    }

    function saveProfileDetails() {
      state.profile.name = document.getElementById("profileNameInput").value.trim() || "Seeker";
      state.profile.goal = document.getElementById("profileGoalInput").value.trim() || "SSC CGL — MEA ASO";
      saveState();
      renderHomeTrackers();
      showToast("Profile saved");
    }


    function enterNexoraAsGuest() {
      document.getElementById("nexoraEntryGate")?.classList.remove("open");
      if (!currentUser) {
        const label = document.getElementById("drawerUserLabel");
        if (label) label.textContent = "Guest Explorer";
      }
      try { renderSettings(); } catch (e) { console.warn("Guest settings refresh:", e); }
    }

    function hideNexoraEntryGate() {
      document.getElementById("nexoraEntryGate")?.classList.remove("open");
    }

    function openAuthDialog(mode) {
      const signup = mode === "signup";
      const html = '<div class="nexora-auth-shell"><div class="nexora-auth-visual"><img src="./nexora-home-scene.jpg" alt="NEXORA sanctuary" onerror="this.onerror=null;this.src=\'./nexora-home-scene.png\';"><div class="nexora-auth-visual-shade"></div><div class="nexora-auth-brand"><span class="nexora-auth-mark">N</span><span>NEXORA</span></div><div class="nexora-auth-quote"><span>YOUR SPACE TO</span><h2>Grow with purpose.</h2><p>Build discipline. Find focus. Become your next self.</p></div></div><div class="nexora-auth-form"><div class="nexora-auth-mobile-brand"><span class="nexora-auth-mark">N</span> NEXORA</div><span class="nexora-auth-eyebrow">'+(signup?'START YOUR JOURNEY':'WELCOME BACK')+'</span><h2>'+(signup?'Create your account':'Sign in to NEXORA')+'</h2><p class="card-sub">'+(signup?'Your progress, safely synced across devices.':'Pick up right where you left off.')+'</p><form id="nexoraAuthForm" onsubmit="event.preventDefault();'+(signup?'signUpWithEmail()':'signInWithEmail()')+'"><label for="authEmailInput">Email address</label><input type="email" id="authEmailInput" class="input" autocomplete="email" required placeholder="you@example.com"><label for="authPasswordInput">Password</label><input type="password" id="authPasswordInput" class="input" minlength="6" autocomplete="'+(signup?'new-password':'current-password')+'" required placeholder="'+(signup?'Create a password (6+ characters)':'Enter your password')+'"><button class="btn btn-primary nexora-auth-submit" type="submit">'+(signup?'Create account':'Sign in')+' <span>→</span></button></form><div class="nexora-auth-divider"><span>OR CONTINUE WITH</span></div><button class="btn nexora-auth-google" onclick="signInWithGoogle()"><span class="nexora-google-g">G</span> Continue with Google</button><div class="nexora-auth-links"><button class="text-btn" onclick="openAuthDialog(&quot;'+(signup?'signin':'signup')+'&quot;)">'+(signup?'Already have an account? Sign in':'Create an account')+'</button>'+(signup?'':'<button class="text-btn" onclick="sendPasswordReset()">Forgot password?</button>')+'</div><p class="nexora-auth-footnote">'+(signup?'We will send a 6-digit verification code to your email.':'Your guest progress stays on this device until you sign in.')+'</p></div></div>';
      document.getElementById("appModalContent").classList.add("nexora-auth-modal");
      openModal(html);
    }

    function showSignupVerification(email) {
      const safeEmail = escapeHtml(email || "");
      const html = '<div class="nexora-otp-shell"><div class="nexora-otp-art"><img src="./nexora-home-scene.jpg" alt="NEXORA" onerror="this.onerror=null;this.src=\'./nexora-home-scene.png\';"></div><div class="nexora-otp-content"><div class="nexora-auth-mark">N</div><span class="nexora-auth-eyebrow">ONE LAST STEP</span><h2>Check your inbox</h2><p class="card-sub">Enter the 6-digit code sent to <strong>'+safeEmail+'</strong>.</p><form onsubmit="event.preventDefault();verifySignupOtp()"><input id="signupOtpInput" class="input nexora-otp-input" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required><button class="btn btn-primary nexora-auth-submit" type="submit">Verify email <span>→</span></button></form><button class="text-btn nexora-otp-resend" onclick="resendSignupVerification()">Resend code</button><button class="text-btn" onclick="openAuthDialog(&quot;signup&quot;)">Change email / go back</button></div></div>';
      document.getElementById("appModalContent").classList.add("nexora-auth-modal");
      openModal(html);
      setTimeout(() => document.getElementById("signupOtpInput")?.focus(), 100);
    }

    async function resendSignupVerification() {
      if (!sb) return;
      const email = String(window.nexoraPendingSignup?.email || "").trim();
      if (!email) { showToast("Please start signup again."); return; }
      const { error } = await sb.auth.resend({ type: "signup", email });
      if (error) { showToast(error.message); return; }
      showToast("A fresh code has been requested. Delivery depends on email provider configuration.");
    }

    async function verifySignupOtp() {
      if (!sb) return;
      const pending = window.nexoraPendingSignup;
      const token = String(document.getElementById("signupOtpInput")?.value || "").trim();
      if (!pending?.email || !token) { showToast("Enter the 6-digit code."); return; }
      if (!/^\\d{6}$/.test(token)) { showToast("OTP must be exactly 6 digits."); return; }
      const { data, error } = await sb.auth.verifyOtp({ email: pending.email, token, type: "signup" });
      if (error) { showToast(error.message); return; }
      if (!data?.session?.user) { showToast("Code verified but session was not created. Please sign in."); return; }
      currentUser = data.session.user;
      const { error: passwordError } = await sb.auth.updateUser({ password: pending.password });
      if (passwordError) { showToast("Email verified, but password setup failed: " + passwordError.message); return; }
      window.nexoraPendingSignup = null;
      closeModal();
      document.getElementById("appModalContent").classList.remove("nexora-auth-modal");
      renderSettings();
      promptSafeGuestMerge();
      showToast("Email verified. Your NEXORA account is ready!");
    }

    async function signInWithGoogle() {
      if (!sb) { showToast("Supabase client unavailable"); return; }
      const callbackUrl = new URL(window.location.pathname, window.location.origin).toString();
      const { error } = await sb.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callbackUrl }
      });
      if (error) showToast(error.message);
    }

    async function signInWithEmail() {
      if (!sb) return;
      const email = document.getElementById("authEmailInput").value.trim();
      const password = document.getElementById("authPasswordInput").value;
      if (!email || !password) { showToast("Enter email and password"); return; }
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) { showToast(error.message); return; }
      const session = data?.session;
      if (!session?.user) {
        showToast("Login completed but session was not created. Please try again.");
        return;
      }
      currentUser = session.user;
      hideNexoraEntryGate();
      closeModal();
      renderSettings();
      if (typeof window.NEXORA_MOUNT_QUIZ === "function") {
        setTimeout(() => window.NEXORA_MOUNT_QUIZ(), 0);
      }
      promptSafeGuestMerge();
    }

    async function signUpWithEmail() {
      if (!sb) { showToast("Supabase client unavailable"); return; }
      const email = document.getElementById("authEmailInput").value.trim().toLowerCase();
      const password = document.getElementById("authPasswordInput").value;
      if (!email || password.length < 6) { showToast("Enter a valid email and password with at least 6 characters."); return; }
      window.nexoraPendingSignup = { email, password };
      const { data, error } = await sb.auth.signUp({ email, password });
      if (error) {
        window.nexoraPendingSignup = null;
        showToast(error.message);
        return;
      }
      if (data?.session?.user) {
        currentUser = data.session.user;
        hideNexoraEntryGate();
        window.nexoraPendingSignup = null;
        closeModal();
        document.getElementById("appModalContent").classList.remove("nexora-auth-modal");
        renderSettings();
        promptSafeGuestMerge();
      } else {
        showSignupVerification(email);
        showToast("Signup requested. Enter the 6-digit code from your email.");
      }
    }

    async function sendPasswordReset() {
      if (!sb) return;
      const email = document.getElementById("authEmailInput").value.trim();
      if (!email) { showToast("Enter your email first"); return; }
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + window.location.pathname });
      showToast(error ? error.message : "Password reset link sent. Open it on this device to set a new password.");
    }

    function showPasswordRecoveryDialog() {
      openModal(
        '<h3 style="margin-bottom:8px;">Set a new password</h3>' +
        '<p class="card-sub" style="margin-bottom:14px;">Your email has been verified. Choose a new password for your NEXORA account.</p>' +
        '<form id="passwordRecoveryForm" onsubmit="completePasswordRecovery(event)">' +
          '<label class="card-sub" for="recoveryNewPassword">New password</label>' +
          '<input class="input" id="recoveryNewPassword" type="password" minlength="6" autocomplete="new-password" required style="margin:6px 0 12px;">' +
          '<label class="card-sub" for="recoveryConfirmPassword">Confirm new password</label>' +
          '<input class="input" id="recoveryConfirmPassword" type="password" minlength="6" autocomplete="new-password" required style="margin:6px 0 14px;">' +
          '<button class="btn btn-primary" type="submit">Update password</button>' +
        '</form>'
      );
      setTimeout(() => document.getElementById("recoveryNewPassword")?.focus(), 0);
    }

    async function completePasswordRecovery(event) {
      event?.preventDefault();
      if (!sb) return;
      const password = document.getElementById("recoveryNewPassword")?.value || "";
      const confirmation = document.getElementById("recoveryConfirmPassword")?.value || "";
      if (password.length < 6) { showToast("Use at least 6 characters for the password."); return; }
      if (password !== confirmation) { showToast("The passwords do not match."); return; }
      const { data, error } = await sb.auth.updateUser({ password });
      if (error) { showToast(error.message); return; }
      if (data?.user) currentUser = data.user;
      closeModal();
      renderSettings();
      showToast("Password updated successfully. You are signed in.");
    }

    async function signOutAccount() {
      if (!sb) return;
      await sb.auth.signOut();
      currentUser = null;
      renderSettings();
      showToast("Signed out — local data preserved");
    }

    function promptSafeGuestMerge() {
      openModal(`
        <h3 style="margin-bottom:8px;">Safe Guest Data Merge</h3>
        <p class="card-sub" style="margin-bottom:14px;">We preserved a pre-merge snapshot on your device. How would you like to sync your Guest progress with your Cloud account?</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="btn btn-primary" onclick="executeSafeCloudMerge(true)">Merge Guest + Cloud Data (Recommended)</button>
          <button class="btn" onclick="executeSafeCloudMerge(false)">Keep Local Guest Data &amp; Upload to Cloud</button>
          <button class="btn" onclick="closeModal()">Decide Later</button>
        </div>
      `);
    }

    function isBackupObject(value) {
      return Boolean(value) && typeof value === "object" && !Array.isArray(value);
    }

    function isNexoraV2CloudBackup(value) {
      return isBackupObject(value) &&
        Array.isArray(value.tasks) &&
        Array.isArray(value.trackerLogs) &&
        Array.isArray(value.trackers) &&
        Array.isArray(value.study) &&
        isBackupObject(value.settings);
    }

    function isCurrentAppBackup(value) {
      return isBackupObject(value) &&
        isBackupObject(value.profile) &&
        isBackupObject(value.discipline) &&
        isBackupObject(value.study) &&
        isBackupObject(value.hydration) &&
        Array.isArray(value.trackers);
    }

    function mergeBackupValues(remoteValue, localValue) {
      if (Array.isArray(remoteValue) && Array.isArray(localValue)) {
        const merged = remoteValue.map(item => item);
        for (const localItem of localValue) {
          const localId = isBackupObject(localItem) && localItem.id != null ? String(localItem.id) : null;
          if (localId !== null) {
            const existingIndex = merged.findIndex(item => isBackupObject(item) && item.id != null && String(item.id) === localId);
            if (existingIndex >= 0) merged[existingIndex] = mergeBackupValues(merged[existingIndex], localItem);
            else merged.push(localItem);
          } else {
            const serialized = JSON.stringify(localItem);
            if (!merged.some(item => JSON.stringify(item) === serialized)) merged.push(localItem);
          }
        }
        return merged;
      }
      if (isBackupObject(remoteValue) && isBackupObject(localValue)) {
        const merged = { ...remoteValue };
        Object.keys(localValue).forEach(key => {
          merged[key] = Object.prototype.hasOwnProperty.call(remoteValue, key)
            ? mergeBackupValues(remoteValue[key], localValue[key])
            : localValue[key];
        });
        return merged;
      }
      return localValue === undefined ? remoteValue : localValue;
    }

    function buildCurrentAppCloudPayload(remoteValue, localValue, mergeExisting) {
      if (!remoteValue) return localValue;
      if (isNexoraV2CloudBackup(remoteValue)) {
        const previousLegacy = isCurrentAppBackup(remoteValue.legacy_v1) ? remoteValue.legacy_v1 : null;
        const legacy = mergeExisting && previousLegacy
          ? mergeBackupValues(previousLegacy, localValue)
          : localValue;
        return {
          ...remoteValue,
          legacy_v1: legacy,
          __nexoraBackupCompatibility: {
            version: 2,
            legacyV1UpdatedAt: new Date().toISOString()
          }
        };
      }
      if (isCurrentAppBackup(remoteValue)) {
        return mergeExisting ? mergeBackupValues(remoteValue, localValue) : localValue;
      }
      throw new Error("Cloud backup format is not recognized. The existing cloud copy was left untouched.");
    }

    async function writeVerifiedCloudBackup(payload) {
      const { error } = await sb.from("nexora_user_data").upsert({
        user_id: currentUser.id,
        data: payload,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" });
      if (error) throw error;
      const verification = await sb.from("nexora_user_data")
        .select("updated_at")
        .eq("user_id", currentUser.id)
        .maybeSingle();
      if (verification.error) throw verification.error;
      if (!verification.data?.updated_at) throw new Error("Backup write could not be verified.");
    }

    async function executeSafeCloudMerge(mergeWithCloud) {
      closeModal();
      if (!sb || !currentUser) return;
      try {
        localStorage.setItem("nexora_pre_merge_snapshot", JSON.stringify(state));
        const sessionResult = await sb.auth.getSession();
        if (sessionResult.error) throw sessionResult.error;
        if (sessionResult.data?.session?.user?.id !== currentUser.id) {
          throw new Error("Your login session is no longer active. Sign in again.");
        }
        const cloudResult = await sb.from("nexora_user_data")
          .select("data")
          .eq("user_id", currentUser.id)
          .maybeSingle();
        if (cloudResult.error) throw cloudResult.error;
        const remote = cloudResult.data?.data || null;

        if (mergeWithCloud && remote) {
          const compatibleRemote = isNexoraV2CloudBackup(remote) ? remote.legacy_v1 : remote;
          if (compatibleRemote && isCurrentAppBackup(compatibleRemote)) {
            state = mergeBackupValues(compatibleRemote, state);
            saveState();
          } else if (!isNexoraV2CloudBackup(remote) && !isCurrentAppBackup(remote)) {
            throw new Error("Cloud data uses an unknown format. Nothing was overwritten.");
          }
        }

        const payload = buildCurrentAppCloudPayload(remote, state, mergeWithCloud);
        await writeVerifiedCloudBackup(payload);
        renderHomeTrackers();
        showToast(isNexoraV2CloudBackup(remote)
          ? "☁️ Device backup verified. Newer cloud data was preserved separately."
          : "☁️ Guest and cloud data safely merged and verified.");
      } catch (e) {
        showToast("Cloud backup was not changed: " + (e?.message || "Please try again."));
      }
    }

    async function syncCloudBackupNow() {
      if (!sb || !currentUser) return;
      try {
        const sessionResult = await sb.auth.getSession();
        if (sessionResult.error) throw sessionResult.error;
        if (sessionResult.data?.session?.user?.id !== currentUser.id) {
          throw new Error("Your login session is no longer active. Sign in again.");
        }
        const cloudResult = await sb.from("nexora_user_data")
          .select("data")
          .eq("user_id", currentUser.id)
          .maybeSingle();
        if (cloudResult.error) throw cloudResult.error;
        const remote = cloudResult.data?.data || null;
        const payload = buildCurrentAppCloudPayload(remote, state, true);
        await writeVerifiedCloudBackup(payload);
        showToast(isNexoraV2CloudBackup(remote)
          ? "☁️ Device backup verified. Newer cloud data was preserved separately."
          : "☁️ Cloud backup synced and verified!");
      } catch (e) {
        showToast("Cloud backup failed; existing cloud data was kept: " + (e?.message || "Please try again."));
      }
    }

    async function restoreCloudBackupPrompt() {
      if (!sb || !currentUser) return showToast("Sign in to view your cloud backup.");
      try {
        const sessionResult = await sb.auth.getSession();
        if (sessionResult.error) throw sessionResult.error;
        if (sessionResult.data?.session?.user?.id !== currentUser.id) throw new Error("Your login session is no longer active. Sign in again.");
        const result = await sb.from("nexora_user_data").select("data,updated_at").eq("user_id", currentUser.id).maybeSingle();
        if (result.error) throw result.error;
        if (!result.data?.data) {
          openModal('<h3>Cloud backup not found</h3><p class="card-sub">There is no saved cloud backup for this account yet. Create your first backup from the account panel.</p><button class="btn btn-primary" onclick="closeModal()">Got it</button>');
          return;
        }
        const cloud = result.data.data;
        const compatible = isCurrentAppBackup(cloud) ? cloud :
          (isNexoraV2CloudBackup(cloud) && isCurrentAppBackup(cloud.legacy_v1) ? cloud.legacy_v1 : null);
        const stamp = result.data.updated_at ? new Date(result.data.updated_at).toLocaleString() : "Date unavailable";
        const count = (obj, key) => Array.isArray(obj?.[key]) ? obj[key].length : (isBackupObject(obj?.[key]) ? Object.keys(obj[key]).length : 0);
        const details = compatible
          ? '<div class="card-sub" style="margin:12px 0;">Compatible backup detected. Your current device data will be preserved before restoring.</div><div class="grid-2"><div class="stat-tile"><div class="stat-lbl">Trackers</div><div class="stat-val">'+count(compatible,"trackers")+'</div></div><div class="stat-tile"><div class="stat-lbl">Study records</div><div class="stat-val">'+count(compatible,"study")+'</div></div><div class="stat-tile"><div class="stat-lbl">Discipline data</div><div class="stat-val">'+count(compatible,"discipline")+'</div></div><div class="stat-tile"><div class="stat-lbl">Hydration data</div><div class="stat-val">'+count(compatible,"hydration")+'</div></div></div>'
          : '<div class="card-sub" style="margin:12px 0;color:var(--danger,#e66);">This backup belongs to a newer data format and cannot safely be restored by this app version. The cloud copy will be kept untouched.</div>';
        openModal('<h3 style="margin-bottom:6px;">Restore from Cloud</h3><p class="card-sub">Backup updated: '+escapeHtml(stamp)+'</p>'+details+'<div style="display:flex;flex-direction:column;gap:8px;margin-top:16px;">'+(compatible?'<button class="btn btn-primary" onclick="restoreCloudBackupNow()">Preserve device data &amp; Restore</button><button class="btn" onclick="executeSafeCloudMerge(true)">Merge Cloud + Device instead</button>':'<button class="btn" onclick="closeModal()">Close safely</button>')+'<button class="btn btn-sm" onclick="closeModal()">Cancel</button></div>');
      } catch (e) {
        showToast("Could not inspect cloud backup: " + (e?.message || "Please try again."));
      }
    }

    function restoreCloudBackupNow() {
      if (!sb || !currentUser) return;
      closeModal();
      (async () => {
        try {
          const sessionResult = await sb.auth.getSession();
          if (sessionResult.error) throw sessionResult.error;
          if (sessionResult.data?.session?.user?.id !== currentUser.id) throw new Error("Your login session is no longer active. Sign in again.");
          const result = await sb.from("nexora_user_data").select("data,updated_at").eq("user_id", currentUser.id).maybeSingle();
          if (result.error) throw result.error;
          const cloud = result.data?.data;
          const compatible = isCurrentAppBackup(cloud) ? cloud :
            (isNexoraV2CloudBackup(cloud) && isCurrentAppBackup(cloud.legacy_v1) ? cloud.legacy_v1 : null);
          if (!compatible) throw new Error("A compatible backup is no longer available. Nothing was changed.");
          const snapshotKey = "nexora_pre_restore_snapshot_" + Date.now();
          localStorage.setItem(snapshotKey, JSON.stringify(state));
          localStorage.setItem("nexora_pre_restore_snapshot", JSON.stringify(state));
          state = JSON.parse(JSON.stringify(compatible));
          saveState();
          showToast("Cloud backup restored. Previous device data is preserved.");
          window.location.reload();
        } catch (e) {
          showToast("Restore stopped safely: " + (e?.message || "Please try again."));
        }
      })();
    }

    function exportLocalJson() {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nexora-backup-${todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("JSON backup downloaded");
    }

    function importLocalJson(ev) {
      const file = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          localStorage.setItem("nexora_pre_merge_snapshot", JSON.stringify(state));
          state = { ...state, ...imported };
          saveState();
          renderHomeTrackers();
          showToast("Backup imported safely!");
        } catch (e) {
          showToast("Invalid JSON backup file");
        }
      };
      reader.readAsText(file);
    }

    /* =====================================================================
       NOVA / KITTO AI FLOATING ASSISTANT DRAWER
       ===================================================================== */
    let novaMessages = [];
    let novaBusy = false;
    function novaMarkdown(text) {
      const lines = String(text || '').replace(/\r/g, '').split('\n');
      const inline = function(value) {
        let s = escapeHtml(value);
        s = s.replace(/\x60([^\x60]+)\x60/g, '<code class="nova-inline-code">$1</code>');
        s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
        s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
        s = s.replace(/(^|[\s(])(https?:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
        return s;
      };
      const isTableRow = line => /^\s*\|.*\|\s*$/.test(line);
      const isTableDivider = line => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
      const cells = row => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
      const out = [];
      for (let i = 0; i < lines.length;) {
        const line = lines[i];
        if (/^\s*\x60\x60\x60/.test(line)) {
          const lang = line.trim().slice(3).trim();
          i++;
          const code = [];
          while (i < lines.length && !/^\s*\x60\x60\x60\s*$/.test(lines[i])) code.push(lines[i++]);
          if (i < lines.length) i++;
          out.push('<pre class="nova-code-block"><div class="nova-code-language">' + escapeHtml(lang || 'code') + '</div><code>' + escapeHtml(code.join('\n')) + '</code></pre>');
          continue;
        }
        if (isTableRow(line) && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
          const headers = cells(line); i += 2; let rows = '';
          while (i < lines.length && isTableRow(lines[i])) {
            const values = cells(lines[i]);
            rows += '<tr>' + headers.map((_, n) => '<td>' + inline(values[n] || '') + '</td>').join('') + '</tr>';
            i++;
          }
          out.push('<div class="nova-table-wrap"><table class="nova-table"><thead><tr>' + headers.map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>');
          continue;
        }
        const x = line.trim();
        if (!x) { out.push('<div class="nova-md-gap"></div>'); i++; continue; }
        const h = x.match(/^(#{1,4})\s+(.+)$/);
        if (h) { out.push('<h' + h[1].length + ' class="nova-md-heading">' + inline(h[2]) + '</h' + h[1].length + '>'); i++; continue; }
        if (/^[-*+]\s+/.test(x)) {
          const depth = (line.match(/^\s*/) || [''])[0].length;
          out.push('<div class="nova-list-item" style="margin-left:' + (Math.min(depth, 8) * 12) + 'px">• ' + inline(x.replace(/^[-*+]\s+/, '')) + '</div>'); i++; continue;
        }
        if (/^\d+[.)]\s+/.test(x)) { out.push('<div class="nova-list-item">' + inline(x) + '</div>'); i++; continue; }
        if (x.startsWith('>')) { out.push('<blockquote class="nova-quote">' + inline(x.replace(/^>\s?/, '')) + '</blockquote>'); i++; continue; }
        if (/^([-*_])\1{2,}$/.test(x)) { out.push('<hr class="nova-md-rule">'); i++; continue; }
        if (/^\$\$.*\$\$$/.test(x)) { out.push('<div class="nova-formula">' + inline(x.slice(2, -2)) + '</div>'); i++; continue; }
        out.push('<p class="nova-md-paragraph">' + inline(x) + '</p>');
        i++;
      }
      return out.join('');
    }
    let novaConversations = [];
    let novaHistoryUserId = null;
    let novaConversationsLoaded = false;
    let novaActiveConversationId = null;

    async function getNovaUserId() {
      if (!sb) return null;
      const auth = await sb.auth.getUser();
      if (auth.error) throw auth.error;
      return auth.data && auth.data.user ? auth.data.user.id : null;
    }

    function renderNovaConversationList() {
      const list = document.getElementById("novaConversationList");
      if (!list) return;
      if (!novaConversations.length) {
        list.innerHTML = '<div class="card-sub" style="padding:18px 10px;text-align:center;">No saved conversations yet. Start a new chat.</div>';
        return;
      }
      list.innerHTML = novaConversations.map(function(c) {
        const date = c.updated_at ? new Date(c.updated_at).toLocaleDateString() : "";
        return '<div style="display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--border-color,rgba(127,127,127,.18));">' +
          '<button type="button" onclick="openNovaConversation(\'' + c.id + '\')" style="flex:1;min-width:0;text-align:left;border:0;background:transparent;color:var(--text-primary);padding:6px;cursor:pointer;">' +
          '<strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(c.title) + '</strong>' +
          '<span class="card-sub" style="font-size:11px;">' + escapeHtml(date) + '</span></button>' +
          '<button type="button" onclick="deleteNovaConversation(\'' + c.id + '\')" aria-label="Delete conversation" style="border:1px solid var(--border-color,rgba(127,127,127,.2));border-radius:9px;background:transparent;color:var(--text-secondary);padding:7px 9px;">Delete</button></div>';
      }).join("");
    }

    async function loadNovaConversations(force) {
      const uid = await getNovaUserId();
      if (!uid) return false;
      if (novaHistoryUserId !== uid) {
        novaConversations = [];
        novaMessages = [];
        novaActiveConversationId = null;
        novaConversationsLoaded = false;
        novaHistoryUserId = uid;
      }
      if (novaConversationsLoaded && !force) return true;
      const result = await sb.from("nova_conversations")
        .select("id,title,created_at,updated_at,last_message_at")
        .eq("user_id", uid)
        .order("updated_at", { ascending: false })
        .limit(20);
      if (result.error) {
        console.error("NOVA conversation list failed:", result.error);
        return false;
      }
      if (novaHistoryUserId !== uid || (currentUser && currentUser.id !== uid)) return false;
      novaConversations = result.data || [];
      novaConversationsLoaded = true;
      renderNovaConversationList();
      return true;
    }

    function showNovaChatView(show) {
      const listView = document.getElementById("novaHistoryView");
      const chatView = document.getElementById("novaChatView");
      if (listView) listView.hidden = !!show;
      if (chatView) chatView.hidden = !show;
    }

    async function openNovaConversation(conversationId) {
      if (!await loadNovaConversations()) {
        showToast("NOVA history could not be loaded. Please try again.");
        return;
      }
      const uid = novaHistoryUserId;
      const selected = novaConversations.find(function(c) { return c.id === conversationId; });
      if (!selected) return;
      const result = await sb.from("nova_messages")
        .select("id,role,content,created_at,sequence")
        .eq("conversation_id", conversationId)
        .order("sequence", { ascending: true })
        .limit(100);
      if (result.error) {
        console.error("NOVA messages load failed:", result.error);
        showToast("This conversation could not be opened.");
        return;
      }
      if (novaHistoryUserId !== uid || (currentUser && currentUser.id !== uid)) return;
      novaActiveConversationId = conversationId;
      novaMessages = (result.data || []).map(function(m) { return { role: m.role, content: m.content }; });
      const title = document.getElementById("novaActiveTitle");
      if (title) title.textContent = selected.title;
      showNovaChatView(true);
      renderNovaMessages();
    }

    function startNovaNewChat() {
      novaActiveConversationId = null;
      novaMessages = [];
      const title = document.getElementById("novaActiveTitle");
      if (title) title.textContent = "New conversation";
      showNovaChatView(true);
      renderNovaMessages();
      document.getElementById("novaInput")?.focus();
    }

    async function deleteNovaConversation(conversationId) {
      const selected = novaConversations.find(function(c) { return c.id === conversationId; });
      if (!selected || !(await window.nexoraConfirm('Delete "' + selected.title + '" and its messages? This cannot be undone.', "Delete conversation?"))) return;
      const uid = novaHistoryUserId;
      const result = await sb.from("nova_conversations").delete().eq("id", conversationId).eq("user_id", uid);
      if (result.error) {
        console.error("NOVA conversation delete failed:", result.error);
        showToast("Conversation could not be deleted.");
        return;
      }
      if (novaActiveConversationId === conversationId) {
        novaActiveConversationId = null;
        novaMessages = [];
        showNovaChatView(false);
      }
      await loadNovaConversations(true);
      showToast("Conversation deleted.");
    }

    async function createNovaConversation(firstMessage, uid) {
      if (novaConversations.length >= 20) {
        throw new Error("You have reached the 20-chat limit. Delete an older conversation to start a new one.");
      }
      const title = firstMessage.replace(/\s+/g, " ").trim().slice(0, 60) || "New conversation";
      const result = await sb.from("nova_conversations")
        .insert({ user_id: uid, title: title })
        .select("id,title,created_at,updated_at,last_message_at")
        .single();
      if (result.error) throw result.error;
      novaActiveConversationId = result.data.id;
      novaConversations.unshift(result.data);
      const activeTitle = document.getElementById("novaActiveTitle");
      if (activeTitle) activeTitle.textContent = result.data.title;
      return result.data.id;
    }

    async function appendNovaMessage(uid, conversationId, role, content) {
      if (!content || content.length > 12000) throw new Error("This message is too long to save. Please shorten it and try again.");
      const result = await sb.from("nova_messages").insert({
        conversation_id: conversationId,
        user_id: uid,
        role: role,
        content: content
      });
      if (result.error) throw result.error;
    }

    function renderNovaMessages() {
      const box = document.getElementById("novaMessages");
      if (!box) return;
      if (!novaMessages.length) {
        box.innerHTML = '<div class="card-sub" style="text-align:center;padding:22px 8px;">Namaste! Main NOVA hoon. Apna study ya learning question poochho.</div>';
      } else {
        box.innerHTML = novaMessages.map(function(m, index) {
          return '<div style="display:flex;flex-direction:column;align-items:' + (m.role === "user" ? "flex-end" : "flex-start") + ';margin:8px 0;">' +
            '<div style="max-width:88%;padding:10px 12px;border-radius:14px;background:' + (m.role === "user" ? "var(--accent-primary)" : "var(--card-bg, rgba(127,127,127,.14))") + ';color:' + (m.role === "user" ? "#fff" : "var(--text-primary)") + ';white-space:pre-wrap;overflow-wrap:anywhere;">' +
            (m.role === "assistant" ? novaMarkdown(m.content) : escapeHtml(m.content)) + '</div>' +
            (m.role === "assistant" && m.content !== "NOVA is thinking…" ? '<button type="button" onclick="copyNovaMessage(' + index + ')" style="margin:6px 0 0 4px;padding:6px 11px;border:1px solid var(--border-color,rgba(255,255,255,.18));border-radius:9px;background:transparent;color:var(--text-secondary,var(--text-primary));font-size:12px;cursor:pointer;">Copy</button>' : '') +
            '</div>';
        }).join("");
      }
      box.scrollTop = box.scrollHeight;
    }

    async function copyNovaMessage(index) {
      const content = novaMessages[index]?.content;
      if (!content) return;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(content);
        } else {
          const temp = document.createElement("textarea");
          temp.value = content;
          temp.setAttribute("readonly", "");
          temp.style.position = "fixed";
          temp.style.opacity = "0";
          document.body.appendChild(temp);
          temp.select();
          const copied = document.execCommand("copy");
          temp.remove();
          if (!copied) throw new Error("Copy unavailable");
        }
        showToast("NOVA answer copied.");
      } catch (error) {
        showToast("Copy failed. Please try selecting the answer text.");
      }
    }

    async function novaSendMessage() {
      const input = document.getElementById("novaInput");
      const send = document.getElementById("novaSend");
      if (!input || novaBusy) return;
      const message = input.value.trim();
      if (!message) return;
      if (message.length > 12000) { showToast("Please keep each message under 12,000 characters."); return; }
      if (!sb) { showToast("NOVA connection is unavailable. Please refresh."); return; }

      let session;
      try {
        const result = await sb.auth.getSession();
        session = result.data?.session;
      } catch (e) {}
      if (!session?.access_token) { showToast("Please sign in again to use NOVA."); return; }

      novaBusy = true;
      if (send) { send.disabled = true; send.textContent = "…"; }
      input.value = "";

      try {
        if (novaHistoryUserId !== session.user.id || !novaConversationsLoaded) {
          const ready = await loadNovaConversations(true);
          if (!ready) throw new Error("NOVA history could not be loaded. Please try again.");
        }
        if (novaActiveConversationId && novaMessages.length >= 99) {
          throw new Error("This chat has reached its 100-message limit. Start a new conversation.");
        }
        if (!novaActiveConversationId) {
          if (novaConversations.length >= 20) {
            throw new Error("You have reached the 20-chat limit. Delete an older conversation to start a new one.");
          }
          await createNovaConversation(message, session.user.id);
        }
        const conversationId = novaActiveConversationId;
        await appendNovaMessage(session.user.id, conversationId, "user", message);
        novaMessages.push({ role: "user", content: message });
        showNovaChatView(true);
        renderNovaMessages();
        const thinking = { role: "assistant", content: "NOVA is thinking…" };
        novaMessages.push(thinking);
        renderNovaMessages();

        const response = await fetch(SUPABASE_URL + "/functions/v1/nexora-ai", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": SUPABASE_KEY,
            "Authorization": "Bearer " + session.access_token
          },
          body: JSON.stringify({
            messages: novaMessages.filter(function(m) { return m.content !== "NOVA is thinking…"; }).slice(-12),
            context: { exam: state.profile.goal || "not specified", subject: "general study" }
          })
        });
        const data = await response.json().catch(function() { return {}; });
        novaMessages.pop();
        if (!response.ok) {
          const d = data.diagnostic;
          const detail = d ? ("Provider HTTP " + d.provider_status + "; code: " + d.provider_code + "; type: " + d.provider_type + "; message: " + d.provider_message) : (data.error || ("NOVA request failed (" + response.status + ")."));
          throw new Error(detail);
        }
        const answer = String(data.answer || "I couldn't form a reply. Please try again.");
        if (answer.length > 12000) throw new Error("NOVA's reply was too long to save. Please ask for a shorter answer.");
        const latest = await sb.auth.getUser();
        if (latest.error || !latest.data.user || latest.data.user.id !== session.user.id || novaHistoryUserId !== session.user.id) {
          throw new Error("Your account changed during the request. Please reopen NOVA.");
        }
        await appendNovaMessage(session.user.id, conversationId, "assistant", answer);
        novaMessages.push({ role: "assistant", content: answer });
        await loadNovaConversations(true);
      } catch (error) {
        if (novaMessages[novaMessages.length - 1]?.content === "NOVA is thinking…") novaMessages.pop();
        novaMessages.push({ role: "assistant", content: error.message || "NOVA couldn't connect. Please try again." });
      } finally {
        novaBusy = false;
        if (send) { send.disabled = false; send.textContent = "Send"; }
        renderNovaMessages();
        input?.focus();
      }
    }

    function openNovaAssistant() {
      if (!currentUser) {
        showToast("NOVA AI is available after you sign in.");
        openAuthDialog("signin");
        return;
      }
      const todayMins = state.study.history.filter(s => s.date === todayStr()).reduce((a, b) => a + (b.minutes || 0), 0);
      openModal(
        '<section class="nova-panel">' +
          '<header class="nova-header"><div class="nova-mark">✦</div><div class="nova-heading"><div class="nova-title">NOVA <span>AI</span></div><div class="nova-subtitle">Your study companion · Ready to help</div></div>' +
          '<button class="icon-btn nova-close" onclick="closeModal()" aria-label="Close NOVA">✕</button></header>' +
          '<div class="nova-context"><span class="nova-live-dot"></span><span>Today: <strong>' + todayMins + ' study minutes</strong></span><span class="nova-context-sep">•</span><span>' + escapeHtml(state.profile.goal || "Your goals") + '</span></div>' +
          '<div id="novaHistoryView" style="padding:12px 0;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;"><strong>Conversations</strong><button type="button" class="btn btn-primary" onclick="startNovaNewChat()">+ New chat</button></div>' +
            '<div id="novaConversationList"></div>' +
          '</div>' +
          '<div id="novaChatView" hidden>' +
            '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;"><button type="button" class="btn btn-secondary" onclick="showNovaChatView(false);loadNovaConversations(true);">← Chats</button><strong id="novaActiveTitle" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">New conversation</strong></div>' +
            '<div class="nova-chat" id="novaMessages"></div>' +
            '<div class="nova-composer"><textarea id="novaInput" rows="2" placeholder="Ask NOVA anything about your studies…" onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();novaSendMessage();}"></textarea>' +
            '<button class="btn btn-primary nova-send" id="novaSend" onclick="novaSendMessage()" aria-label="Send message">↑</button></div>' +
          '</div>' +
          '<p class="nova-disclaimer">AI-generated responses · Verify important exam facts. Up to 20 chats and 100 messages per chat.</p>' +
        '</section>'
      );
      document.getElementById("appModalContent")?.classList.add("nova-modal-content");
      showNovaChatView(false);
      loadNovaConversations(true).then(function(ready) {
        if (!ready) showToast("NOVA conversations could not be loaded.");
      });
    }

    /* =====================================================================
       TOP COUNTERS & INITIALIZATION
       ===================================================================== */
    function refreshTopCounters() {
      const hist = state.discipline.dayHistory || {};
      let streak = 0;
      for (let i = 0; i < 60; i++) {
        const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
        if (hist[d] === "done") streak++;
        else if (i > 0) break;
      }
      document.getElementById("topStreakCount").textContent = streak;
      document.getElementById("statActiveTrackers").textContent = state.trackers.length;

      let totalT = 0, doneT = 0;
      state.trackers.forEach(t => { totalT += t.tasks.length; doneT += t.tasks.filter(x => x.done).length; });
      document.getElementById("statTodayTasks").textContent = `${doneT}/${totalT}`;

      const todayMins = state.study.history.filter(s => s.date === todayStr()).reduce((a, b) => a + (b.minutes || 0), 0);
      document.getElementById("statFocusToday").textContent = todayMins + "m";

      const wMl = state.hydration.logs[todayStr()] || 0;
      const wGoal = state.hydration.goalMl || 3000;
      document.getElementById("statHydrationHome").textContent = wMl + " ml";
      document.getElementById("homeWaterBar").style.width = Math.min(100, Math.round((wMl / wGoal) * 100)) + "%";
    }

    (function initNexora() {
      // Mark auth boot immediately, before any optional UI rendering can fail.
      const bootDiagnostic = document.getElementById("authRestoreDiagnostic");
      if (bootDiagnostic) {
        bootDiagnostic.dataset.detail = "1";
        bootDiagnostic.textContent = "Auth startup: initializing";
      }

      // Keep one non-critical UI renderer from preventing authentication startup.
      try { applyTheme(state.profile.theme || "dark"); } catch (e) { console.error("NEXORA theme init:", e); }
      try { renderDrawer(); } catch (e) { console.error("NEXORA drawer init:", e); }
      try { renderHomeTrackers(); } catch (e) { console.error("NEXORA home init:", e); }
      try { updateTimerDisplay(); } catch (e) { console.error("NEXORA timer init:", e); }

      if (!sb) {
        const diagnostic = document.getElementById("authRestoreDiagnostic");
        if (diagnostic) {
          diagnostic.dataset.detail = "1";
          diagnostic.textContent = "Supabase client unavailable";
        }
        return;
      }

      // Track auth events so a slower initial getSession() result can never
      // replace a newer sign-in, sign-out, token refresh, or OAuth callback.
      let authEventRevision = 0;
      const applyAuthSession = (session, source) => {
        const previousUserId = currentUser?.id || null;
        const nextUserId = session?.user?.id || null;
        if (previousUserId !== nextUserId) {
          novaMessages = [];
          novaConversations = [];
          novaConversationsLoaded = false;
          novaActiveConversationId = null;
          novaHistoryUserId = nextUserId;
        }
        currentUser = session?.user || null;
        if (session?.user) hideNexoraEntryGate();
        if (previousUserId !== nextUserId && document.getElementById("novaConversationList")) {
          showNovaChatView(false);
          renderNovaConversationList();
          if (nextUserId) loadNovaConversations(true);
        }
        const diagnostic = document.getElementById("authRestoreDiagnostic");
        if (diagnostic) {
          diagnostic.dataset.detail = "1";
          let saved = "unknown";
          try {
            saved = window.localStorage.getItem("nexora-supabase-auth") ? "present" : "missing";
          } catch (_) {}
          diagnostic.textContent = source + ": " + (session?.user ? "session restored" : "no active session") + " · saved login data " + saved;
        }
        try {
          renderSettings();
        } catch (error) {
          if (diagnostic) diagnostic.textContent = "Session received, but account UI failed: " + (error?.message || "unknown error");
          console.error("NEXORA auth UI error:", error);
        }
        if (session?.user) {
          setTimeout(() => {
            if (typeof window.NEXORA_MOUNT_QUIZ === "function") window.NEXORA_MOUNT_QUIZ();
          }, 0);
        }
      };

      sb.auth.onAuthStateChange((event, session) => {
        authEventRevision += 1;
        applyAuthSession(session, "Auth " + event);
        if (event === "PASSWORD_RECOVERY") {
          setTimeout(showPasswordRecoveryDialog, 0);
        }
      });

      const revisionAtRestoreStart = authEventRevision;
      sb.auth.getSession().then(({ data, error }) => {
        if (authEventRevision !== revisionAtRestoreStart) return;
        if (error) {
          const diagnostic = document.getElementById("authRestoreDiagnostic");
          if (diagnostic) {
            diagnostic.dataset.detail = "1";
            diagnostic.textContent = "Session restore error: " + error.message;
          }
          return;
        }
        applyAuthSession(data?.session || null, "Saved-session check");
      }).catch(error => {
        const diagnostic = document.getElementById("authRestoreDiagnostic");
        if (diagnostic) {
          diagnostic.dataset.detail = "1";
          diagnostic.textContent = "Session restore failed: " + (error?.message || "unknown error");
        }
        console.error("NEXORA session restore failed:", error);
      });
    })();
