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
