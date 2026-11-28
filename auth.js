/* Demo accounts, kept in this browser's localStorage.
   There is no server, so this is NOT real security: passwords are salted and hashed
   so they aren't stored as plain text, but anyone with access to the browser can still
   read the data. Replace these functions with API calls when a backend exists. */

const ADMIN_EMAIL = "admin@campusconnect.edu";
const ADMIN_PASSWORD = "admin123";

const Auth = {
  key: "cc_user",

  /* ----- session ----- */
  user(){ return store.get(this.key, null); },
  login(user){ return store.set(this.key, user) && !!this.user(); },
  logout(){ store.remove(this.key); },
  isAdmin(){ const u = this.user(); return !!u && u.role === "admin"; },
  firstName(u){ u = u || this.user(); return u && u.name ? u.name.trim().split(/\s+/)[0] : "there"; },

  // Call at the top of every page that needs a signed-in user.
  require(){
    if (this.user()) return true;
    const page = location.pathname.split("/").pop() || "index.html";
    location.replace("login.html?next=" + encodeURIComponent(page));
    return false;
  },
  safeNext(n){ return /^[a-z-]+\.html$/.test(n || "") && n !== "login.html" && n !== "register.html" ? n : "dashboard.html"; },

  /* ----- accounts ----- */
  accounts(){ return store.get("cc_accounts", {}); },

  async hash(password, salt){
    const data = salt + ":" + password;
    try {
      if (window.crypto && crypto.subtle) {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (e) { /* fall through */ }
    let h = 5381;
    for (const ch of data) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
    return "x" + h.toString(16);
  },

  newSalt(){ return Math.random().toString(36).slice(2) + Date.now().toString(36); },

  // One ready-made admin account so the admin page can be tried.
  async ensureAdmin(){
    const all = this.accounts();
    if (all[ADMIN_EMAIL]) return;
    const salt = this.newSalt();
    all[ADMIN_EMAIL] = {
      name: "Campus Admin", email: ADMIN_EMAIL, studentId: "ADMIN-01", autoId: false,
      dept: "Administration", year: "Staff", role: "admin",
      salt: salt, hash: await this.hash(ADMIN_PASSWORD, salt)
    };
    store.set("cc_accounts", all);
  },

  publicUser(acc){
    return {name: acc.name, email: acc.email, studentId: acc.studentId, autoId: acc.autoId,
            dept: acc.dept, year: acc.year, role: acc.role};
  },

  async register(d){
    await this.ensureAdmin();
    const email = d.email.toLowerCase();
    const all = this.accounts();
    if (all[email]) return {ok: false, error: "There's already an account with that email. Try logging in."};
    const year = new Date().getFullYear();
    const acc = {
      name: d.name, email: email,
      studentId: d.studentId || "CC" + year + "-" + (1000 + Math.floor(Math.random() * 9000)),
      autoId: !d.studentId, dept: d.dept, year: d.year, role: "student",
      salt: this.newSalt()
    };
    acc.hash = await this.hash(d.password, acc.salt);
    all[email] = acc;
    if (!store.set("cc_accounts", all)) return {ok: false, error: "Your browser is blocking local storage, so the account can't be saved. Allow storage for this page and try again."};
    return this.login(this.publicUser(acc)) ? {ok: true} : {ok: false, error: "Couldn't start your session. Is browser storage blocked?"};
  },

  async signIn(email, password){
    await this.ensureAdmin();
    const acc = this.accounts()[email.toLowerCase()];
    const bad = {ok: false, error: "Email or password is wrong. New here? Create an account first."};
    if (!acc) return bad;
    if (await this.hash(password, acc.salt) !== acc.hash) return bad;
    return this.login(this.publicUser(acc)) ? {ok: true} : {ok: false, error: "Couldn't start your session. Is browser storage blocked?"};
  },

  // Used by "Edit details" on the profile page. The email stays as it is.
  update(fields){
    const u = this.user();
    if (!u) return null;
    const next = Object.assign({}, u, fields);
    store.set(this.key, next);
    const all = this.accounts(), k = u.email.toLowerCase();
    if (all[k]) { all[k] = Object.assign({}, all[k], fields); store.set("cc_accounts", all); }
    return next;
  },

  // Wires every "show/hide password" button on the page.
  bindPasswordToggles(){
    document.querySelectorAll("[data-toggle-pw]").forEach(btn => btn.addEventListener("click", () => {
      document.querySelectorAll(btn.dataset.togglePw).forEach(inp => {
        inp.type = inp.type === "password" ? "text" : "password";
      });
      btn.textContent = btn.textContent === "Show" ? "Hide" : "Show";
    }));
  }
};
