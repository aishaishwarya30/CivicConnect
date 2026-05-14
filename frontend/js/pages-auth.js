import { login, register, setAuth } from "../api/http.js";

function showBanner(form, message, isError) {
  var existing = form.querySelector(".form-banner");
  if (existing) existing.remove();
  var div = document.createElement("div");
  div.className = "form-banner";
  div.setAttribute("role", "alert");
  div.style.marginBottom = "1rem";
  div.style.padding = "0.75rem 1rem";
  div.style.borderRadius = "10px";
  div.style.fontSize = "0.9rem";
  div.style.border = "1px solid";
  if (isError) {
    div.style.background = "color-mix(in srgb, var(--danger, #f87171) 18%, transparent)";
    div.style.borderColor = "color-mix(in srgb, var(--danger, #f87171) 45%, transparent)";
    div.style.color = "var(--danger, #fecaca)";
  } else {
    div.style.background = "color-mix(in srgb, var(--success, #34d399) 18%, transparent)";
    div.style.borderColor = "color-mix(in srgb, var(--success, #34d399) 45%, transparent)";
    div.style.color = "var(--success, #d1fae5)";
  }
  div.textContent = message;
  form.insertBefore(div, form.firstChild);
}

function setLoading(form, loading) {
  var btn = form.querySelector('button[type="submit"]');
  if (btn) {
    btn.disabled = loading;
    btn.style.opacity = loading ? "0.7" : "";
  }
}

var loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    var emailEl = document.getElementById("email");
    var pwdEl = document.getElementById("password");
    if (!emailEl.value.trim() || !pwdEl.value) {
      showBanner(loginForm, "Please enter email and password.", true);
      return;
    }
    setLoading(loginForm, true);
    try {
      var data = await login({
        email: emailEl.value.trim(),
        password: pwdEl.value,
      });
      setAuth(data.token, {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
      });
      showBanner(loginForm, "Signed in. Redirecting…", false);
      setTimeout(function () {
        window.location.href = "dashboard-user.html";
      }, 500);
    } catch (err) {
      showBanner(loginForm, err.message || "Login failed.", true);
    } finally {
      setLoading(loginForm, false);
    }
  });
}

var signupForm = document.getElementById("signup-form");
if (signupForm) {
  signupForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    var pw = document.getElementById("password");
    var cp = document.getElementById("confirmPassword");
    var fn = document.getElementById("firstName");
    var ln = document.getElementById("lastName");
    var em = document.getElementById("email");
    var terms = document.getElementById("terms");

    if (pw.value !== cp.value) {
      showBanner(signupForm, "Passwords do not match.", true);
      return;
    }
    if (!terms.checked) {
      showBanner(signupForm, "Please accept the terms to continue.", true);
      return;
    }

    setLoading(signupForm, true);
    try {
      var data = await register({
        email: em.value.trim(),
        password: pw.value,
        firstName: fn.value.trim(),
        lastName: ln.value.trim(),
      });
      setAuth(data.token, {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
      });
      showBanner(signupForm, "Account created. Redirecting…", false);
      setTimeout(function () {
        window.location.href = "dashboard-user.html";
      }, 500);
    } catch (err) {
      showBanner(signupForm, err.message || "Registration failed.", true);
    } finally {
      setLoading(signupForm, false);
    }
  });
}
