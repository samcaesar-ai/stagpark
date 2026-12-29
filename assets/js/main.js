/* Stag Park — minimal progressive enhancement (mobile nav toggle + gallery lightbox) */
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

  // Close when keyboard focus moves out of the menu (e.g. tabbing past the last link).
  toggle.parentNode.addEventListener("focusout", function (e) {
    if (e.relatedTarget && !toggle.parentNode.contains(e.relatedTarget)) setOpen(false);
  });
})();

/* Gallery lightbox. Without JS (or <dialog> support) each thumbnail is a plain link to its photo. */
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll(".gallery a"));
  if (!items.length || typeof HTMLDialogElement === "undefined") return;

  var icon = function (d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  };
  var dlg = document.createElement("dialog");
  dlg.className = "lightbox";
  dlg.setAttribute("aria-label", "Photo gallery");
  dlg.innerHTML =
    '<div class="lightbox-inner">' +
    '<button type="button" class="lb-close" aria-label="Close gallery">' + icon("M6 6l12 12M18 6L6 18") + "</button>" +
    '<button type="button" class="lb-prev" aria-label="Previous photo">' + icon("M15 5l-7 7 7 7") + "</button>" +
    '<button type="button" class="lb-next" aria-label="Next photo">' + icon("M9 5l7 7-7 7") + "</button>" +
    '<figure><img alt=""><figcaption aria-live="polite"><span class="count"></span><span class="cap"></span></figcaption></figure>' +
    "</div>";
  document.body.appendChild(dlg);

  var img = dlg.querySelector("img");
  var count = dlg.querySelector(".count");
  var cap = dlg.querySelector(".cap");
  var index = 0;

  function show(i) {
    index = (i + items.length) % items.length;
    var thumb = items[index].querySelector("img");
    var alt = thumb ? thumb.getAttribute("alt") || "" : "";
    img.src = items[index].getAttribute("href");
    img.alt = alt;
    count.textContent = "Photo " + (index + 1) + " of " + items.length;
    cap.textContent = alt;
  }

  items.forEach(function (a, i) {
    a.setAttribute("aria-haspopup", "dialog");
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let new-tab clicks through
      e.preventDefault();
      show(i);
      dlg.showModal();
    });
  });

  dlg.querySelector(".lb-close").addEventListener("click", function () { dlg.close(); });
  dlg.querySelector(".lb-prev").addEventListener("click", function () { show(index - 1); });
  dlg.querySelector(".lb-next").addEventListener("click", function () { show(index + 1); });

  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    else if (e.key === "Home") { e.preventDefault(); show(0); }
    else if (e.key === "End") { e.preventDefault(); show(items.length - 1); }
  });

  // Click on the dimmed area (outside the photo and buttons) closes the gallery.
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg || e.target.classList.contains("lightbox-inner")) dlg.close();
  });

  // Return focus to the thumbnail of the photo that was last on show.
  dlg.addEventListener("close", function () { items[index].focus(); });
})();
