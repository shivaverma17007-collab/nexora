/* NEXORA syllabus tracker.
   Stores subject/chapter progress inside the existing app state so it is
   preserved by the current local/cloud backup workflow without schema changes. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ensure = () => {
    if (!state.syllabus || typeof state.syllabus !== "object") state.syllabus = {subjects:[]};
    if (!Array.isArray(state.syllabus.subjects)) state.syllabus.subjects = [];
    state.syllabus.subjects.forEach(subject => { if (!Array.isArray(subject.chapters)) subject.chapters = []; });
  };
  const totals = () => {
    ensure();
    const subjects = state.syllabus.subjects, chapters = subjects.flatMap(subject => subject.chapters);
    const done = chapters.filter(chapter => chapter.status === "completed").length;
    const active = chapters.filter(chapter => chapter.status === "in-progress").length;
    return {subjects,chapters,done,active,total:chapters.length,percent:chapters.length ? Math.round(done / chapters.length * 100) : 0};
  };
  function renderHomeSyllabusSummary() {
    const host = $("homeSyllabusSummary");
    if (!host) return;
    const t = totals();
    host.innerHTML = '<div class="grid-3" style="margin:0 0 12px">' +
      '<div><div class="stat-lbl">Subjects</div><div class="stat-val">' + t.subjects.length + '</div></div>' +
      '<div><div class="stat-lbl">Chapters completed</div><div class="stat-val">' + t.done + '/' + t.total + '</div></div>' +
      '<div><div class="stat-lbl">In progress</div><div class="stat-val">' + t.active + '</div></div></div>' +
      '<p class="card-sub" style="margin:0 0 10px">' + (t.total ? t.percent + '% of your recorded chapters completed' : 'Add chapters to your subjects to start tracking real syllabus coverage.') + '</p>';
    const bar = $("homeSyllabusBar"); if (bar) bar.style.width = t.percent + "%";
  }
  function subjectHtml(subject) {
    const chapters = subject.chapters || [], done = chapters.filter(chapter => chapter.status === "completed").length;
    const pct = chapters.length ? Math.round(done / chapters.length * 100) : 0;
    return '<article class="nx-syllabus-subject glass-card" data-syl-card="' + esc(subject.id) + '">' +
      '<div class="card-header"><div><div class="card-title">' + esc(subject.name) + '</div><div class="card-sub">' + done + ' of ' + chapters.length + ' chapters completed</div></div>' +
      '<div class="nx-syllabus-actions"><button class="btn btn-sm" type="button" data-syl-edit-subject="' + esc(subject.id) + '">Rename</button><button class="btn btn-sm btn-danger" type="button" data-syl-delete-subject="' + esc(subject.id) + '">Remove</button></div></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div><div class="nx-syllabus-chapters">' +
      (chapters.length ? chapters.map(chapter => '<div class="nx-syllabus-chapter"><div class="nx-syllabus-chapter-copy"><strong>' + esc(chapter.title) + '</strong>' + (chapter.notes ? '<small>' + esc(chapter.notes) + '</small>' : '') + '</div>' +
        '<select class="select nx-syllabus-status" aria-label="Status for ' + esc(chapter.title) + '" data-syl-status="' + esc(chapter.id) + '" data-syl-subject="' + esc(subject.id) + '">' +
        '<option value="not-started"' + ((chapter.status || "not-started") === "not-started" ? " selected" : "") + '>Not started</option>' +
        '<option value="in-progress"' + (chapter.status === "in-progress" ? " selected" : "") + '>In progress</option>' +
        '<option value="completed"' + (chapter.status === "completed" ? " selected" : "") + '>Completed</option></select>' +
        '<div class="nx-syllabus-chapter-actions"><button class="btn btn-sm" type="button" data-syl-edit-chapter="' + esc(chapter.id) + '" data-syl-subject="' + esc(subject.id) + '">Edit</button><button class="btn btn-sm btn-danger" type="button" data-syl-delete-chapter="' + esc(chapter.id) + '" data-syl-subject="' + esc(subject.id) + '" aria-label="Delete chapter">×</button></div></div>').join("") :
        '<p class="card-sub nx-syllabus-empty">No chapters added yet. Add the topics from your exam syllabus to begin.</p>') +
      '</div><button class="btn btn-sm nx-syllabus-add-chapter" type="button" data-syl-add-chapter="' + esc(subject.id) + '">+ Add chapter</button></article>';
  }
  function renderSyllabus() {
    const t = totals();
    if ($("sylSubjectCount")) $("sylSubjectCount").textContent = t.subjects.length;
    if ($("sylDoneCount")) $("sylDoneCount").textContent = t.done + "/" + t.total;
    if ($("sylPercent")) $("sylPercent").textContent = t.percent + "%";
    if ($("sylOverallBar")) $("sylOverallBar").style.width = t.percent + "%";
    const list = $("sylSubjectsList");
    if (list) list.innerHTML = t.subjects.length ? t.subjects.map(subjectHtml).join("") :
      '<div class="nx-syllabus-empty-state"><strong>No subjects yet</strong><p>Add your first subject, then split it into chapters or topics.</p><button type="button" class="btn btn-primary btn-sm" data-syl-add-subject>+ Add subject</button></div>';
    renderHomeSyllabusSummary();
  }
  function openSubjectModal(subject) {
    const editing = !!subject;
    openModal('<div class="nx-modal-heading"><span class="nx-eyebrow">SYLLABUS STRUCTURE</span><h3>' + (editing ? "Rename subject" : "Add a subject") + '</h3></div>' +
      '<form id="sylSubjectForm" class="modal-form"><input type="hidden" name="subjectId" value="' + esc(subject?.id || "") + '">' +
      '<label>Subject name<input class="input" name="name" maxlength="70" required value="' + esc(subject?.name || "") + '" placeholder="e.g. General Awareness"></label>' +
      '<div class="modal-actions"><button type="button" class="btn" data-syl-close>Cancel</button><button type="submit" class="btn btn-primary">' + (editing ? "Save changes" : "Add subject") + '</button></div></form>');
  }
  function openChapterModal(subjectId, chapter) {
    const editing = !!chapter;
    openModal('<div class="nx-modal-heading"><span class="nx-eyebrow">CHAPTER TRACKING</span><h3>' + (editing ? "Edit chapter" : "Add a chapter") + '</h3></div>' +
      '<form id="sylChapterForm" class="modal-form"><input type="hidden" name="subjectId" value="' + esc(subjectId) + '">' +
      '<input type="hidden" name="chapterId" value="' + esc(chapter?.id || "") + '">' +
      '<label>Chapter or topic<input class="input" name="title" maxlength="100" required value="' + esc(chapter?.title || "") + '" placeholder="e.g. Trigonometry"></label>' +
      '<label>Notes (optional)<textarea class="textarea" name="notes" rows="2" maxlength="500" placeholder="Important subtopics, PYQs or revision notes">' + esc(chapter?.notes || "") + '</textarea></label>' +
      '<label>Initial status<select class="select" name="status"><option value="not-started"' + (!chapter || chapter.status === "not-started" ? " selected" : "") + '>Not started</option><option value="in-progress"' + (chapter?.status === "in-progress" ? " selected" : "") + '>In progress</option><option value="completed"' + (chapter?.status === "completed" ? " selected" : "") + '>Completed</option></select></label>' +
      '<div class="modal-actions"><button type="button" class="btn" data-syl-close>Cancel</button><button type="submit" class="btn btn-primary">' + (editing ? "Save chapter" : "Add chapter") + '</button></div></form>');
  }
  async function confirmAction(message) {
    if (typeof window.nexoraConfirm === "function") return await window.nexoraConfirm(message, "Remove syllabus item?");
    return true;
  }
  document.addEventListener("click", async event => {
    const target = event.target.closest("[data-syl-add-subject],[data-syl-edit-subject],[data-syl-delete-subject],[data-syl-add-chapter],[data-syl-edit-chapter],[data-syl-delete-chapter],[data-syl-close]");
    if (!target) return;
    if (target.hasAttribute("data-syl-close")) { closeModal(); return; }
    if (target.hasAttribute("data-syl-add-subject")) { openSubjectModal(null); return; }
    if (target.hasAttribute("data-syl-edit-subject")) { openSubjectModal(state.syllabus.subjects.find(item => item.id === target.getAttribute("data-syl-edit-subject"))); return; }
    if (target.hasAttribute("data-syl-delete-subject")) {
      const id = target.getAttribute("data-syl-delete-subject");
      if (await confirmAction("This removes the subject and its chapter list from your syllabus.")) {
        state.syllabus.subjects = state.syllabus.subjects.filter(item => item.id !== id); saveState(); renderSyllabus();
      }
      return;
    }
    if (target.hasAttribute("data-syl-add-chapter")) { openChapterModal(target.getAttribute("data-syl-add-chapter"), null); return; }
    const subjectId = target.getAttribute("data-syl-subject"), chapterId = target.getAttribute("data-syl-edit-chapter") || target.getAttribute("data-syl-delete-chapter");
    const subject = state.syllabus.subjects.find(item => item.id === subjectId), chapter = subject?.chapters.find(item => item.id === chapterId);
    if (!subject || !chapterId) return;
    if (target.hasAttribute("data-syl-edit-chapter")) { openChapterModal(subject.id, chapter); return; }
    if (target.hasAttribute("data-syl-delete-chapter") && await confirmAction("This removes the chapter from your syllabus.")) {
      subject.chapters = subject.chapters.filter(item => item.id !== chapterId); saveState(); renderSyllabus();
    }
  });
  document.addEventListener("change", event => {
    const select = event.target.closest("[data-syl-status]"); if (!select) return;
    const subject = state.syllabus.subjects.find(item => item.id === select.dataset.sylSubject);
    const chapter = subject?.chapters.find(item => item.id === select.dataset.sylStatus); if (!chapter) return;
    chapter.status = select.value; saveState(); renderSyllabus();
  });
  document.addEventListener("submit", event => {
    if (event.target.id === "sylSubjectForm") {
      event.preventDefault(); const data = new FormData(event.target), id = String(data.get("subjectId") || ""), name = String(data.get("name") || "").trim();
      if (!name) return; const existing = state.syllabus.subjects.find(item => item.id === id);
      if (existing) existing.name = name; else state.syllabus.subjects.push({id:"subject-" + Date.now(),name,chapters:[]});
      closeModal(); saveState(); renderSyllabus(); showToast("Subject saved.");
    }
    if (event.target.id === "sylChapterForm") {
      event.preventDefault(); const data = new FormData(event.target), subject = state.syllabus.subjects.find(item => item.id === String(data.get("subjectId") || ""));
      if (!subject) return; const id = String(data.get("chapterId") || ""), title = String(data.get("title") || "").trim(); if (!title) return;
      const existing = subject.chapters.find(item => item.id === id), values = {title,notes:String(data.get("notes") || "").trim(),status:String(data.get("status") || "not-started")};
      if (existing) Object.assign(existing, values); else subject.chapters.push({id:"chapter-" + Date.now(),...values});
      closeModal(); saveState(); renderSyllabus(); showToast("Chapter saved.");
    }
  });
  window.renderSyllabus = renderSyllabus;
  window.renderHomeSyllabusSummary = renderHomeSyllabusSummary;
  ensure(); renderHomeSyllabusSummary();
})();