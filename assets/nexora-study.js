/* =====================================================================
       3. STUDY SPACE (FOCUS TIMER, PRESETS, CUSTOM, STOPWATCH, SUBJECTS)
       ===================================================================== */
    let timerSeconds = 25 * 60;
    let timerTotalSeconds = 25 * 60;
    let timerMode = "Focus 25";
    let isStopwatch = false;
    let timerInterval = null;
    let timerStartedAt = null;
    let timerBaseSeconds = 0;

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
      timerStartedAt = null;
      timerBaseSeconds = 0;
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
      timerStartedAt = null;
      timerBaseSeconds = 0;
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
        if (timerStartedAt !== null) {
          const elapsed = Math.max(0, Math.floor((Date.now() - timerStartedAt) / 1000));
          timerSeconds = isStopwatch
            ? timerBaseSeconds + elapsed
            : Math.max(0, timerBaseSeconds - elapsed);
        }
        timerStartedAt = null;
        timerBaseSeconds = timerSeconds;
        updateTimerDisplay();
        btn.textContent = "▶ Resume";
        return;
      }

      timerStartedAt = Date.now();
      timerBaseSeconds = timerSeconds;
      btn.textContent = "⏸ Pause";
      const tick = () => {
        const elapsed = Math.max(0, Math.floor((Date.now() - timerStartedAt) / 1000));
        timerSeconds = isStopwatch
          ? timerBaseSeconds + elapsed
          : Math.max(0, timerBaseSeconds - elapsed);
        updateTimerDisplay();
        if (!isStopwatch && timerSeconds <= 0) {
          clearInterval(timerInterval);
          timerInterval = null;
          timerStartedAt = null;
          timerBaseSeconds = 0;
          btn.textContent = "▶ Start";
          completeStudySessionNow();
        }
      };
      tick();
      if (timerStartedAt !== null) timerInterval = setInterval(tick, 250);
    }

    function resetStudyTimer() {
      clearInterval(timerInterval);
      timerInterval = null;
      timerStartedAt = null;
      timerBaseSeconds = 0;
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
