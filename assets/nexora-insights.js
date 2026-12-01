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
