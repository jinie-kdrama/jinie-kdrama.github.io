/* =========================================================
   Bilingual media player (Korean / English)
   - Switches data-ko-src / data-en-src, poster and WebVTT track.
   - Keeps the current playback position and resumes playback if
     the media was playing before the switch.

   Two modes share the same card markup ([data-bilingual-player]):
   1) <video> + <track>  — the 30-second clip (original behaviour).
   2) <audio> + .vtt     — a light-weight MP3 narration. Subtitles
      are fetched from data-ko-caption / data-en-caption and drawn
      in the card's [data-audio-caption] overlay in sync with time.
   ========================================================= */
(function () {
  "use strict";

  var cards = document.querySelectorAll("[data-bilingual-player]");
  if (!cards.length) return;

  function toSec(s) {
    var parts = String(s).trim().split(":");
    var sec = 0;
    for (var i = 0; i < parts.length; i++) {
      sec = sec * 60 + parseFloat(parts[i].replace(",", "."));
    }
    return sec;
  }

  function parseVtt(text) {
    var cues = [];
    var blocks = text.replace(/\r/g, "").split(/\n\n+/);
    for (var b = 0; b < blocks.length; b++) {
      var lines = blocks[b].split("\n").filter(function (l) {
        return l.trim() !== "";
      });
      if (!lines.length) continue;
      var tIdx = -1;
      for (var i = 0; i < lines.length; i++) {
        if (lines[i].indexOf("-->") !== -1) {
          tIdx = i;
          break;
        }
      }
      if (tIdx === -1) continue;
      var span = lines[tIdx].split("-->");
      var start = toSec(span[0]);
      var end = toSec(span[1].trim().split(/\s+/)[0]);
      if (!isFinite(start) || !isFinite(end)) continue;
      cues.push({ start: start, end: end, text: lines.slice(tIdx + 1).join(" ") });
    }
    return cues;
  }

  Array.prototype.forEach.call(cards, function (card) {
    var video = card.querySelector("video");
    var audio = video ? null : card.querySelector("audio");
    var media = video || audio;
    if (!media) return;

    var isAudio = !video && !!audio;
    var buttons = Array.prototype.slice.call(card.querySelectorAll("[data-lang-btn]"));
    var statusEl = card.querySelector("[data-player-status]");
    var captionEl = card.querySelector("[data-audio-caption]");
    var posterImg = card.querySelector(".audio-stage__poster");
    var currentLang =
      media.getAttribute("data-default-lang") ||
      media.getAttribute("data-current-lang") ||
      "ko";
    var cueCache = {};

    function trackFor(lang) {
      return media.querySelector('track[data-lang="' + lang + '"]');
    }

    function applyTracks(lang) {
      if (isAudio) return;
      var tracks = media.querySelectorAll("track");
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
      media.setAttribute("data-current-lang", lang);

      buttons.forEach(function (btn) {
        var active = btn.getAttribute("data-lang-btn") === lang;
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (statusEl) {
        var text = statusEl.getAttribute("data-" + lang + "-status");
        if (text) statusEl.textContent = text;
      }

      if (captionEl) captionEl.setAttribute("lang", lang);
    }

    /* ---------- audio-mode captions from VTT ---------- */
    function loadCues(lang, done) {
      if (!isAudio || !captionEl) {
        if (done) done();
        return;
      }
      if (cueCache[lang]) {
        if (done) done();
        return;
      }
      var url = media.getAttribute("data-" + lang + "-caption");
      if (!url || typeof fetch !== "function") {
        if (done) done();
        return;
      }
      fetch(url)
        .then(function (r) {
          return r.ok ? r.text() : "";
        })
        .then(function (txt) {
          cueCache[lang] = parseVtt(txt);
          if (done) done();
        })
        .catch(function () {
          cueCache[lang] = [];
          if (done) done();
        });
    }

    function renderCaption() {
      if (!isAudio || !captionEl) return;
      var t = media.currentTime || 0;
      var cues = cueCache[currentLang] || [];
      var found = "";
      for (var i = 0; i < cues.length; i++) {
        if (t >= cues[i].start && t <= cues[i].end) {
          found = cues[i].text;
          break;
        }
      }
      if (captionEl.textContent !== found) captionEl.textContent = found;
      if (found) captionEl.classList.add("is-on");
      else captionEl.classList.remove("is-on");
    }

    function switchLanguage(lang) {
      if (!lang || lang === currentLang) return;

      var targetSrc = media.getAttribute("data-" + lang + "-src");
      if (!targetSrc) return;

      var resumeAt = media.currentTime || 0;
      var wasPlaying = !media.paused && !media.ended && media.readyState > 1;
      if (media.ended) resumeAt = 0;

      currentLang = lang;
      updateUI(lang);
      applyTracks(lang);
      loadCues(lang);

      var poster = media.getAttribute("data-" + lang + "-poster");
      if (poster) media.setAttribute("poster", poster);
      if (posterImg) {
        var p2 = posterImg.getAttribute("data-" + lang + "-src");
        if (p2) posterImg.setAttribute("src", p2);
      }

      var restorePosition = function () {
        try {
          var maxTime = isFinite(media.duration)
            ? Math.max(0, media.duration - 0.05)
            : resumeAt;
          if (resumeAt > 0) media.currentTime = Math.min(resumeAt, maxTime);
        } catch (e) {
          /* ignore seek errors on unseekable sources */
        }
        renderCaption();
        if (wasPlaying) {
          var promise = media.play();
          if (promise && typeof promise.catch === "function") {
            promise.catch(function () {
              /* autoplay may need another user gesture */
            });
          }
        }
      };

      media.addEventListener("loadedmetadata", restorePosition, { once: true });
      media.src = targetSrc;
      media.load();
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchLanguage(btn.getAttribute("data-lang-btn"));
      });
    });

    var initialSrc = media.getAttribute("data-" + currentLang + "-src");
    if (initialSrc && !media.getAttribute("src")) {
      media.setAttribute("src", initialSrc);
    }
    updateUI(currentLang);
    applyTracks(currentLang);

    if (isAudio) {
      loadCues(currentLang, renderCaption);
      media.addEventListener("timeupdate", renderCaption);
      media.addEventListener("seeked", renderCaption);
      media.addEventListener("loadedmetadata", renderCaption);
      media.addEventListener("ended", renderCaption);
    } else {
      media.addEventListener("loadedmetadata", function () {
        applyTracks(currentLang);
      });
      if (trackFor(currentLang)) {
        media.setAttribute("data-current-lang", currentLang);
      }
    }
  });
})();
