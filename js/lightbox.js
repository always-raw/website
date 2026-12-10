// ============================================================
// lightbox.js — the full-screen photo viewer.
//
// ONE lightbox for the whole site. It replaces the two old ones
// (reportage.js and story.js), which did the same job twice.
//
// It works on any page that contains photos marked like this:
//   - Reportage page:  <a class="reportage-image" href="photo.jpg">
//   - Story pages:     <figure class="story-photo">
// On any other page it finds nothing and quietly does nothing.
//
// What the visitor can do:
//   - click a photo to open it
//   - arrows on screen / left & right arrow keys / swipe: next & previous
//   - x button / Esc key / click the dark background: close
//
// The lightbox's own HTML is built right here, so no page needs to
// contain it. Its look is in css/main.css, section 11.
//
// Photos come in several sizes ("srcset" in the page's HTML). The lightbox
// re-uses that list, so a phone opens a medium-size file and a big monitor
// opens the 2000px one, instead of everybody downloading the biggest file.
// While one photo is open, the next and previous ones are fetched quietly in
// the background so the arrows feel instant.
// ============================================================
(function () {
  "use strict";   // makes JavaScript stricter: it flags silly mistakes

  // ---------- 1. Find the photos on this page ----------
  const items = Array.from(
    document.querySelectorAll(".reportage-image, .story-photo")
  );

  // No photos on this page? Stop here.
  if (!items.length) return;

  // ---------- 2. Collect what the lightbox needs for each photo ----------
  // Each photo becomes a small record: { element, thumb, captionSource, src }
  const photos = items
    .map((element) => {
      const thumb = element.querySelector("img");
      if (!thumb) return null;   // no <img> inside: skip it

      return {
        element: element,
        thumb: thumb,
        // The same photo in several sizes (empty if the page lists only one).
        srcset: thumb.getAttribute("srcset") || "",
        // Where the caption text lives: the Reportage caption slot, or a
        // story <figcaption>. We keep the element (not a copy of its text)
        // and read it when the photo is opened, so it is always up to date.
        captionSource: element.querySelector(".reportage-caption, figcaption"),
        // Reportage: the link points at the photo file. Story: use the
        // <img> itself.
        src: element.getAttribute("href") || thumb.src
      };
    })
    .filter(Boolean);            // drop the skipped (null) ones

  if (!photos.length) return;

  // ---------- 3. Build the lightbox and add it to the page ----------
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");           // tells screen readers
  lightbox.setAttribute("aria-modal", "true");       // "this is a pop-up"
  lightbox.setAttribute("aria-label", "Photo viewer");
  lightbox.setAttribute("aria-hidden", "true");      // hidden until opened
  lightbox.innerHTML =
    '<button class="lightbox-close" type="button" aria-label="Close">&times;</button>' +
    '<button class="lightbox-btn prev" type="button" aria-label="Previous photo">&#8249;</button>' +
    '<img class="lightbox-img" alt="">' +
    '<p class="lightbox-caption"></p>' +
    '<button class="lightbox-btn next" type="button" aria-label="Next photo">&#8250;</button>';
  document.body.appendChild(lightbox);

  // Shortcuts to the pieces we just created
  const imageElement   = lightbox.querySelector(".lightbox-img");
  const captionElement = lightbox.querySelector(".lightbox-caption");
  const closeButton    = lightbox.querySelector(".lightbox-close");
  const prevButton     = lightbox.querySelector(".prev");
  const nextButton     = lightbox.querySelector(".next");

  let current = 0;            // index of the photo being shown
  let lastFocused = null;     // what had keyboard focus before we opened

  // ---------- 4. Open, close, navigate ----------

  // Point an <img> at a photo. With a srcset, the browser picks the best size
  // for this screen. "100vw" tells it the photo fills the screen width.
  // (The order matters: sizes first, then srcset, then src.)
  function setPhoto(image, photo) {
    if (photo.srcset) {
      image.sizes = "100vw";
      image.srcset = photo.srcset;
    } else {
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
    }
    image.src = photo.src;
  }

  // Quietly download a photo so it is ready when the visitor gets to it.
  const preloaded = [];   // keep the loading <img> objects alive until done
  function preload(index) {
    const image = new Image();
    setPhoto(image, photos[(index + photos.length) % photos.length]);
    preloaded.push(image);
    if (preloaded.length > 6) preloaded.shift();
  }

  // Show photo number `index`.
  function show(index) {
    // The modulo (%) maths makes the list wrap around: after the last
    // photo comes the first, and before the first comes the last.
    current = (index + photos.length) % photos.length;
    const photo = photos[current];

    setPhoto(imageElement, photo);
    imageElement.alt = photo.thumb.alt;
    captionElement.textContent = photo.captionSource
      ? photo.captionSource.textContent.trim()
      : "";

    // Remember where keyboard focus was, but only on the first open
    // (not every time the visitor presses next).
    if (!lightbox.classList.contains("is-open")) {
      lastFocused = document.activeElement;
    }

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";   // stop the page scrolling behind
    closeButton.focus();                        // keyboard users land inside

    // Get the neighbours ready for the next arrow press.
    if (photos.length > 1) {
      preload(current + 1);
      preload(current - 1);
    }
  }

  function close() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    imageElement.removeAttribute("src");        // stop loading a big file
    imageElement.removeAttribute("srcset");
    document.body.style.overflow = "";          // allow page scrolling again

    // Give keyboard focus back to where it was before.
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  // ---------- 5. Connect the clicks ----------

  // Click a photo -> open it.
  photos.forEach((photo, index) => {
    photo.element.addEventListener("click", (event) => {
      // Let Ctrl/Cmd/Shift-click behave normally (open in a new tab).
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;

      // Reportage photos are links to the .jpg file. Without this line
      // the browser would navigate away to the bare image.
      event.preventDefault();
      show(index);
    });
  });

  closeButton.addEventListener("click", close);
  prevButton.addEventListener("click", () => { show(current - 1); });
  nextButton.addEventListener("click", () => { show(current + 1); });

  // Click the dark background (not the photo or a button) -> close.
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });

  // ---------- 6. Keyboard ----------
  // Only reacts while the lightbox is open.
  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("is-open")) return;

    if (event.key === "Escape")     close();
    if (event.key === "ArrowLeft")  show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  // ---------- 7. Swipe on touch screens ----------
  let touchStartX = null;

  lightbox.addEventListener("touchstart", (event) => {
    touchStartX = event.touches[0].clientX;
  }, { passive: true });   // "passive" keeps scrolling smooth

  lightbox.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;

    const distance = event.changedTouches[0].clientX - touchStartX;

    // Moving more than 50px counts as a swipe, not an accidental tap.
    // Swipe left (negative distance) = next, swipe right = previous.
    if (Math.abs(distance) > 50) {
      show(current + (distance < 0 ? 1 : -1));
    }
    touchStartX = null;
  });
})();
