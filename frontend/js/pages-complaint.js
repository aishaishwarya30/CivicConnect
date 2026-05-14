import { getToken, createComplaint } from "../api/http.js";

var form = document.getElementById("complaint-form");
var feedback = document.getElementById("complaint-feedback");

if (!getToken()) {
  if (feedback) {
    feedback.hidden = false;
    feedback.textContent =
      "You must sign in to submit a complaint. Redirecting to login…";
    feedback.style.color = "var(--warning, #fbbf24)";
  }
  setTimeout(function () {
    window.location.href = "login.html";
  }, 1600);
} else if (form && feedback) {
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var title = document.getElementById("title").value.trim();
    var description = document.getElementById("description").value.trim();
    var category = document.getElementById("category").value.trim();
    var priority = document.getElementById("priority").value.trim();

    if (!title || !description) {
      feedback.hidden = false;
      feedback.textContent = "Please add a title and description.";
      feedback.style.color = "var(--danger, #f87171)";
      return;
    }

    var payload = {
      title: title,
      description: description,
      category: category || null,
      priority: priority || null,
    };

    var latStr = document.getElementById("latitude").value.trim();
    var lngStr = document.getElementById("longitude").value.trim();
    if (latStr) {
      var lat = parseFloat(latStr);
      if (!Number.isNaN(lat)) payload.latitude = lat;
    }
    if (lngStr) {
      var lng = parseFloat(lngStr);
      if (!Number.isNaN(lng)) payload.longitude = lng;
    }

    var submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      await createComplaint(payload);
      feedback.hidden = false;
      feedback.textContent =
        "Complaint submitted successfully. You can track it on your dashboard.";
      feedback.style.color = "var(--success, #34d399)";
      form.reset();
      document.getElementById("priority").value = "medium";
    } catch (err) {
      feedback.hidden = false;
      feedback.textContent = err.message || "Could not submit complaint.";
      feedback.style.color = "var(--danger, #f87171)";
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}
