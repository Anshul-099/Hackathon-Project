document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(location.search);
  const next = Auth.safeNext(params.get("next"));
  if (Auth.user()) { location.replace(next); return; }

  const link = $("toRegister");
  if (params.get("next")) link.href = "register.html?next=" + encodeURIComponent(params.get("next"));
  Auth.bindPasswordToggles();

  const form = $("loginForm"), err = $("formError"), btn = $("submitBtn");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    err.textContent = "";
    const email = $("lEmail").value.trim();
    const password = $("lPassword").value;
    if (!email || !password) { err.textContent = "Enter your email and password."; return; }
    btn.disabled = true;
    const res = await Auth.signIn(email, password);
    btn.disabled = false;
    if (!res.ok) { err.textContent = res.error; return; }
    location.href = next;
  });
});
