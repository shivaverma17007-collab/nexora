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
