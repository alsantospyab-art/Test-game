/* Shared login system. Every page loads this after js/config.js and the Supabase library.
   It sets up the Supabase client (db), the session rules, and the login, register, forgot-password and logout helpers.
   Everything lives inside one function so it can never clash with a page's own variables. */
(() => {
  const IDLE_MIN = 30, IDLE_WARN = 60;           // log out after 30 minutes without any input, warn 60 seconds before
  const PUBLIC = ["", "index.html", "register.html", "forgot.html", "reset.html", "terms.html"];
  const isPublic = PUBLIC.indexOf(location.pathname.split("/").pop()) >= 0;
  const RK = "rpgRemember", FK = "rpgFails", NK = "rpgNotice";
  const byId = id => document.getElementById(id);

  // "Keep me logged in": on = saved in this browser, off = the session ends when the browser closes
  const pref = () => (localStorage.getItem(RK) === "0" ? sessionStorage : localStorage), other = () => (localStorage.getItem(RK) === "0" ? localStorage : sessionStorage);
  const storage = {
    getItem: k => { const v = pref().getItem(k); return v !== null ? v : other().getItem(k); },
    setItem: (k, v) => { pref().setItem(k, v); other().removeItem(k); },
    removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
  };
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

  function showMsg(el, text, type) { el.textContent = text; el.className = "msg " + (type || ""); }
  const setNotice = t => sessionStorage.setItem(NK, t);
  const takeNotice = () => { const t = sessionStorage.getItem(NK); sessionStorage.removeItem(NK); return t; };
  const here = f => new URL(f, location.href).href;

  /* ---- password helpers ---- */
  function pwProblem(pw) {
    if (pw.length < 8) return "Use at least 8 characters.";
    if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return "Use both letters and numbers.";
    return "";
  }
  function pwScore(pw) { let s = 0; if (pw.length >= 8) s++; if (pw.length >= 12) s++; if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++; if (/[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++; return Math.min(4, s); }
  function wirePassword(input, meter, hint) {
    input.addEventListener("input", () => {
      const sc = pwScore(input.value), bar = meter.firstElementChild;
      bar.style.width = input.value ? 25 * Math.max(1, sc) + "%" : "0"; bar.style.background = ["#ff7a7a", "#ff7a7a", "#ffb84a", "#7be0a4", "#7be0a4"][sc];
      if (hint) hint.textContent = input.value ? ["Very weak", "Weak", "Okay", "Good", "Strong"][sc] : "";
    });
  }
  function wireToggles() {
    document.querySelectorAll("[data-toggle]").forEach(b => { b.onclick = () => { const i = byId(b.dataset.toggle); i.type = i.type === "password" ? "text" : "password"; b.textContent = i.type === "password" ? "Show" : "Hide"; }; });
  }

  /* ---- failed-login lockout (a convenience on top of Supabase's own server limits) ---- */
  const fails = () => { try { return JSON.parse(localStorage.getItem(FK)) || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } };
  const lockLeft = () => Math.max(0, Math.ceil((fails().until - Date.now()) / 1000));
  function addFail() { const f = fails(); f.n++; if (f.n >= 5) f.until = Date.now() + Math.min(300, 30 * Math.pow(2, f.n - 5)) * 1000; localStorage.setItem(FK, JSON.stringify(f)); }
  const clearFails = () => localStorage.removeItem(FK);
  function lockUI(btn, msg) {
    const tick = () => { const s = lockLeft(); if (s <= 0) { btn.disabled = false; showMsg(msg, ""); return; } btn.disabled = true; showMsg(msg, "Too many attempts. Try again in " + s + " seconds.", "err"); setTimeout(tick, 1000); };
    tick();
  }
  const cooldownLeft = k => Math.max(0, Math.ceil((Number(localStorage.getItem(k) || 0) - Date.now()) / 1000));
  const setCooldown = (k, sec) => localStorage.setItem(k, String(Date.now() + sec * 1000));

  /* ---- activity log and logout ---- */
  async function logEvent(ev) { try { await db.rpc("log_event", { p_event: ev, p_agent: navigator.userAgent.slice(0, 200) }); } catch (e) { /* the log is best effort */ } }
  let loggingOut = false;
  async function logout(reason, scope) {
    if (loggingOut) return; loggingOut = true;
    await logEvent(reason === "idle" ? "idle_logout" : "logout");
    await db.auth.signOut({ scope: scope || "local" });
    if (reason === "idle") setNotice("You were logged out after " + IDLE_MIN + " minutes without activity.");
    else if (reason === "all") setNotice("You were logged out on all devices.");
    else if (reason === "others") { loggingOut = false; return; }
    location.href = "index.html";
  }
  db.auth.onAuthStateChange(event => {          // logged out in another tab, or the session could not be renewed
    if (event === "SIGNED_OUT" && !isPublic && !loggingOut) { setNotice("Your session ended. Please log in again."); location.href = "index.html"; }
  });

  /* ---- idle timeout ---- */
  function startIdleWatch() {
    let last = Date.now(), bar = null;
    const bump = () => { last = Date.now(); if (bar) bar.style.display = "none"; };
    ["pointerdown", "keydown", "mousemove", "touchstart", "wheel"].forEach(ev => addEventListener(ev, bump, { passive: true }));
    setInterval(() => {
      const left = IDLE_MIN * 60 - (Date.now() - last) / 1000;
      if (left <= 0) { logout("idle"); return; }
      if (left <= IDLE_WARN) {
        if (!bar) { bar = document.createElement("div"); bar.style.cssText = "position:fixed;top:0;left:50%;transform:translateX(-50%);z-index:99999;background:#b8903a;color:#1a1205;font:600 14px sans-serif;padding:10px 18px;border-radius:0 0 10px 10px;box-shadow:0 4px 16px #000a"; document.body.appendChild(bar); }
        bar.style.display = "block"; bar.textContent = "Still there? You will be logged out in " + Math.ceil(left) + " seconds. Move the mouse or press a key to stay.";
      }
    }, 1000);
  }
  let guardStarted = false;
  async function requireSession() {
    const { data } = await db.auth.getSession();
    if (!data.session) { setNotice("Please log in to continue."); location.href = "index.html"; return null; }
    if (!guardStarted) { guardStarted = true; startIdleWatch(); }
    return data.session;
  }

  /* ---- register ---- */
  async function handleRegister(e) {
    e.preventDefault();
    const f = e.target, msg = byId("msg"), btn = f.querySelector("button[type=submit]"), v = n => f.elements[n].value.trim();
    const username = v("username"), email = v("email").toLowerCase(), mobile = v("mobile"), password = f.elements.password.value;
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return showMsg(msg, "Username must be 3-20 letters, numbers, or underscores.", "err");
    if (!v("first_name") || !v("last_name")) return showMsg(msg, "Enter your first and last name.", "err");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showMsg(msg, "Enter a valid email address.", "err");
    if (email !== f.elements.email2.value.trim().toLowerCase()) return showMsg(msg, "The two email addresses do not match.", "err");
    if (!/^[+0-9][0-9 ()-]{6,18}$/.test(mobile)) return showMsg(msg, "Enter a valid mobile number, like 09171234567.", "err");
    const bad = pwProblem(password); if (bad) return showMsg(msg, bad, "err");
    if (password !== f.elements.confirm.value) return showMsg(msg, "Passwords do not match.", "err");
    if (!f.elements.terms.checked) return showMsg(msg, "You must accept the Terms and Conditions.", "err");
    btn.disabled = true; showMsg(msg, "Checking...");
    const free = await db.rpc("username_available", { p_username: username });
    if (!free.error && free.data === false) { btn.disabled = false; return showMsg(msg, "That username is already taken.", "err"); }
    showMsg(msg, "Creating account...");
    localStorage.setItem(RK, "1");
    const { data, error } = await db.auth.signUp({ email, password, options: { emailRedirectTo: here("index.html"), data: { username, first_name: v("first_name"), last_name: v("last_name"), mobile, accepted_terms: true } } });
    btn.disabled = false;
    if (error) return showMsg(msg, /duplicate|unique|database error|already/i.test(error.message) ? "That username or email is already taken." : error.message, "err");
    if (data.session) { await logEvent("login"); location.href = "landing.html"; }
    else showMsg(msg, "Account created. We sent a confirmation link to " + email + ". Open it, then log in. Check your spam folder too.", "ok");
  }

  /* ---- login (username or email) ---- */
  async function resendConfirm(email, msg) {
    const { error } = await db.auth.resend({ type: "signup", email, options: { emailRedirectTo: here("index.html") } });
    showMsg(msg, error ? "Could not resend: " + error.message : "Confirmation email sent again. Check your inbox and spam folder.", error ? "err" : "ok");
  }
  async function handleLogin(e) {
    e.preventDefault();
    const f = e.target, msg = byId("msg"), btn = f.querySelector("button[type=submit]"), resend = byId("resend");
    if (resend) resend.hidden = true;
    if (lockLeft() > 0) return lockUI(btn, msg);
    const id = f.elements.identity.value.trim(), password = f.elements.password.value;
    if (!id || !password) return showMsg(msg, "Enter your username or email and password.", "err");
    localStorage.setItem(RK, f.elements.remember && f.elements.remember.checked ? "1" : "0");
    btn.disabled = true; showMsg(msg, "Logging in...");
    let email = id;
    if (id.indexOf("@") < 0) { const r = await db.rpc("get_email_by_username", { p_username: id }); email = r.data || null; }
    const fail = text => { addFail(); btn.disabled = false; if (lockLeft() > 0) lockUI(btn, msg); else showMsg(msg, text, "err"); };
    if (!email) return fail("Wrong username/email or password.");
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) {
      if (/not confirmed/i.test(error.message)) {
        btn.disabled = false; showMsg(msg, "Please confirm your email first. Open the link we sent you (check spam).", "err");
        if (resend) { resend.hidden = false; resend.onclick = () => resendConfirm(email, msg); }
        return;
      }
      return fail("Wrong username/email or password.");
    }
    clearFails(); await logEvent("login"); location.href = "landing.html";
  }

  /* ---- forgot password ---- */
  async function handleForgot(e) {
    e.preventDefault();
    const f = e.target, msg = byId("msg"), btn = f.querySelector("button[type=submit]"), id = f.elements.identity.value.trim();
    const wait = cooldownLeft("rpgForgot"); if (wait > 0) return showMsg(msg, "Please wait " + wait + " seconds before asking again.", "err");
    if (!id) return showMsg(msg, "Enter your username or email.", "err");
    btn.disabled = true; showMsg(msg, "Sending...");
    let email = id;
    if (id.indexOf("@") < 0) { const r = await db.rpc("get_email_by_username", { p_username: id }); email = r.data || null; }
    sessionStorage.setItem("rpgResetId", id);
    if (email) await db.auth.resetPasswordForEmail(email, { redirectTo: here("reset.html") });
    setCooldown("rpgForgot", 60); btn.disabled = false;
    showMsg(msg, "If an account matches, a reset link is on its way. Check your inbox and spam folder. The link works for a short time only.", "ok");
  }

  async function usernameFree(u) { const r = await db.rpc("username_available", { p_username: u }); return r.error ? null : r.data; }

  window.db = db; window.showMsg = showMsg; window.requireSession = requireSession; window.logout = logout;
  window.handleRegister = handleRegister; window.handleLogin = handleLogin;
  window.Auth = { db, showMsg, pwProblem, pwScore, wirePassword, wireToggles, lockLeft, lockUI, setNotice, takeNotice, logEvent, logout, handleForgot, usernameFree, startIdleWatch, here, IDLE_MIN };
})();
