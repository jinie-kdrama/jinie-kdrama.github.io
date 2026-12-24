/* =========================================================
   Collaboration / proposal contact buttons
   - The support email address is assembled here so the plain
     HTML source never carries the raw address (spam protection).
   - [data-collab-mail]  -> builds a mailto: link with subject/body
   - [data-collab-copy]  -> copies the address with inline feedback
   - [data-collab-email-text] -> fills the address as link text
   ========================================================= */
(function () {
  "use strict";

  var ADDRESS = ["geniehd68", "naver.com"].join("@");

  var SUBJECT = {
    ko: "[협업제안] 지니 K-드라마 문의",
    en: "[Collaboration] Jinie K-Drama Inquiry"
  };
  var BODY = {
    ko: "안녕하세요, 지니 K-드라마 운영자님.\n\n[협업·제안 내용]\n- 제안 주체:\n- 관련 작품/브랜드:\n- 제안 내용:\n- 희망 일정:\n\n감사합니다.",
    en: "Hello Jinie K-Drama team,\n\n[Collaboration proposal]\n- From:\n- Title / brand:\n- Proposal:\n- Preferred timeline:\n\nThank you."
  };

  function mailtoFor(lang) {
    var key = lang === "en" ? "en" : "ko";
    return "mailto:" + ADDRESS +
      "?subject=" + encodeURIComponent(SUBJECT[key]) +
      "&body=" + encodeURIComponent(BODY[key]);
  }

  var mailLinks = document.querySelectorAll("[data-collab-mail]");
  Array.prototype.forEach.call(mailLinks, function (el) {
    var lang = el.getAttribute("data-lang") || "ko";
    el.setAttribute("href", mailtoFor(lang));
    el.setAttribute("rel", "noopener");
    if (el.hasAttribute("data-collab-email-text")) {
      el.textContent = ADDRESS;
    }
  });

  var copyButtons = document.querySelectorAll("[data-collab-copy]");
  Array.prototype.forEach.call(copyButtons, function (btn) {
    var scope = btn.closest("[data-collab]") || btn.parentNode;
    var status = scope ? scope.querySelector("[data-collab-status]") : null;
    var lang = btn.getAttribute("data-lang") || "ko";
    var doneMsg = lang === "en" ? "Email address copied" : "이메일 주소가 복사되었습니다";
    var failMsg = lang === "en"
      ? "Copy failed — press and hold the mail button to see the address."
      : "복사에 실패했습니다. 메일 보내기 버튼을 길게 눌러 주소를 확인해 주세요.";
    var timer = null;

    function show(msg, ok) {
      if (!status) return;
      status.textContent = msg;
      status.setAttribute("data-state", ok ? "ok" : "error");
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        status.textContent = "";
        status.removeAttribute("data-state");
      }, 4000);
    }

    function legacyCopy() {
      var ta = document.createElement("textarea");
      ta.value = ADDRESS;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    btn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ADDRESS).then(function () {
          show(doneMsg, true);
        }, function () {
          var ok = legacyCopy();
          show(ok ? doneMsg : failMsg, ok);
        });
      } else {
        var ok = legacyCopy();
        show(ok ? doneMsg : failMsg, ok);
      }
    });
  });
})();
