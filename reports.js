document.addEventListener("DOMContentLoaded", () => {
  const user = Auth.user();

  /* ----- report form ----- */
  const form = $("reportForm");
  if (form) {
    $("rCategory").innerHTML = `<option value="">Pick a category</option>` + campusData.categories.map(c => `<option>${c}</option>`).join("");
    $("rSeverity").innerHTML = `<option value="">How serious is it?</option>` + campusData.severities.map(s => `<option>${s}</option>`).join("");
    $("catList").innerHTML = campusData.categories.map(c => `<div class="facility">${c}</div>`).join("");

    form.addEventListener("submit", e => {
      e.preventDefault();
      const issue = {
        id: nextIssueId(),
        title: $("rTitle").value.trim(),
        category: $("rCategory").value,
        severity: $("rSeverity").value,
        status: "Reported",
        location: $("rLocation").value.trim(),
        desc: $("rDesc").value.trim(),
        date: Date.now(),
        owner: user.email
      };
      const saved = store.get("cc_issues", []);
      saved.unshift(issue);
      if (!store.set("cc_issues", saved)) { showToast("Couldn't save the report. Is browser storage blocked?"); return; }
      logActivity("🚨", "Reported " + issue.id + ": " + issue.title);
      $("generatedId").textContent = issue.id;
      $("successBox").style.display = "block";
      form.reset();
      showToast("Report " + issue.id + " submitted");
    });
  }

  /* ----- my reports ----- */
  const table = $("reportsTable");
  if (table) {
    let filter = "all";
    const groups = {open: ["Reported", "Under Review"], progress: ["Assigned"], done: ["Resolved"]};

    function render(){
      const mine = allIssues().filter(i => i.owner === user.email)
        .filter(i => filter === "all" || groups[filter].indexOf(i.status) !== -1)
        .sort((a, b) => b.date - a.date);
      table.innerHTML = mine.map(i => `<tr>
        <td><strong>${i.id}</strong></td><td>${esc(i.title)}</td><td>${i.category}</td><td>${esc(i.location)}</td>
        <td><span class="badge ${statusClass(i.status)}">${i.status}</span></td><td>${fmtDate(i.date)}</td></tr>`).join("");
      $("noReports").style.display = mine.length ? "none" : "block";
    }

    document.querySelectorAll("[data-filter]").forEach(b => b.addEventListener("click", () => {
      filter = b.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach(x => { x.className = "btn " + (x === b ? "btn-light" : "btn-outline"); });
      render();
    }));
    render();
  }
});
