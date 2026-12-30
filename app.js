
/* =========================================
   AL-QURAN AI
   APPLICATION JAVASCRIPT
   ========================================= */

"use strict";

/* APPLICATION INITIALIZATION */

document.addEventListener("DOMContentLoaded", function () {

  console.log("Al-Quran AI initialized successfully.");

  initializeNavigation();

  initializeSmoothScrolling();

  initializeApp();

});


/* MOBILE NAVIGATION */

function initializeNavigation() {

  const menuToggle = document.getElementById("menu-toggle");

  const navigation = document.getElementById("main-navigation");

  if (!menuToggle || !navigation) {
    return;
  }

  menuToggle.addEventListener("click", function () {

    const isOpen = navigation.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";

  });

  /* CLOSE MENU AFTER SELECTING A LINK */

  const navigationLinks = navigation.querySelectorAll("a");

  navigationLinks.forEach(function (link) {

    link.addEventListener("click", function () {

      navigation.classList.remove("open");

      menuToggle.textContent = "☰";

      menuToggle.setAttribute("aria-expanded", "false");

      menuToggle.setAttribute("aria-label", "Open navigation");

    });

  });

}


/* SMOOTH SCROLLING */

function initializeSmoothScrolling() {

  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach(function (link) {

    link.addEventListener("click", function (event) {

      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") {
        return;
      }

      const target = document.querySelector(targetId);

      if (target) {

        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      }

    });

  });

}


/* APPLICATION STATUS */

function initializeApp() {

  console.log("Welcome to Al-Quran AI.");

  console.log("Arabic and English study support selected.");

  console.log("Application version: 1.0.0");

}


/* FUTURE PWA SERVICE WORKER REGISTRATION */

function registerServiceWorker() {

  if ("serviceWorker" in navigator) {

    window.addEventListener("load", function () {

      navigator.serviceWorker.register("./service-worker.js")

        .then(function (registration) {

          console.log(
            "PWA service worker registered:",
            registration.scope
          );

        })

        .catch(function (error) {

          console.error(
            "Service worker registration failed:",
            error
          );

        });

    });

  }

}

/* Registration will be enabled when the service worker file is created. */

// registerServiceWorker();
