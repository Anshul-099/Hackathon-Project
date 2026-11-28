document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(location.search);
  const next = Auth.safeNext(params.get("next"));
  if (Auth.user()) { location.replace(next); return; }

  const link = $("toLogin");
  if (params.get("next")) link.href = "login.html?next=" + encodeURIComponent(params.get("next"));
  Auth.bindPasswordToggles();

  const form = $("registerForm"), err = $("formError"), btn = $("submitBtn");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    err.textContent = "";
    const name = $("rName").value.trim().replace(/\s+/g, " ");
    const email = $("rEmail").value.trim();
    const pw = $("rPassword").value, pw2 = $("rPassword2").value;

    if (name.length < 2) { err.textContent = "Please enter your full name."; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = "That email doesn't look right."; return; }
    if (pw.length < 6) { err.textContent = "Use a password with at least 6 characters."; return; }
    if (pw !== pw2) { err.textContent = "The two passwords don't match."; return; }

    btn.disabled = true;
    const res = await Auth.register({
      name: name, email: email, password: pw, studentId: $("rId").value.trim(),
      dept: $("rDept").value, year: $("rYear").value
    });
    btn.disabled = false;
    if (!res.ok) { err.textContent = res.error; return; }
    location.href = next;
  });
});
