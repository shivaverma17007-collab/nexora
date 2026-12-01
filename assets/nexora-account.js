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


    function promptSafeGuestMerge() {
      openModal(`
        <h3 style="margin-bottom:8px;">Safe Guest Data Merge</h3>
        <p class="card-sub" style="margin-bottom:14px;">We preserved a pre-merge snapshot on your device. How would you like to sync your Guest progress with your Cloud account?</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="btn btn-primary" onclick="executeSafeCloudMerge(true)">Merge Guest + Cloud Data (Recommended)</button>
          <button class="btn" onclick="executeSafeCloudMerge(false)">Keep Local Guest Data &amp; Upload to Cloud</button>
          <button class="btn" onclick="closeModal()">Decide Later</button>
        </div>
      `);
    }

    function isBackupObject(value) {
      return Boolean(value) && typeof value === "object" && !Array.isArray(value);
    }

    function isNexoraV2CloudBackup(value) {
      return isBackupObject(value) &&
        Array.isArray(value.tasks) &&
        Array.isArray(value.trackerLogs) &&
        Array.isArray(value.trackers) &&
        Array.isArray(value.study) &&
        isBackupObject(value.settings);
    }

    function isCurrentAppBackup(value) {
      return isBackupObject(value) &&
        isBackupObject(value.profile) &&
        isBackupObject(value.discipline) &&
        isBackupObject(value.study) &&
        isBackupObject(value.hydration) &&
        Array.isArray(value.trackers);
    }

    function mergeBackupValues(remoteValue, localValue) {
      if (Array.isArray(remoteValue) && Array.isArray(localValue)) {
        const merged = remoteValue.map(item => item);
        for (const localItem of localValue) {
          const localId = isBackupObject(localItem) && localItem.id != null ? String(localItem.id) : null;
          if (localId !== null) {
            const existingIndex = merged.findIndex(item => isBackupObject(item) && item.id != null && String(item.id) === localId);
            if (existingIndex >= 0) merged[existingIndex] = mergeBackupValues(merged[existingIndex], localItem);
            else merged.push(localItem);
          } else {
            const serialized = JSON.stringify(localItem);
            if (!merged.some(item => JSON.stringify(item) === serialized)) merged.push(localItem);
          }
        }
        return merged;
      }
      if (isBackupObject(remoteValue) && isBackupObject(localValue)) {
        const merged = { ...remoteValue };
        Object.keys(localValue).forEach(key => {
          merged[key] = Object.prototype.hasOwnProperty.call(remoteValue, key)
            ? mergeBackupValues(remoteValue[key], localValue[key])
            : localValue[key];
        });
        return merged;
      }
      return localValue === undefined ? remoteValue : localValue;
    }

    function buildCurrentAppCloudPayload(remoteValue, localValue, mergeExisting) {
      if (!remoteValue) return localValue;
      if (isNexoraV2CloudBackup(remoteValue)) {
        const previousLegacy = isCurrentAppBackup(remoteValue.legacy_v1) ? remoteValue.legacy_v1 : null;
        const legacy = mergeExisting && previousLegacy
          ? mergeBackupValues(previousLegacy, localValue)
          : localValue;
        return {
          ...remoteValue,
          legacy_v1: legacy,
          __nexoraBackupCompatibility: {
            version: 2,
            legacyV1UpdatedAt: new Date().toISOString()
          }
        };
      }
      if (isCurrentAppBackup(remoteValue)) {
        return mergeExisting ? mergeBackupValues(remoteValue, localValue) : localValue;
      }
      throw new Error("Cloud backup format is not recognized. The existing cloud copy was left untouched.");
    }

    async function writeVerifiedCloudBackup(payload) {
      const { error } = await sb.from("nexora_user_data").upsert({
        user_id: currentUser.id,
        data: payload,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" });
      if (error) throw error;
      const verification = await sb.from("nexora_user_data")
        .select("updated_at")
        .eq("user_id", currentUser.id)
        .maybeSingle();
      if (verification.error) throw verification.error;
      if (!verification.data?.updated_at) throw new Error("Backup write could not be verified.");
    }

    async function executeSafeCloudMerge(mergeWithCloud) {
      closeModal();
      if (!sb || !currentUser) return;
      try {
        localStorage.setItem("nexora_pre_merge_snapshot", JSON.stringify(state));
        const sessionResult = await sb.auth.getSession();
        if (sessionResult.error) throw sessionResult.error;
        if (sessionResult.data?.session?.user?.id !== currentUser.id) {
          throw new Error("Your login session is no longer active. Sign in again.");
        }
        const cloudResult = await sb.from("nexora_user_data")
          .select("data")
          .eq("user_id", currentUser.id)
          .maybeSingle();
        if (cloudResult.error) throw cloudResult.error;
        const remote = cloudResult.data?.data || null;

        if (mergeWithCloud && remote) {
          const compatibleRemote = isNexoraV2CloudBackup(remote) ? remote.legacy_v1 : remote;
          if (compatibleRemote && isCurrentAppBackup(compatibleRemote)) {
            state = mergeBackupValues(compatibleRemote, state);
            saveState();
          } else if (!isNexoraV2CloudBackup(remote) && !isCurrentAppBackup(remote)) {
            throw new Error("Cloud data uses an unknown format. Nothing was overwritten.");
          }
        }

        const payload = buildCurrentAppCloudPayload(remote, state, mergeWithCloud);
        await writeVerifiedCloudBackup(payload);
        renderHomeTrackers();
        showToast(isNexoraV2CloudBackup(remote)
          ? "☁️ Device backup verified. Newer cloud data was preserved separately."
          : "☁️ Guest and cloud data safely merged and verified.");
      } catch (e) {
        showToast("Cloud backup was not changed: " + (e?.message || "Please try again."));
      }
    }

    async function syncCloudBackupNow() {
      if (!sb || !currentUser) return;
      try {
        const sessionResult = await sb.auth.getSession();
        if (sessionResult.error) throw sessionResult.error;
        if (sessionResult.data?.session?.user?.id !== currentUser.id) {
          throw new Error("Your login session is no longer active. Sign in again.");
        }
        const cloudResult = await sb.from("nexora_user_data")
          .select("data")
          .eq("user_id", currentUser.id)
          .maybeSingle();
        if (cloudResult.error) throw cloudResult.error;
        const remote = cloudResult.data?.data || null;
        const payload = buildCurrentAppCloudPayload(remote, state, true);
        await writeVerifiedCloudBackup(payload);
        showToast(isNexoraV2CloudBackup(remote)
          ? "☁️ Device backup verified. Newer cloud data was preserved separately."
          : "☁️ Cloud backup synced and verified!");
      } catch (e) {
        showToast("Cloud backup failed; existing cloud data was kept: " + (e?.message || "Please try again."));
      }
    }

    async function restoreCloudBackupPrompt() {
      if (!sb || !currentUser) return showToast("Sign in to view your cloud backup.");
      try {
        const sessionResult = await sb.auth.getSession();
        if (sessionResult.error) throw sessionResult.error;
        if (sessionResult.data?.session?.user?.id !== currentUser.id) throw new Error("Your login session is no longer active. Sign in again.");
        const result = await sb.from("nexora_user_data").select("data,updated_at").eq("user_id", currentUser.id).maybeSingle();
        if (result.error) throw result.error;
        if (!result.data?.data) {
          openModal('<h3>Cloud backup not found</h3><p class="card-sub">There is no saved cloud backup for this account yet. Create your first backup from the account panel.</p><button class="btn btn-primary" onclick="closeModal()">Got it</button>');
          return;
        }
        const cloud = result.data.data;
        const compatible = isCurrentAppBackup(cloud) ? cloud :
          (isNexoraV2CloudBackup(cloud) && isCurrentAppBackup(cloud.legacy_v1) ? cloud.legacy_v1 : null);
        const stamp = result.data.updated_at ? new Date(result.data.updated_at).toLocaleString() : "Date unavailable";
        const count = (obj, key) => Array.isArray(obj?.[key]) ? obj[key].length : (isBackupObject(obj?.[key]) ? Object.keys(obj[key]).length : 0);
        const details = compatible
          ? '<div class="card-sub" style="margin:12px 0;">Compatible backup detected. Your current device data will be preserved before restoring.</div><div class="grid-2"><div class="stat-tile"><div class="stat-lbl">Trackers</div><div class="stat-val">'+count(compatible,"trackers")+'</div></div><div class="stat-tile"><div class="stat-lbl">Study records</div><div class="stat-val">'+count(compatible,"study")+'</div></div><div class="stat-tile"><div class="stat-lbl">Discipline data</div><div class="stat-val">'+count(compatible,"discipline")+'</div></div><div class="stat-tile"><div class="stat-lbl">Hydration data</div><div class="stat-val">'+count(compatible,"hydration")+'</div></div></div>'
          : '<div class="card-sub" style="margin:12px 0;color:var(--danger,#e66);">This backup belongs to a newer data format and cannot safely be restored by this app version. The cloud copy will be kept untouched.</div>';
        openModal('<h3 style="margin-bottom:6px;">Restore from Cloud</h3><p class="card-sub">Backup updated: '+escapeHtml(stamp)+'</p>'+details+'<div style="display:flex;flex-direction:column;gap:8px;margin-top:16px;">'+(compatible?'<button class="btn btn-primary" onclick="restoreCloudBackupNow()">Preserve device data &amp; Restore</button><button class="btn" onclick="executeSafeCloudMerge(true)">Merge Cloud + Device instead</button>':'<button class="btn" onclick="closeModal()">Close safely</button>')+'<button class="btn btn-sm" onclick="closeModal()">Cancel</button></div>');
      } catch (e) {
        showToast("Could not inspect cloud backup: " + (e?.message || "Please try again."));
      }
    }

    function restoreCloudBackupNow() {
      if (!sb || !currentUser) return;
      closeModal();
      (async () => {
        try {
          const sessionResult = await sb.auth.getSession();
          if (sessionResult.error) throw sessionResult.error;
          if (sessionResult.data?.session?.user?.id !== currentUser.id) throw new Error("Your login session is no longer active. Sign in again.");
          const result = await sb.from("nexora_user_data").select("data,updated_at").eq("user_id", currentUser.id).maybeSingle();
          if (result.error) throw result.error;
          const cloud = result.data?.data;
          const compatible = isCurrentAppBackup(cloud) ? cloud :
            (isNexoraV2CloudBackup(cloud) && isCurrentAppBackup(cloud.legacy_v1) ? cloud.legacy_v1 : null);
          if (!compatible) throw new Error("A compatible backup is no longer available. Nothing was changed.");
          const snapshotKey = "nexora_pre_restore_snapshot_" + Date.now();
          localStorage.setItem(snapshotKey, JSON.stringify(state));
          localStorage.setItem("nexora_pre_restore_snapshot", JSON.stringify(state));
          state = JSON.parse(JSON.stringify(compatible));
          saveState();
          showToast("Cloud backup restored. Previous device data is preserved.");
          window.location.reload();
        } catch (e) {
          showToast("Restore stopped safely: " + (e?.message || "Please try again."));
        }
      })();
    }

    function exportLocalJson() {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nexora-backup-${todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("JSON backup downloaded");
    }

    function importLocalJson(ev) {
      const file = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          localStorage.setItem("nexora_pre_merge_snapshot", JSON.stringify(state));
          state = { ...state, ...imported };
          saveState();
          renderHomeTrackers();
          showToast("Backup imported safely!");
        } catch (e) {
          showToast("Invalid JSON backup file");
        }
      };
      reader.readAsText(file);
    }
