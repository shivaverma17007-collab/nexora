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
