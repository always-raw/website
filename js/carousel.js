// ============================================================
// carousel.js — the full-screen photo slideshow on the homepage.
//
// How it works:
//   - index.html holds all the slides (<img class="slide">) stacked
//     on top of each other, all invisible.
//   - This script marks ONE slide "is-active". The CSS makes that
//     slide visible and fades between slides (css/main.css, section 5).
//   - It also builds the dots, wires the arrow buttons, lets touch-screen
//     visitors swipe, and starts the 5-second autoplay.
//
// Loading: the FIRST slide loads with the page. The other slides keep their
// address in data-src / data-srcset / data-sizes and are only turned into real
// images after the page has finished loading, one step ahead of the slideshow.
// That way the first photo appears sooner, and the other four (each over
// a megabyte before) do not compete with it.
//
// To add a photo: make its block with _tools/photo-tool.html and add it in
// index.html. Nothing needs changing here: dots and counting are automatic.
// ============================================================
(function () {
  "use strict";

  const AUTOPLAY_MS = 5000;   // time between slides, in milliseconds

  // ---------- 1. Find the pieces ----------
  const slides        = document.querySelectorAll(".slide");
  const dotsContainer = document.querySelector(".carousel-dots");

  // Not the homepage (or no slides)? Do nothing.
  if (!slides.length || !dotsContainer) return;

  let current = 0;    // index of the slide being shown
  let timer;          // the autoplay timer

  // Has the page finished loading? Until it has, we do not start downloading
  // the other slides.
  let pageLoaded = document.readyState === "complete";

  // Turn a waiting slide (data-src...) into a real image so the browser
  // downloads it. Does nothing for a slide that is already loaded.
  const loadSlide = (index) => {
    const slide = slides[(index + slides.length) % slides.length];
    if (!slide.dataset.src) return;
    if (slide.dataset.sizes) slide.sizes = slide.dataset.sizes;
    if (slide.dataset.srcset) slide.srcset = slide.dataset.srcset;
    slide.src = slide.dataset.src;
    delete slide.dataset.src;      // remember that this one is done
  };

  // ---------- 2. Build one dot per slide ----------
  slides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", "Go to slide " + (index + 1));

    dot.addEventListener("click", () => {
      goTo(index);
      restartAutoplay();   // so it doesn't flip again a split second later
    });

    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll("button");

  // ---------- 3. Show a given slide ----------
  function goTo(index) {
    // Switch off the old slide + dot...
    slides[current].classList.remove("is-active");
    dots[current].classList.remove("is-active");

    // ...work out the new index. The modulo (%) maths wraps around the
    // ends: after the last slide comes the first, and vice versa...
    current = (index + slides.length) % slides.length;

    // ...load it if it is still waiting (a dot can jump straight to it)...
    loadSlide(current);

    // ...and switch on the new ones.
    slides[current].classList.add("is-active");
    dots[current].classList.add("is-active");

    // Get the NEXT slide ready, so the fade to it has a photo to show.
    if (pageLoaded) loadSlide(current + 1);
  }

  // The page has loaded: now start on the second slide.
  window.addEventListener("load", () => {
    pageLoaded = true;
    loadSlide(current + 1);
  });

  // ---------- 4. Autoplay ----------
  function restartAutoplay() {
    clearInterval(timer);
    timer = setInterval(() => {
      goTo(current + 1);
    }, AUTOPLAY_MS);
  }

  // ---------- 5. Arrow buttons ----------
  document.querySelector(".carousel-btn.prev").addEventListener("click", () => {
    goTo(current - 1);
    restartAutoplay();
  });

  document.querySelector(".carousel-btn.next").addEventListener("click", () => {
    goTo(current + 1);
    restartAutoplay();
  });

  // ---------- 6. Swipe on touch screens ----------
  // Swipe left = next photo, swipe right = previous (like a phone gallery).
  const carousel = document.querySelector(".carousel");
  let touchStartX = null;

  carousel.addEventListener("touchstart", (event) => {
    touchStartX = event.touches[0].clientX;
  }, { passive: true });   // "passive" keeps scrolling smooth

  carousel.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;

    const distance = event.changedTouches[0].clientX - touchStartX;

    // Moving more than 50px counts as a swipe, not an accidental tap.
    if (Math.abs(distance) > 50) {
      goTo(current + (distance < 0 ? 1 : -1));
      restartAutoplay();
    }
    touchStartX = null;
  });

  // ---------- 7. Start ----------
  goTo(0);              // show the first slide (and light its dot)
  restartAutoplay();    // begin the automatic rotation
})();
