(function () {
  var mount = document.getElementById("site-nav-mount");
  if (!mount) return;

  var page = document.body.getAttribute("data-page") || "";
  var isRoot = document.body.getAttribute("data-base") === "root";
  var home = isRoot ? "index.html" : "../index.html";
  var p = isRoot ? "pages/" : "";

  var items = [
    { href: home, label: "Home", key: "home" },
    { href: p + "login.html", label: "Login", key: "login" },
    { href: p + "signup.html", label: "Sign up", key: "signup" },
    { href: p + "raise-complaint.html", label: "Raise complaint", key: "raise" },
    { href: p + "dashboard-user.html", label: "My dashboard", key: "dashboard-user" },
    { href: p + "dashboard-admin.html", label: "Admin", key: "dashboard-admin" },
  ];

  function navClass(key) {
    return key === page ? "is-active" : "";
  }

  var linksHtml = items
    .map(function (item) {
      var cls = navClass(item.key);
      var classAttr = cls ? ' class="' + cls + '"' : "";
      return "<li><a" + classAttr + ' href="' + item.href + '">' + item.label + "</a></li>";
    })
    .join("");

  mount.innerHTML =
    '<a class="skip-link" href="#main-content">Skip to content</a>' +
    '<header class="site-nav" role="banner">' +
    '<div class="site-nav__inner" id="site-nav-inner">' +
    '<a class="site-nav__brand" href="' +
    home +
    '">' +
    '<span class="site-nav__logo" aria-hidden="true">◇</span>' +
    "<span>CivicConnect</span>" +
    "</a>" +
    '<button type="button" class="site-nav__toggle" id="nav-toggle" aria-expanded="false" aria-controls="nav-links-wrap">' +
    "Menu" +
    "</button>" +
    '<div class="site-nav__links-wrap" id="nav-links-wrap">' +
    '<ul class="site-nav__links" role="navigation" aria-label="Primary">' +
    linksHtml +
    "</ul>" +
    "</div>" +
    "</div>" +
    "</header>";

  var inner = document.getElementById("site-nav-inner");
  var toggle = document.getElementById("nav-toggle");
  var wrap = document.getElementById("nav-links-wrap");

  if (toggle && wrap && inner) {
    toggle.addEventListener("click", function () {
      var open = wrap.classList.toggle("is-open");
      inner.classList.toggle("is-expanded", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
})();
