document.addEventListener("DOMContentLoaded", () => {
  const body = $("adminIssues");
  if (!body) return;

  if (!Auth.isAdmin()) {
    document.querySelector("main").innerHTML =
      `<div class="card"><h2>Admins only</h2><p>You're signed in as a student. To see this page, log out and sign in again with the admin option.</p><a class="btn btn-light" style="margin-top:14px" href="dashboard.html">Back to dashboard</a></div>`;
    return;
  }

  function render(){
    const issues = allIssues();
    const count = list => issues.filter(i => list.indexOf(i.status) !== -1).length;
    $("aTotal").textContent = issues.length;
    $("aPending").textContent = count(["Reported", "Under Review"]);
    $("aProgress").textContent = count(["Assigned"]);
    $("aResolved").textContent = count(["Resolved"]);

    // categories
    const byCat = {};
    issues.forEach(i => { byCat[i.category] = (byCat[i.category] || 0) + 1; });
    const colors = ["#2563eb", "#4f46e5", "#0ea5e9", "#14b8a6"];
    $("aCategories").innerHTML = Object.keys(byCat).sort((a, b) => byCat[b] - byCat[a]).slice(0, 4).map((c, n) => {
      const pct = Math.round(byCat[c] / issues.length * 100);
      return `<p class="bar-label">${c} <b>${pct}%</b></p><div class="bar"><div style="width:${pct}%;background:${colors[n]}"></div></div>`;
    }).join("");

    // statuses
    $("aChart").innerHTML = campusData.statuses.map(s => {
      const n = issues.filter(i => i.status === s).length;
      return `<div class="col"><span>${n}</span><div class="col-bar" style="height:${Math.max(4, n / issues.length * 100)}%"></div><small>${s}</small></div>`;
    }).join("");

    $("aSpaces").textContent = campusData.spaces.length + " spaces · " + campusData.spaces.filter(s => s.available).length + " free right now";

    body.innerHTML = issues.map(i => `<tr>
      <td>${i.id}</td><td>${esc(i.title)}</td><td>${i.category}</td>
      <td><span class="badge ${severityClass(i.severity)}">${i.severity}</span></td>
      <td><select class="select" data-id="${i.id}" aria-label="Status for ${i.id}">${campusData.statuses.map(s => `<option${s === i.status ? " selected" : ""}>${s}</option>`).join("")}</select></td>
      <td><button class="btn btn-light" data-assign="${i.id}"${i.status === "Resolved" || i.status === "Assigned" ? " disabled" : ""}>Assign</button></td></tr>`).join("");
  }

  function setStatus(id, status){
    const map = store.get("cc_status", {});
    map[id] = status;
    store.set("cc_status", map);
    showToast(id + " is now " + status);
    render();
  }

  body.addEventListener("change", e => { if (e.target.dataset.id) setStatus(e.target.dataset.id, e.target.value); });
  body.addEventListener("click", e => { const b = e.target.closest("[data-assign]"); if (b) setStatus(b.dataset.assign, "Assigned"); });
  render();
});
