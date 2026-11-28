function showToast(message){
  const t = $("toast");
  if (!t) return;
  t.textContent = message;
  t.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => t.classList.remove("show"), 2800);
}

document.addEventListener("DOMContentLoaded", () => {
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".side-link,.nav-links a").forEach(a => {
    if (a.getAttribute("href") === path) a.classList.add("active");
  });

  document.querySelectorAll("[data-toast]").forEach(b => b.addEventListener("click", e => {
    e.preventDefault();
    showToast(b.dataset.toast);
  }));

  const year = $("year");
  if (year) year.textContent = new Date().getFullYear();

  // Show who is signed in
  const user = Auth.user();
  const chip = $("navUser");
  if (chip) {
    if (user) {
      chip.textContent = "👤 ";
      const n = document.createElement("span");
      n.className = "chip-name";
      n.textContent = Auth.firstName(user);
      chip.appendChild(n);
      chip.href = "profile.html";
    }
    else { chip.textContent = "Log in"; chip.href = "login.html"; }
  }
  document.querySelectorAll("[data-guest]").forEach(el => { if (user) el.style.display = "none"; });
  document.querySelectorAll("[data-authed]").forEach(el => { if (!user) el.style.display = "none"; });
  document.querySelectorAll("[data-admin]").forEach(el => { if (!Auth.isAdmin()) el.style.display = "none"; });

  const logout = $("logoutBtn");
  if (logout) logout.addEventListener("click", () => { Auth.logout(); location.href = "login.html"; });

  // Mobile sidebar
  const menu = $("menuBtn"), side = $("sidebar");
  if (menu && side) {
    menu.addEventListener("click", () => side.classList.toggle("open"));
    side.addEventListener("click", e => { if (e.target.closest("a")) side.classList.remove("open"); });
  }
});
