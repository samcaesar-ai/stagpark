/* Stag Park — minimal progressive enhancement (mobile nav toggle) */
(function () {
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (!toggle || !links) return;

  function setOpen(open) {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  toggle.addEventListener("click", function () {
    setOpen(!links.classList.contains("open"));
  });

  // Close when a link is chosen.
  links.addEventListener("click", function (e) {
    if (e.target.tagName === "A") setOpen(false);
  });

  // Close on Escape and return focus to the toggle button.
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && links.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
})();
