const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function showMsg(el, text, type) {
  el.textContent = text;
  el.className = "msg " + (type || "");
}

async function requireSession() {
  const { data } = await db.auth.getSession();
  if (!data.session) { location.href = "index.html"; return null; }
  return data.session;
}

async function logout() {
  await db.auth.signOut();
  location.href = "index.html";
}

// ---- Register ----
async function handleRegister(e) {
  e.preventDefault();
  const f = e.target, msg = document.getElementById("msg"), btn = f.querySelector("button");
  const v = n => f.elements[n].value.trim();
  const username = v("username"), email = v("email").toLowerCase(), mobile = v("mobile"), password = f.elements.password.value;

  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return showMsg(msg, "Username must be 3-20 letters, numbers, or underscores.", "err");
  if (!/^[+0-9][0-9 ()-]{6,18}$/.test(mobile)) return showMsg(msg, "Enter a valid mobile number, like 09171234567.", "err");
  if (password.length < 8) return showMsg(msg, "Password must be at least 8 characters.", "err");
  if (password !== f.elements.confirm.value) return showMsg(msg, "Passwords do not match.", "err");
  if (!f.elements.terms.checked) return showMsg(msg, "You must accept the Terms and Conditions.", "err");

  btn.disabled = true; showMsg(msg, "Creating account...");
  const { data, error } = await db.auth.signUp({
    email, password,
    options: { emailRedirectTo: new URL("index.html", location.href).href, data: { username, first_name: v("first_name"), last_name: v("last_name"), mobile, accepted_terms: true } }
  });
  btn.disabled = false;
  if (error) {
    const m = /duplicate|unique|database error/i.test(error.message) ? "That username or email is already taken." : error.message;
    return showMsg(msg, m, "err");
  }
  if (data.session) { location.href = "landing.html"; }
  else showMsg(msg, "Account created. Check your email to confirm, then log in.", "ok");
}

// ---- Login (username OR email) ----
async function handleLogin(e) {
  e.preventDefault();
  const f = e.target, msg = document.getElementById("msg"), btn = f.querySelector("button");
  let id = f.elements.identity.value.trim();
  const password = f.elements.password.value;
  if (!id || !password) return showMsg(msg, "Enter your username or email and password.", "err");

  btn.disabled = true; showMsg(msg, "Logging in...");
  if (!id.includes("@")) {
    const { data, error } = await db.rpc("get_email_by_username", { p_username: id });
    if (error || !data) { btn.disabled = false; return showMsg(msg, "Wrong username or password.", "err"); }
    id = data;
  }
  const { error } = await db.auth.signInWithPassword({ email: id, password });
  btn.disabled = false;
  if (error) return showMsg(msg, "Wrong username/email or password.", "err");
  location.href = "landing.html";
}
