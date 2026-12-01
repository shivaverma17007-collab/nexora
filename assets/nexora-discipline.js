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
