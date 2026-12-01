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
