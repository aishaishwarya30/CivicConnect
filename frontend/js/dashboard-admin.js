import {
  listComplaints,
  getStoredUser,
  getToken,
  updateComplaintStatus,
  deleteComplaint,
  clearAuth,
} from "../api/http.js";

var tbody = document.getElementById("admin-queue-body");
var search = document.getElementById("admin-search");
var filter = document.getElementById("admin-filter-status");
var statTotal = document.getElementById("stat-admin-total");
var statOpen = document.getElementById("stat-admin-open");
var statProgress = document.getElementById("stat-admin-progress");
var statResolved = document.getElementById("stat-admin-resolved");

var cachedRows = [];

function escapeHtml(s) {
  var d = document.createElement("div");
  d.textContent = s == null ? "" : String(s);
  return d.innerHTML;
}

function statusBadge(status) {
  var u = String(status || "").toUpperCase();
  if (u === "OPEN") return '<span class="badge badge--open">Open</span>';
  if (u === "IN_PROGRESS")
    return '<span class="badge badge--progress">In progress</span>';
  if (u === "RESOLVED")
    return '<span class="badge badge--resolved">Resolved</span>';
  if (u === "CLOSED")
    return '<span class="badge badge--resolved">Closed</span>';
  return '<span class="badge">' + escapeHtml(status) + "</span>";
}

function priorityBadge(p) {
  var low = String(p || "").toLowerCase();
  if (low === "high") return '<span class="badge badge--high">High</span>';
  return '<span class="badge">' + escapeHtml(p || "—") + "</span>";
}

function filterApiStatus(rowStatus, filterKey) {
  if (!filterKey) return true;
  var map = {
    open: "OPEN",
    progress: "IN_PROGRESS",
    resolved: "RESOLVED",
    closed: "CLOSED",
  };
  var want = map[filterKey];
  return String(rowStatus || "").toUpperCase() === want;
}

function matchesSearch(row, q) {
  if (!q) return true;
  var id = String(row.id != null ? row.id : "");
  var title = String(row.title || "").toLowerCase();
  return id.indexOf(q) !== -1 || title.indexOf(q) !== -1;
}

function statusSelectHtml(id, current) {
  var cur = String(current || "OPEN").toUpperCase();
  var opts = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
  var parts =
    '<select class="toolbar admin-status-select" data-complaint-id="' +
    escapeHtml(id) +
    '" aria-label="Set status">';
  opts.forEach(function (v) {
    parts +=
      '<option value="' +
      v +
      '"' +
      (v === cur ? " selected" : "") +
      ">" +
      v.replace(/_/g, " ") +
      "</option>";
  });
  parts += "</select>";
  return parts;
}

function render(list) {
  if (!tbody) return;
  tbody.innerHTML = "";
  list.forEach(function (r) {
    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" +
      escapeHtml(r.id) +
      "</td>" +
      "<td>" +
      escapeHtml(r.title) +
      "</td>" +
      "<td>" +
      escapeHtml(r.category || "—") +
      "</td>" +
      "<td>" +
      priorityBadge(r.priority) +
      "</td>" +
      "<td>" +
      statusBadge(r.status) +
      "</td>" +
      "<td>" +
      escapeHtml(r.reporterEmail || "—") +
      "</td>" +
      "<td>" +
      '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center">' +
      statusSelectHtml(r.id, r.status) +
      '<button type="button" class="btn btn--ghost admin-delete-btn" style="padding:0.35rem 0.55rem;font-size:0.8rem" data-complaint-id="' +
      escapeHtml(r.id) +
      '">Delete</button>' +
      "</div></td>";
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll(".admin-status-select").forEach(function (sel) {
    sel.addEventListener("change", async function () {
      var cid = sel.getAttribute("data-complaint-id");
      try {
        await updateComplaintStatus(cid, sel.value);
        await reload();
      } catch (e) {
        alert(e.message || "Update failed");
        await reload();
      }
    });
  });

  tbody.querySelectorAll(".admin-delete-btn").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      var cid = btn.getAttribute("data-complaint-id");
      if (!confirm("Delete complaint #" + cid + "?")) return;
      try {
        await deleteComplaint(cid);
        await reload();
      } catch (e) {
        alert(e.message || "Delete failed");
      }
    });
  });
}

function applyStats(all) {
  var total = all.length;
  var open = 0;
  var prog = 0;
  var resolved = 0;
  all.forEach(function (c) {
    var u = String(c.status || "").toUpperCase();
    if (u === "OPEN") open++;
    else if (u === "IN_PROGRESS") prog++;
    else if (u === "RESOLVED" || u === "CLOSED") resolved++;
  });
  if (statTotal) statTotal.textContent = String(total);
  if (statOpen) statOpen.textContent = String(open);
  if (statProgress) statProgress.textContent = String(prog);
  if (statResolved) statResolved.textContent = String(resolved);
}

function visibleRows() {
  var q = (search && search.value ? search.value : "").toLowerCase().trim();
  var fk = filter && filter.value ? filter.value : "";
  return cachedRows.filter(function (r) {
    return matchesSearch(r, q) && filterApiStatus(r.status, fk);
  });
}

function refresh() {
  render(visibleRows());
}

async function reload() {
  cachedRows = await listComplaints();
  if (!Array.isArray(cachedRows)) cachedRows = [];
  applyStats(cachedRows);
  refresh();
}

function wireToolbar() {
  if (search) search.addEventListener("input", refresh);
  if (filter) filter.addEventListener("change", refresh);
}

function wireSidebarUser() {
  var user = getStoredUser();
  var strong = document.querySelector(".dashboard-sidebar__meta strong");
  var span = document.querySelector(".dashboard-sidebar__meta span");
  if (user && strong) {
    strong.textContent =
      [user.firstName, user.lastName].filter(Boolean).join(" ") || "Admin";
  }
  if (user && user.email && span) span.textContent = user.email;
  var ul = document.querySelector(".sidebar-nav");
  if (ul) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = "#";
    a.innerHTML = '<span class="icon">→</span> Log out';
    a.addEventListener("click", function (e) {
      e.preventDefault();
      clearAuth();
      window.location.href = "login.html";
    });
    li.appendChild(a);
    ul.appendChild(li);
  }
}

if (!getToken()) {
  window.location.href = "login.html";
} else {
  var me = getStoredUser();
  if (!me) {
    clearAuth();
    window.location.href = "login.html";
  } else if (me.role !== "ADMIN") {
    window.location.href = "dashboard-user.html";
  } else {
    wireSidebarUser();
    wireToolbar();

    (async function init() {
      if (!tbody) return;
      tbody.innerHTML =
        '<tr><td colspan="7">Loading…</td></tr>';
      try {
        await reload();
      } catch (e) {
        tbody.innerHTML =
          '<tr><td colspan="7">' +
          escapeHtml(e.message || "Failed to load.") +
          "</td></tr>";
      }
    })();
  }
}
