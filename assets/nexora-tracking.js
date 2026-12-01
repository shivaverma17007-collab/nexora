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
      if (typeof window.renderHomeSyllabusSummary === "function") window.renderHomeSyllabusSummary();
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
