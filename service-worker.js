
/* =========================================
   AL-QURAN AI
   PROGRESSIVE WEB APP SERVICE WORKER
   ========================================= */

"use strict";

const CACHE_NAME = "al-quran-ai-v1";

const APP_FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json"
];


/* INSTALL APPLICATION CACHE */

self.addEventListener("install", function (event) {

  event.waitUntil(

    caches.open(CACHE_NAME).then(function (cache) {

      return cache.addAll(APP_FILES);

    })

  );

  self.skipWaiting();

});


/* ACTIVATE UPDATED APPLICATION */

self.addEventListener("activate", function (event) {

  event.waitUntil(

    caches.keys().then(function (cacheNames) {

      return Promise.all(

        cacheNames.map(function (cacheName) {

          if (
            cacheName.startsWith("al-quran-ai-") &&
            cacheName !== CACHE_NAME
          ) {

            return caches.delete(cacheName);

          }

        })

      );

    })

  );

  self.clients.claim();

});


/* HANDLE APPLICATION REQUESTS */

self.addEventListener("fetch", function (event) {

  const request = event.request;

  if (request.method !== "GET") {
    return;
  }

  const requestURL = new URL(request.url);

  /* Only handle requests from this application origin. */

  if (requestURL.origin !== self.location.origin) {
    return;
  }

  event.respondWith(

    fetch(request)

      .then(function (response) {

        if (
          response &&
          response.ok &&
          response.type === "basic"
        ) {

          const responseCopy = response.clone();

          caches.open(CACHE_NAME).then(function (cache) {

            cache.put(request, responseCopy);

          });

        }

        return response;

      })

      .catch(function () {

        return caches.match(request).then(function (cachedResponse) {

          if (cachedResponse) {
            return cachedResponse;
          }

          if (request.mode === "navigate") {

            return caches.match("./index.html");

          }

          return new Response(
            "This content is currently unavailable offline.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain; charset=utf-8"
              }
            }
          );

        });

      })

  );

});
