/* NEXORA authentication and account-session flows. */
function enterNexoraAsGuest() {
      document.getElementById("nexoraEntryGate")?.classList.remove("open");
      if (!currentUser) {
        const label = document.getElementById("drawerUserLabel");
        if (label) label.textContent = "Guest Explorer";
      }
      try { renderSettings(); } catch (e) { console.warn("Guest settings refresh:", e); }
    }

    function hideNexoraEntryGate() {
      document.getElementById("nexoraEntryGate")?.classList.remove("open");
    }

    function openAuthDialog(mode) {
      const signup = mode === "signup";
      const html = '<div class="nexora-auth-shell"><div class="nexora-auth-visual"><img src="./nexora-home-scene.jpg" alt="NEXORA sanctuary" onerror="this.onerror=null;this.src=\'./nexora-home-scene.png\';"><div class="nexora-auth-visual-shade"></div><div class="nexora-auth-brand"><span class="nexora-auth-mark">N</span><span>NEXORA</span></div><div class="nexora-auth-quote"><span>YOUR SPACE TO</span><h2>Grow with purpose.</h2><p>Build discipline. Find focus. Become your next self.</p></div></div><div class="nexora-auth-form"><div class="nexora-auth-mobile-brand"><span class="nexora-auth-mark">N</span> NEXORA</div><span class="nexora-auth-eyebrow">'+(signup?'START YOUR JOURNEY':'WELCOME BACK')+'</span><h2>'+(signup?'Create your account':'Sign in to NEXORA')+'</h2><p class="card-sub">'+(signup?'Verify your email first. You will create your password after verification.':'Pick up right where you left off.')+'</p><form id="nexoraAuthForm" onsubmit="event.preventDefault();'+(signup?'signUpWithEmail()':'signInWithEmail()')+'"><label for="authEmailInput">Email address</label><input type="email" id="authEmailInput" class="input" autocomplete="email" required placeholder="you@example.com">'+(signup?'':'<label for="authPasswordInput">Password</label><input type="password" id="authPasswordInput" class="input" minlength="6" autocomplete="current-password" required placeholder="Enter your password">')+'<button class="btn btn-primary nexora-auth-submit" type="submit">'+(signup?'Send verification code':'Sign in')+' <span>→</span></button></form><div class="nexora-auth-divider"><span>OR CONTINUE WITH</span></div><button class="btn nexora-auth-google" onclick="signInWithGoogle()"><span class="nexora-google-g">G</span> Continue with Google</button><div class="nexora-auth-links"><button class="text-btn" onclick="openAuthDialog(&quot;'+(signup?'signin':'signup')+'&quot;)">'+(signup?'Already have an account? Sign in':'Create an account')+'</button>'+(signup?'':'<button class="text-btn" onclick="sendPasswordReset()">Forgot password?</button>')+'</div><p class="nexora-auth-footnote">'+(signup?'We will send a 6-digit verification code to your email.':'Your guest progress stays on this device until you sign in.')+'</p></div></div>';
      document.getElementById("appModalContent").classList.add("nexora-auth-modal");
      openModal(html);
    }

    

    function showSignupVerification(email) {
      const safeEmail = escapeHtml(email || "");
      const html = '<div class="nexora-otp-shell"><div class="nexora-otp-art"><img src="./nexora-home-scene.jpg" alt="NEXORA" onerror="this.onerror=null;this.src=\'./nexora-home-scene.png\';"></div><div class="nexora-otp-content"><div class="nexora-auth-mark">N</div><span class="nexora-auth-eyebrow">EMAIL VERIFICATION</span><h2>Check your inbox</h2><p class="card-sub">Enter the 6-digit code sent to <strong>'+safeEmail+'</strong>.</p><form onsubmit="event.preventDefault();verifySignupOtp()"><input id="signupOtpInput" class="input nexora-otp-input" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required><button class="btn btn-primary nexora-auth-submit" type="submit">Verify email <span>→</span></button></form><button class="text-btn nexora-otp-resend" onclick="resendSignupVerification()">Resend code</button><button class="text-btn" onclick="openAuthDialog(&quot;signup&quot;)">Change email / go back</button></div></div>';
      document.getElementById("appModalContent").classList.add("nexora-auth-modal");
      openModal(html);
      setTimeout(() => document.getElementById("signupOtpInput")?.focus(), 100);
    }

    

    async function resendSignupVerification() {
      if (!sb) return;
      const email = String(window.nexoraPendingSignup?.email || "").trim();
      if (!email) { showToast("Please start signup again."); return; }
      const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
      if (error) { showToast(error.message); return; }
      showToast("A fresh verification code has been requested.");
    }

    

    async function verifySignupOtp() {
      if (!sb) return;
      const pending = window.nexoraPendingSignup;
      const token = String(document.getElementById("signupOtpInput")?.value || "").trim();
      if (!pending?.email || !token) { showToast("Enter the 6-digit code."); return; }
      if (!/^\d{6}$/.test(token)) { showToast("OTP must be exactly 6 digits."); return; }
      const { data, error } = await sb.auth.verifyOtp({ email: pending.email, token, type: "email" });
      if (error) { showToast(error.message); return; }
      if (!data?.session?.user) { showToast("Code verified but session was not created. Please sign in."); return; }
      currentUser = data.session.user;
      showCreatePasswordAfterOtp(pending.email);
    }

    function showCreatePasswordAfterOtp(email) {
      const safeEmail = escapeHtml(email || "");
      openModal('<div class="nexora-otp-content"><div class="nexora-auth-mark">N</div><span class="nexora-auth-eyebrow">EMAIL VERIFIED</span><h2>Create your password</h2><p class="card-sub">Your email is verified. Set a password for '+safeEmail+' to finish creating your account.</p><form id="signupPasswordForm" onsubmit="completeSignupPasswordSetup(event)"><label for="signupNewPassword">Password</label><input class="input" id="signupNewPassword" type="password" minlength="6" autocomplete="new-password" required placeholder="At least 6 characters"><label for="signupConfirmPassword">Confirm password</label><input class="input" id="signupConfirmPassword" type="password" minlength="6" autocomplete="new-password" required placeholder="Enter it again"><button class="btn btn-primary nexora-auth-submit" type="submit">Create account <span>→</span></button></form></div>');
      document.getElementById("appModalContent").classList.add("nexora-auth-modal");
      setTimeout(() => document.getElementById("signupNewPassword")?.focus(), 100);
    }

    async function completeSignupPasswordSetup(event) {
      event?.preventDefault();
      if (!sb || !currentUser) { showToast("Your verified session has expired. Please verify your email again."); return; }
      const password = document.getElementById("signupNewPassword")?.value || "";
      const confirmation = document.getElementById("signupConfirmPassword")?.value || "";
      if (password.length < 6) { showToast("Use at least 6 characters for the password."); return; }
      if (password !== confirmation) { showToast("The passwords do not match."); return; }
      const sessionResult = await sb.auth.getSession();
      if (sessionResult.error || sessionResult.data?.session?.user?.id !== currentUser.id) {
        showToast("Your verified session has expired. Please verify your email again.");
        return;
      }
      const { data, error } = await sb.auth.updateUser({ password });
      if (error) { showToast("Password setup failed: " + error.message); return; }
      if (data?.user) currentUser = data.user;
      window.nexoraPendingSignup = null;
      hideNexoraEntryGate();
      closeModal();
      document.getElementById("appModalContent").classList.remove("nexora-auth-modal");
      renderSettings();
      promptSafeGuestMerge();
      showToast("Email verified. Your NEXORA account is ready!");
    }

    

    async function signInWithGoogle() {
      if (!sb) { showToast("Supabase client unavailable"); return; }
      const callbackUrl = new URL(window.location.pathname, window.location.origin).toString();
      const { error } = await sb.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callbackUrl }
      });
      if (error) showToast(error.message);
    }

    async function signInWithEmail() {
      if (!sb) return;
      const email = document.getElementById("authEmailInput").value.trim();
      const password = document.getElementById("authPasswordInput").value;
      if (!email || !password) { showToast("Enter email and password"); return; }
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) { showToast(error.message); return; }
      const session = data?.session;
      if (!session?.user) {
        showToast("Login completed but session was not created. Please try again.");
        return;
      }
      currentUser = session.user;
      hideNexoraEntryGate();
      closeModal();
      renderSettings();
      if (typeof window.NEXORA_MOUNT_QUIZ === "function") {
        setTimeout(() => window.NEXORA_MOUNT_QUIZ(), 0);
      }
      promptSafeGuestMerge();
    }

    async function signUpWithEmail() {
      if (!sb) { showToast("Supabase client unavailable"); return; }
      const email = document.getElementById("authEmailInput")?.value.trim().toLowerCase() || "";
      if (!email) { showToast("Enter a valid email address."); return; }
      window.nexoraPendingSignup = { email };
      const { error } = await sb.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true }
      });
      if (error) {
        window.nexoraPendingSignup = null;
        showToast(error.message);
        return;
      }
      showSignupVerification(email);
      showToast("Verification code sent. Enter the 6-digit code from your email.");
    }

    

    async function sendPasswordReset() {
      if (!sb) return;
      const email = document.getElementById("authEmailInput").value.trim();
      if (!email) { showToast("Enter your email first"); return; }
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + window.location.pathname });
      showToast(error ? error.message : "Password reset link sent. Open it on this device to set a new password.");
    }

    function showPasswordRecoveryDialog() {
      openModal(
        '<h3 style="margin-bottom:8px;">Set a new password</h3>' +
        '<p class="card-sub" style="margin-bottom:14px;">Your email has been verified. Choose a new password for your NEXORA account.</p>' +
        '<form id="passwordRecoveryForm" onsubmit="completePasswordRecovery(event)">' +
          '<label class="card-sub" for="recoveryNewPassword">New password</label>' +
          '<input class="input" id="recoveryNewPassword" type="password" minlength="6" autocomplete="new-password" required style="margin:6px 0 12px;">' +
          '<label class="card-sub" for="recoveryConfirmPassword">Confirm new password</label>' +
          '<input class="input" id="recoveryConfirmPassword" type="password" minlength="6" autocomplete="new-password" required style="margin:6px 0 14px;">' +
          '<button class="btn btn-primary" type="submit">Update password</button>' +
        '</form>'
      );
      setTimeout(() => document.getElementById("recoveryNewPassword")?.focus(), 0);
    }

    async function completePasswordRecovery(event) {
      event?.preventDefault();
      if (!sb) return;
      const password = document.getElementById("recoveryNewPassword")?.value || "";
      const confirmation = document.getElementById("recoveryConfirmPassword")?.value || "";
      if (password.length < 6) { showToast("Use at least 6 characters for the password."); return; }
      if (password !== confirmation) { showToast("The passwords do not match."); return; }
      const { data, error } = await sb.auth.updateUser({ password });
      if (error) { showToast(error.message); return; }
      if (data?.user) currentUser = data.user;
      closeModal();
      renderSettings();
      showToast("Password updated successfully. You are signed in.");
    }

    async function signOutAccount() {
      if (!sb) return;
      await sb.auth.signOut();
      currentUser = null;
      renderSettings();
      showToast("Signed out — local data preserved");
    }
