// ============================================================
// header.js — shared header & footer, injected on every page.
// Edit the nav links or the footer text HERE only.
// ============================================================
(function () {

  // ---------- 1. The nav links ----------
  // `file` is the page's file name, `label` is the text people see.
  // `side` says where the link sits on a WIDE screen: "left" or "right" of
  // the name in the middle. (On a phone or small tablet all four links are
  // in the hamburger menu, in this same order, top to bottom.)
  const pages = [
    { file: "stories.html",    label: "Stories",    side: "left"  },
    { file: "reportage.html",  label: "Reportage",  side: "left"  },
    { file: "tearsheets.html", label: "Tearsheets", side: "right" },
    { file: "about.html",      label: "About",      side: "right" }
  ];

  // The screen width (px) below which the hamburger menu is used.
  // It must be the same number as the "max-width" of the menu rules in
  // css/main.css, section 3.
  const MENU_BREAKPOINT = 1000;

  // ---------- 2. Work out which page we are on ----------
  // GitHub Pages serves the same page at several addresses:
  //   /about.html   /about   /about/
  // So we reduce every address to just its plain name ("about").
  //   .filter(Boolean) throws away empty pieces, so a trailing slash is harmless
  //   .replace(...)    removes ".html" if it is there
  //   || "index"       the site root ("/") is the homepage
  const current = location.pathname
    .split("/")
    .filter(Boolean)
    .pop()
    ?.replace(/\.html$/, "") || "index";

  // Story pages (story_addiction.html etc.) all carry <body class="story">.
  // They belong to the "Stories" section, so that nav link stays highlighted.
  const onStoryPage = document.body.classList.contains("story");

  // ---------- 3. Build the nav links ----------
  // One function makes the links of one side ("left" or "right").
  const linksFor = side => pages.filter(p => p.side === side).map(p => {
    const name = p.file.replace(/\.html$/, "");        // "stories.html" -> "stories"
    const isActive = name === current || (name === "stories" && onStoryPage);

    // class="active" is for the styling; aria-current tells screen readers
    // which page the visitor is on.
    const state = isActive ? ' class="active" aria-current="page"' : "";
    return `<a href="${p.file}"${state}>${p.label}</a>`;
  }).join("\n        ");

  // ---------- 4. Build the header and put it at the top of the page ----------
  // Three parts: the name, the hamburger button (only visible on small
  // screens) and the nav with the two groups of links.
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML =
    '<a class="logo" href="index.html">Nikos Kanistras</a>\n' +
    '    <button class="nav-toggle" type="button" aria-expanded="false"\n' +
    '            aria-controls="site-nav" aria-label="Open menu">\n' +
    '      <span class="nav-toggle-bars" aria-hidden="true"></span>\n' +
    '    </button>\n' +
    '    <nav class="site-nav" id="site-nav" aria-label="Main">\n' +
    '      <div class="nav-group nav-left">\n        ' + linksFor("left") + '\n      </div>\n' +
    '      <div class="nav-group nav-right">\n        ' + linksFor("right") + '\n      </div>\n' +
    '    </nav>';
  document.body.prepend(header);   // safe: this script runs at the top of <body>

  // ---------- 4b. The hamburger menu (small screens) ----------
  // The CSS shows the menu when the header has the class "nav-open".
  // This code only switches that class and keeps the button's
  // aria-expanded / aria-label in step, for screen readers.
  const toggle = header.querySelector(".nav-toggle");

  function setMenu(open) {
    header.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", () => setMenu(!header.classList.contains("nav-open")));

  // Escape closes the menu and puts the keyboard focus back on the button.
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && header.classList.contains("nav-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  // A tap anywhere outside the header closes it too.
  document.addEventListener("click", e => {
    if (!header.contains(e.target)) setMenu(false);
  });

  // Turning a tablet sideways (or widening the window) switches to the
  // one-row header: make sure the menu is not left "open".
  window.matchMedia("(max-width: " + MENU_BREAKPOINT + "px)")
    .addEventListener("change", () => setMenu(false));

  // ---------- 5. The footer ----------
  // The homepage deliberately has no footer (its <body> has class "home").
  if (!document.body.classList.contains("home")) {
    // The footer must be added AFTER the page content exists, otherwise it
    // would land at the top. So we wait until the page has finished loading.
    document.addEventListener("DOMContentLoaded", () => {
      const footer = document.createElement("footer");
      footer.className = "site-footer";
      // new Date().getFullYear() keeps the year current without editing.
      footer.innerHTML =
        "<p>&copy; " + new Date().getFullYear() +
        " Nikos Kanistras. All rights reserved.</p>";
      document.body.appendChild(footer);
    });
  }
})();
