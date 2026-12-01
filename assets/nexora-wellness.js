/* =====================================================================
       4. MINDFUL MOMENTS (HINDI/ENGLISH GUIDED + BOX BREATHING)
       ===================================================================== */
    let medLang = "en";
    let medDuration = 5;
    let medRemaining = 300;
    let medInterval = null;
    let activeMedSession = null;

    const MEDITATION_PROGRAMS = [
      {
        id: "med_focus",
        enTitle: "Laser Exam Focus & Clarity",
        hiTitle: "एकाग्रता और मानसिक स्पष्टता ध्यान",
        enScript: "Close your eyes gently. Feel the cool underwater stillness around you. Inhale clarity, exhale scattered thoughts. Bring your full awareness to the point between your eyebrows.",
        hiScript: "अपनी आँखें कोमलता से बंद करें। अपने चारों ओर गहरे शांत जल की शीतलता महसूस करें। गहरी श्वास के साथ एकाग्रता भीतर लें और भटकाव बाहर छोड़ें।"
      },
      {
        id: "med_calm",
        enTitle: "Stress Release & Overthinking Reset",
        hiTitle: "तनाव मुक्ति और शांत मन साधना",
        enScript: "Let your shoulders drop away from your ears. Notice each breath rising like gentle bubbles toward sunlight. Nothing needs to be solved in this moment—simply observe and rest.",
        hiScript: "अपने कंधों को ढीला छोड़ दें। हर श्वास को सूर्य की किरणों की ओर उठते हुए शांत बुलबुलों की तरह देखें। इस क्षण कुछ भी सिद्ध नहीं करना है—बस शांत रहें।"
      },
      {
        id: "med_sleep",
        enTitle: "Deep Night Relaxation",
        hiTitle: "गहरी विश्राम और निद्रा ध्यान",
        enScript: "Scan slowly from the crown of your head down to your toes, releasing all tension with every slow exhalation.",
        hiScript: "सिर से लेकर पैरों तक पूरे शरीर को धीरे-धीरे शिथिल करें और प्रत्येक प्रश्वास के साथ सारी थकान छोड़ दें।"
      }
    ];

    function renderMindful() {
      const el = document.getElementById("meditationSessionCards");
      el.innerHTML = MEDITATION_PROGRAMS.map(p => `
        <div class="task-row" style="align-items:center;">
          <div>
            <div style="font-weight:700;font-size:0.88rem;">${medLang === "hi" ? p.hiTitle : p.enTitle}</div>
            <div class="card-sub">${medDuration} mins • ${medLang === "hi" ? "हिंदी निर्देशित" : "English Guided"}</div>
          </div>
          <button class="btn btn-primary btn-sm" onclick="startMeditationSession('${p.id}')">▶ Begin</button>
        </div>
      `).join("");
    }

    function setMeditationLang(lang) {
      medLang = lang;
      document.getElementById("medLangEn").classList.toggle("active", lang === "en");
      document.getElementById("medLangHi").classList.toggle("active", lang === "hi");
      renderMindful();
    }

    function setMeditationDuration(mins, btn) {
      medDuration = mins;
      document.querySelectorAll("#medDurationChips .chip").forEach(c => c.classList.remove("active"));
      if (btn) btn.classList.add("active");
      renderMindful();
    }

    function startMeditationSession(id) {
      activeMedSession = MEDITATION_PROGRAMS.find(x => x.id === id);
      if (!activeMedSession) return;
      clearInterval(medInterval);
      medRemaining = medDuration * 60;
      document.getElementById("activeMeditationPanel").style.display = "block";
      document.getElementById("activeMedTitle").textContent = medLang === "hi" ? activeMedSession.hiTitle : activeMedSession.enTitle;
      document.getElementById("activeMedPrompt").textContent = medLang === "hi" ? activeMedSession.hiScript : activeMedSession.enScript;
      speakCurrentMeditationPrompt();
      playCategoryQuick("Meditation");
      runMeditationClock();
    }

    function runMeditationClock() {
      clearInterval(medInterval);
      document.getElementById("medRunBtn").textContent = "⏸ Pause";
      medInterval = setInterval(() => {
        if (medRemaining > 0) {
          medRemaining--;
          const m = Math.floor(medRemaining / 60);
          const s = medRemaining % 60;
          document.getElementById("activeMedTimer").textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
        } else {
          stopMeditationSession(true);
        }
      }, 1000);
    }

    function toggleMeditationRun() {
      if (medInterval) {
        clearInterval(medInterval);
        medInterval = null;
        document.getElementById("medRunBtn").textContent = "▶ Resume";
      } else {
        runMeditationClock();
      }
    }

    function speakCurrentMeditationPrompt() {
      try {
        if (!("speechSynthesis" in window) || !activeMedSession) return;
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(medLang === "hi" ? activeMedSession.hiScript : activeMedSession.enScript);
        utter.lang = medLang === "hi" ? "hi-IN" : "en-US";
        utter.rate = 0.88;
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    }

    function stopMeditationSession(logIt) {
      clearInterval(medInterval);
      medInterval = null;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      document.getElementById("activeMeditationPanel").style.display = "none";
      if (logIt && activeMedSession) {
        state.meditationSessions.unshift({
          id: "med_" + Date.now(),
          title: medLang === "hi" ? activeMedSession.hiTitle : activeMedSession.enTitle,
          minutes: medDuration,
          lang: medLang,
          date: todayStr()
        });
        saveState();
        showToast(`🪷 Logged ${medDuration} mins of Mindful Meditation`);
      }
    }

    /* Breathing Orb */
    let breathPattern = "box";
    let breathTimer = null;
    let breathRunning = false;

    function setBreathPattern(p, btn) {
      breathPattern = p;
      document.querySelectorAll("#breathPatternChips .chip").forEach(c => c.classList.remove("active"));
      if (btn) btn.classList.add("active");
    }

    function toggleBreathingExercise() {
      const orb = document.getElementById("breathOrb");
      const inst = document.getElementById("breathInstruction");
      const btn = document.getElementById("breathToggleBtn");
      if (breathRunning) {
        breathRunning = false;
        clearTimeout(breathTimer);
        orb.className = "breath-orb";
        orb.textContent = "Ready";
        inst.textContent = "Breathing paused";
        btn.textContent = "Start Breathing";
        return;
      }
      breathRunning = true;
      btn.textContent = "Stop";
      const phases = breathPattern === "box"
        ? [{ label: "Inhale 4s", cls: "inhale", ms: 4000 }, { label: "Hold 4s", cls: "hold", ms: 4000 }, { label: "Exhale 4s", cls: "exhale", ms: 4000 }, { label: "Hold 4s", cls: "", ms: 4000 }]
        : breathPattern === "478"
        ? [{ label: "Inhale 4s", cls: "inhale", ms: 4000 }, { label: "Hold 7s", cls: "hold", ms: 7000 }, { label: "Exhale 8s", cls: "exhale", ms: 8000 }]
        : [{ label: "Inhale 5s", cls: "inhale", ms: 5000 }, { label: "Exhale 5s", cls: "exhale", ms: 5000 }];

      let idx = 0;
      const step = () => {
        if (!breathRunning) return;
        const ph = phases[idx % phases.length];
        orb.className = "breath-orb " + ph.cls;
        orb.textContent = ph.label;
        inst.textContent = "Follow the luminous orb smoothly";
        idx++;
        breathTimer = setTimeout(step, ph.ms);
      };
      step();
    }
