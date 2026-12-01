/* =====================================================================
       6. NEXORA FLOW — REAL HTML5 MP3 PLAYER (HOLIZNACC0 + PURRPLE CAT)
       ===================================================================== */
    const TRACK_LIBRARY = [
      /* 10 Proposed HoliznaCC0 CC0 Tracks (FMA Public Domain) */
      { id: "hz_1", title: "Calm Currents", artist: "HoliznaCC0", category: "Deep Focus", duration: "2:34", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Calm Currents ( Lofi , Relax , Calm ).mp3", art: "./nexora-home-scene.jpg" },
      { id: "hz_2", title: "Ease into Night", artist: "HoliznaCC0", category: "Sleep & Dreamscape", duration: "2:48", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Ease into Night ( Lofi , Relax , Chill ).mp3", art: "./nexora-mindful-scene.jpg" },
      { id: "hz_3", title: "Lucid", artist: "HoliznaCC0", category: "Meditation", duration: "2:22", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Lucid ( Lofi , Dreamy , Chill ).mp3", art: "./nexora-mindful-scene.png" },
      { id: "hz_4", title: "Moon Unit", artist: "HoliznaCC0", category: "Study Ambience", duration: "2:41", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Moon Unit ( Lofi , Reflection , Dreamy ).mp3", art: "./nexora-study-scene.png" },
      { id: "hz_5", title: "Peaceful Drift", artist: "HoliznaCC0", category: "Nature Sounds", duration: "2:19", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Peaceful Drift ( Lofi , Nostalgic , Calm ).mp3", art: "./nexora-home-scene.jpg" },
      { id: "hz_6", title: "One Night In France", artist: "HoliznaCC0", category: "Relax & Break", duration: "2:36", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - One Night In France ( Lofi, Nostalgic, Chill ).mp3", art: "./nexora-home-scene.png" },
      { id: "hz_7", title: "Still Life", artist: "HoliznaCC0", category: "Deep Focus", duration: "2:29", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Still Life ( Lofi , Chill , Nostalgic ).mp3", art: "./nexora-study-scene.png" },
      { id: "hz_8", title: "Tetrapod", artist: "HoliznaCC0", category: "Relax & Break", duration: "2:15", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Tetrapod ( LoFi , Relaxing ).mp3.mp3", art: "./nexora-mindful-scene.png" },
      { id: "hz_9", title: "Tokyo Sunset", artist: "HoliznaCC0", category: "Study Ambience", duration: "2:52", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Tokyo Sunset ( Lofi , Peaceful , Soft ).mp3", art: "./nexora-home-scene.jpg" },
      { id: "hz_10", title: "Warm Fuzz", artist: "HoliznaCC0", category: "Sleep & Dreamscape", duration: "2:30", license: "CC0 1.0 Public Domain", sourceUrl: "https://freemusicarchive.org/music/holiznacc0/", src: "./HoliznaCC0 - Warm Fuzz ( LoFi , Retro ).mp3", art: "./nexora-mindful-scene.jpg" },

      /* Verified Purrple Cat CC BY 4.0 HTTPS MP3 Streams across all 6 Categories */
      { id: "pc_1", title: "Cozy Fireplace", artist: "Purrple Cat", category: "Deep Focus", duration: "2:56", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-CozyFireplace-01-CozyFireplace.mp3", art: "./nexora-study-scene.png" },
      { id: "pc_2", title: "Still Waters", artist: "Purrple Cat", category: "Nature Sounds", duration: "3:12", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-StillWaters-01-StillWaters.mp3", art: "./nexora-mindful-scene.png" },
      { id: "pc_3", title: "Equinox", artist: "Purrple Cat", category: "Meditation", duration: "2:45", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-Equinox-01-Equinox.mp3", art: "./nexora-mindful-scene.png" },
      { id: "pc_4", title: "Midnight Snack", artist: "Purrple Cat", category: "Relax & Break", duration: "2:38", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-MidnightSnack-01-MidnightSnack.mp3", art: "./nexora-home-scene.jpg" },
      { id: "pc_5", title: "Field of Fireflies", artist: "Purrple Cat", category: "Sleep & Dreamscape", duration: "3:04", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-FieldOfFireflies-01-FieldOfFireflies.mp3", art: "./nexora-mindful-scene.jpg" },
      { id: "pc_6", title: "Green Tea", artist: "Purrple Cat", category: "Study Ambience", duration: "2:50", license: "CC BY 4.0", sourceUrl: "https://purrplecat.com", src: "https://purrplecat-audio.pages.dev/audio/PurrpleCat-GreenTea-01-GreenTea.mp3", art: "./nexora-study-scene.png" }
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
