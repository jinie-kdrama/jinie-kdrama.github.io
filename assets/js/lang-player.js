/* =========================================================
   Bilingual video player (Korean / English)
   - Switches data-ko-src / data-en-src, poster and WebVTT track.
   - Keeps the current playback position (video.currentTime) and
     resumes playback if the video was playing before the switch.

   To swap in another clip or a light-weight preview later, only the
   data-ko-src / data-en-src / data-ko-poster / data-en-poster
   attributes on the <video> need to change.
   ========================================================= */
(function () {
  "use strict";

  var cards = document.querySelectorAll("[data-bilingual-player]");
  if (!cards.length) return;

  Array.prototype.forEach.call(cards, function (card) {
    var video = card.querySelector("video");
    if (!video) return;

    var buttons = Array.prototype.slice.call(
      card.querySelectorAll("[data-lang-btn]")
    );
    var statusEl = card.querySelector("[data-player-status]");
    var currentLang =
      video.getAttribute("data-default-lang") ||
      video.getAttribute("data-current-lang") ||
      "ko";

    function trackFor(lang) {
      return video.querySelector('track[data-lang="' + lang + '"]');
    }

    function applyTracks(lang) {
      var tracks = video.querySelectorAll("track");
      Array.prototype.forEach.call(tracks, function (tr) {
        var isActive = tr.getAttribute("data-lang") === lang;
        if ("default" in tr) tr.default = isActive;
        if (tr.track) {
          try {
            tr.track.mode = isActive ? "showing" : "disabled";
          } catch (e) {
            /* track may not be attached yet */
          }
        }
      });
    }

    function updateUI(lang) {
      card.setAttribute("data-active-lang", lang);
      video.setAttribute("data-current-lang", lang);

      buttons.forEach(function (btn) {
        var active = btn.getAttribute("data-lang-btn") === lang;
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (statusEl) {
        var text = statusEl.getAttribute("data-" + lang + "-status");
        if (text) statusEl.textContent = text;
      }
    }

    function switchLanguage(lang) {
      if (!lang || lang === currentLang) return;

      var targetSrc = video.getAttribute("data-" + lang + "-src");
      if (!targetSrc) return;

      // Remember where we are before the source changes.
      var resumeAt = video.currentTime || 0;
      var wasPlaying =
        !video.paused && !video.ended && video.readyState > 1;
      if (video.ended) resumeAt = 0;

      currentLang = lang;
      updateUI(lang);
      applyTracks(lang);

      var poster = video.getAttribute("data-" + lang + "-poster");
      if (poster) video.setAttribute("poster", poster);

      var restorePosition = function () {
        try {
          var maxTime = isFinite(video.duration)
            ? Math.max(0, video.duration - 0.05)
            : resumeAt;
          if (resumeAt > 0) {
            video.currentTime = Math.min(resumeAt, maxTime);
          }
        } catch (e) {
          /* ignore seek errors on unseekable sources */
        }
        if (wasPlaying) {
          var promise = video.play();
          if (promise && typeof promise.catch === "function") {
            promise.catch(function () {
              /* autoplay may need another user gesture */
            });
          }
        }
      };

      video.addEventListener("loadedmetadata", restorePosition, {
        once: true
      });

      video.src = targetSrc;
      video.load();
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchLanguage(btn.getAttribute("data-lang-btn"));
      });
    });

    // Make sure the initial source matches the default language and the
    // default subtitle track is explicitly showing.
    var initialSrc = video.getAttribute("data-" + currentLang + "-src");
    if (initialSrc && !video.getAttribute("src")) {
      video.setAttribute("src", initialSrc);
    }
    updateUI(currentLang);
    applyTracks(currentLang);
    video.addEventListener("loadedmetadata", function () {
      applyTracks(currentLang);
    });
    if (trackFor(currentLang)) {
      video.setAttribute("data-current-lang", currentLang);
    }
  });
})();
