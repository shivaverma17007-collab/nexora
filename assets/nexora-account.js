/* =====================================================================
       13. SETTINGS, GOOGLE/EMAIL AUTH & NON-DESTRUCTIVE GUEST MERGE
       ===================================================================== */
    function renderSettings() {
      document.getElementById("profileNameInput").value = state.profile.name || "";
      document.getElementById("profileGoalInput").value = state.profile.goal || "";
      const signedIn = Boolean(currentUser);
      const authDiagnostic = document.getElementById("authRestoreDiagnostic");
      if (authDiagnostic && !authDiagnostic.dataset.detail) {
        authDiagnostic.textContent = signedIn ? "Session active: " + (currentUser.email || "account connected") : "No active session detected";
      }
      document.getElementById("guestAuthControls").style.display = signedIn ? "none" : "block";
      document.getElementById("signedInControls").style.display = signedIn ? "block" : "none";
      document.getElementById("authStatusBadge").textContent = signedIn ? "Cloud Connected" : "Guest Mode";
      document.getElementById("drawerUserLabel").textContent = signedIn ? (currentUser.email || "Signed In") : "Guest Explorer";
      if (signedIn) {
        document.getElementById("signedInEmailLabel").textContent = currentUser.email || "Connected Account";
        document.getElementById("signedInUidLabel").textContent = "User ID: " + currentUser.id.slice(0, 8) + "…";
      }
    }

    function saveProfileDetails() {
      state.profile.name = document.getElementById("profileNameInput").value.trim() || "Seeker";
      state.profile.goal = document.getElementById("profileGoalInput").value.trim() || "SSC CGL — MEA ASO";
      saveState();
      renderHomeTrackers();
      showToast("Profile saved");
    }
