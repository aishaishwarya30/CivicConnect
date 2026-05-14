import {
  listComplaints,
  getStoredUser,
  getToken,
  clearAuth,
} from "../api/http.js";

var tbody = document.getElementById("user-complaints-body");
var avatar = document.getElementById("user-avatar");
var nameEl = document.getElementById("user-display-name");
var emailEl = document.getElementById("user-display-email");
var statOpen = document.getElementById("stat-open");
var statProgress = document.getElementById("stat-progress");
var statResolved = document.getElementById("stat-resolved");

function escapeHtml(s) {
  var d = document.createElement("div");
  d.textContent = s == null ? "" : String(s);
  return d.innerHTML;
}

function badgeClass(status) {
  var u = String(status || "").toUpperCase();
  if (u === "OPEN") return "badge badge--open";
  if (u === "IN_PROGRESS") return "badge badge--progress";
  return "badge badge--resolved";
}

function badgeLabel(status) {
  var u = String(status || "").toUpperCase();
  if (u === "OPEN") return "Open";
  if (u === "IN_PROGRESS") return "In progress";
  if (u === "RESOLVED") return "Resolved";
  if (u === "CLOSED") return "Closed";
  return status || "—";
}

function formatUpdated(iso) {
  if (!iso) return "—";
  try {
    var d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

function renderRow(c) {
  var tr = document.createElement("tr");
  tr.innerHTML =
    "<td>" +
    escapeHtml(c.id) +
    "</td>" +
    "<td>" +
    escapeHtml(c.title) +
    "</td>" +
    "<td>" +
    escapeHtml(c.category || "—") +
    "</td>" +
    '<td><span class="' +
    badgeClass(c.status) +
    '">' +
    escapeHtml(badgeLabel(c.status)) +
    "</span></td>" +
    "<td>" +
    escapeHtml(formatUpdated(c.updatedAt)) +
    "</td>";
  return tr;
}

function applyStats(list) {
  var open = 0;
  var prog = 0;
  var resolved = 0;
  list.forEach(function (c) {
    var u = String(c.status || "").toUpperCase();
    if (u === "OPEN") open++;
    else if (u === "IN_PROGRESS") prog++;
    else if (u === "RESOLVED" || u === "CLOSED") resolved++;
  });
  if (statOpen) statOpen.textContent = String(open);
  if (statProgress) statProgress.textContent = String(prog);
  if (statResolved) statResolved.textContent = String(resolved);
}

function wireLogout() {
  var nav = document.querySelector(".sidebar-nav");
  if (!nav) return;
  var link = nav.querySelector('a[href="login.html"]');
  if (link) {
    link.href = "#";
    link.id = "sidebar-logout";
    link.innerHTML = '<span class="icon">→</span> Log out';
    link.addEventListener("click", function (e) {
      e.preventDefault();
      clearAuth();
      window.location.href = "login.html";
    });
  }
}

if (!getToken()) {
  window.location.href = "login.html";
} else {
  var user = getStoredUser();
  if (user) {
    var initials =
      (user.firstName && user.firstName[0] ? user.firstName[0] : "?") +
      (user.lastName && user.lastName[0] ? user.lastName[0] : "");
    if (avatar) avatar.textContent = initials.toUpperCase();
    if (nameEl)
      nameEl.textContent =
        [user.firstName, user.lastName].filter(Boolean).join(" ") || "User";
    if (emailEl) emailEl.textContent = user.email || "";
  }
  wireLogout();

  (async function load() {
    if (!tbody) return;
    tbody.innerHTML =
      '<tr><td colspan="5">Loading…</td></tr>';
    try {
      var list = await listComplaints();
      if (!Array.isArray(list)) list = [];
      applyStats(list);
      tbody.innerHTML = "";
      if (list.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="5" class="empty-state">No complaints yet. <a href="raise-complaint.html">Raise one</a>.</td></tr>';
      } else {
        list.forEach(function (c) {
          tbody.appendChild(renderRow(c));
        });
      }
    } catch (err) {
      tbody.innerHTML =
        '<tr><td colspan="5">' +
        escapeHtml(err.message || "Failed to load complaints.") +
        "</td></tr>";
    }
  })();
}
