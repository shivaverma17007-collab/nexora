/* Extracted inline HTML event handlers. No eval/new Function is used. */
(function () {
  "use strict";
  const handlers = {
    "nx-handler-0": function (event) {
      openAuthDialog('signin')
    },
    "nx-handler-1": function (event) {
      openAuthDialog('signup')
    },
    "nx-handler-2": function (event) {
      enterNexoraAsGuest()
    },
    "nx-handler-3": function (event) {
      navigateTo('home')
    },
    "nx-handler-4": function (event) {
      closeDrawer()
    },
    "nx-handler-5": function (event) {
      navigateTo('tracking')
    },
    "nx-handler-6": function (event) {
      openCreateTrackerModal()
    },
    "nx-handler-7": function (event) {
      logWater(250)
    },
    "nx-handler-8": function (event) {
      logWater(500)
    },
    "nx-handler-9": function (event) {
      navigateTo('flow')
    },
    "nx-handler-10": function (event) {
      navigateTo('quizzes')
    },
    "nx-handler-11": function (event) {
      switchDisciplineProgram(this.value)
    },
    "nx-handler-12": function (event) {
      openAddDisciplineTaskModal()
    },
    "nx-handler-13": function (event) {
      setDisciplineIntensity('Light')
    },
    "nx-handler-14": function (event) {
      setDisciplineIntensity('Steady')
    },
    "nx-handler-15": function (event) {
      setDisciplineIntensity('Intense')
    },
    "nx-handler-16": function (event) {
      markDisciplineDayStatus('done')
    },
    "nx-handler-17": function (event) {
      markDisciplineDayStatus('missed')
    },
    "nx-handler-18": function (event) {
      selectTimerPreset('Focus 25', 25, this)
    },
    "nx-handler-19": function (event) {
      selectTimerPreset('Revision', 45, this)
    },
    "nx-handler-20": function (event) {
      selectTimerPreset('Minor Break', 5, this)
    },
    "nx-handler-21": function (event) {
      selectTimerPreset('Major Break', 15, this)
    },
    "nx-handler-22": function (event) {
      openCustomTimerModal()
    },
    "nx-handler-23": function (event) {
      selectStopwatchMode(this)
    },
    "nx-handler-24": function (event) {
      toggleStudyTimer()
    },
    "nx-handler-25": function (event) {
      resetStudyTimer()
    },
    "nx-handler-26": function (event) {
      completeStudySessionNow()
    },
    "nx-handler-27": function (event) {
      updateActiveSubject(this.value)
    },
    "nx-handler-28": function (event) {
      openAddSubjectModal()
    },
    "nx-handler-29": function (event) {
      toggleStudyMusicDrawer()
    },
    "nx-handler-30": function (event) {
      playCategoryQuick('Deep Focus')
    },
    "nx-handler-31": function (event) {
      playCategoryQuick('Study Ambience')
    },
    "nx-handler-32": function (event) {
      togglePlayPause()
    },
    "nx-handler-33": function (event) {
      setMeditationLang('en')
    },
    "nx-handler-34": function (event) {
      setMeditationLang('hi')
    },
    "nx-handler-35": function (event) {
      setMeditationDuration(5, this)
    },
    "nx-handler-36": function (event) {
      setMeditationDuration(10, this)
    },
    "nx-handler-37": function (event) {
      setMeditationDuration(15, this)
    },
    "nx-handler-38": function (event) {
      setMeditationDuration(20, this)
    },
    "nx-handler-39": function (event) {
      toggleMeditationRun()
    },
    "nx-handler-40": function (event) {
      speakCurrentMeditationPrompt()
    },
    "nx-handler-41": function (event) {
      stopMeditationSession(true)
    },
    "nx-handler-42": function (event) {
      setBreathPattern('box', this)
    },
    "nx-handler-43": function (event) {
      setBreathPattern('478', this)
    },
    "nx-handler-44": function (event) {
      setBreathPattern('balanced', this)
    },
    "nx-handler-45": function (event) {
      toggleBreathingExercise()
    },
    "nx-handler-46": function (event) {
      playCategoryQuick('Nature Sounds')
    },
    "nx-handler-47": function (event) {
      filterTrackers('all', this)
    },
    "nx-handler-48": function (event) {
      filterTrackers('sprint', this)
    },
    "nx-handler-49": function (event) {
      filterTrackers('freestyle', this)
    },
    "nx-handler-50": function (event) {
      filterTrackers('end-date', this)
    },
    "nx-handler-51": function (event) {
      handleLocalMp3Upload(event)
    },
    "nx-handler-52": function (event) {
      openFullScreenPlayer()
    },
    "nx-handler-53": function (event) {
      renderFlowTracks()
    },
    "nx-handler-54": function (event) {
      setFlowCollection('all', this)
    },
    "nx-handler-55": function (event) {
      setFlowCollection('favorites', this)
    },
    "nx-handler-56": function (event) {
      setFlowCollection('recent', this)
    },
    "nx-handler-57": function (event) {
      setFlowCollection('playlists', this)
    },
    "nx-handler-58": function (event) {
      setFlowCategory('All', this)
    },
    "nx-handler-59": function (event) {
      setFlowCategory('Deep Focus', this)
    },
    "nx-handler-60": function (event) {
      setFlowCategory('Relax & Break', this)
    },
    "nx-handler-61": function (event) {
      setFlowCategory('Study Ambience', this)
    },
    "nx-handler-62": function (event) {
      setFlowCategory('Nature Sounds', this)
    },
    "nx-handler-63": function (event) {
      setFlowCategory('Meditation', this)
    },
    "nx-handler-64": function (event) {
      setFlowCategory('Sleep & Dreamscape', this)
    },
    "nx-handler-65": function (event) {
      toggleShuffle()
    },
    "nx-handler-66": function (event) {
      prevTrack()
    },
    "nx-handler-67": function (event) {
      nextTrack()
    },
    "nx-handler-68": function (event) {
      cycleRepeat()
    },
    "nx-handler-69": function (event) {
      setSleepTimer(this.value)
    },
    "nx-handler-70": function (event) {
      seekAudio(this.value)
    },
    "nx-handler-71": function (event) {
      setAudioVolume(this.value)
    },
    "nx-handler-72": function (event) {
      openHydrationGoalModal()
    },
    "nx-handler-73": function (event) {
      logWater(750)
    },
    "nx-handler-74": function (event) {
      resetTodayWater()
    },
    "nx-handler-75": function (event) {
      setSocialTab('feed', this)
    },
    "nx-handler-76": function (event) {
      setSocialTab('search', this)
    },
    "nx-handler-77": function (event) {
      setSocialTab('notifications', this)
    },
    "nx-handler-78": function (event) {
      setSocialTab('reviews', this)
    },
    "nx-handler-79": function (event) {
      publishSocialPost()
    },
    "nx-handler-80": function (event) {
      searchCommunityUsers(this.value)
    },
    "nx-handler-81": function (event) {
      submitAppReview()
    },
    "nx-handler-82": function (event) {
      selectJournalMood('Focused', this)
    },
    "nx-handler-83": function (event) {
      selectJournalMood('Grateful', this)
    },
    "nx-handler-84": function (event) {
      selectJournalMood('Calm', this)
    },
    "nx-handler-85": function (event) {
      selectJournalMood('Determined', this)
    },
    "nx-handler-86": function (event) {
      saveJournalEntry()
    },
    "nx-handler-87": function (event) {
      syncCloudBackupNow()
    },
    "nx-handler-88": function (event) {
      restoreCloudBackupPrompt()
    },
    "nx-handler-89": function (event) {
      signOutAccount()
    },
    "nx-handler-90": function (event) {
      saveProfileDetails()
    },
    "nx-handler-91": function (event) {
      setThemeMode('dark')
    },
    "nx-handler-92": function (event) {
      setThemeMode('light')
    },
    "nx-handler-93": function (event) {
      setThemeMode('system')
    },
    "nx-handler-94": function (event) {
      exportLocalJson()
    },
    "nx-handler-95": function (event) {
      importLocalJson(event)
    },
    "nx-handler-96": function (event) {
      openNovaAssistant()
    },
    "nx-handler-97": function (event) {
      this.src='./nexora-home-scene.jpg'
    },
    "nx-handler-98": function (event) {
      navigateTo('discipline')
    },
    "nx-handler-99": function (event) {
      navigateTo('study')
    },
    "nx-handler-100": function (event) {
      navigateTo('mindful')
    },
    "nx-handler-101": function (event) {
      if(event.target===this) closeModal()
    }
  };
  const eventTypes = ["click","change","input","error"];
  eventTypes.forEach(function (type) {
    document.addEventListener(type, function (event) {
      const target = event.target;
      if (!target || typeof target.closest !== "function") return;
      const element = target.closest("[data-nx-" + type + "]");
      if (!element) return;
      const handler = handlers[element.getAttribute("data-nx-" + type)];
      if (typeof handler !== "function") return;
      if (handler.call(element, event) === false) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);
  });
})();
