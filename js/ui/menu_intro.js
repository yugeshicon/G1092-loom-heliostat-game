/* ============================================================================
   LOOM HELIOSTAT — Phase 03 UI Component: Main Menu & Exit Controller
   Handles Main Menu Settings, web-safe Exit overlay, Escape dismissal, and
   smooth transition effects without duplicating js/ui.js bindings.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  LH.UIComponents = LH.UIComponents || {};

  function initMenuIntro() {
    const settingsBtn = document.getElementById('btn-title-settings');
    const settingsModal = document.getElementById('overlay-settings');
    const exitBtn = document.getElementById('btn-title-exit');
    const exitModal = document.getElementById('overlay-exit');
    const exitReturnBtn = document.getElementById('btn-exit-return');
    const titleOverlay = document.getElementById('overlay-title');

    function playClick() {
      if (LH.Audio) {
        LH.Audio.unlock();
        LH.Audio.playUiClick();
      }
    }

    if (settingsBtn && settingsModal) {
      settingsBtn.addEventListener('click', function () {
        playClick();
        settingsModal.classList.remove('hidden');
      });
    }

    if (exitBtn && exitModal) {
      exitBtn.addEventListener('click', function () {
        playClick();
        // Attempt graceful tab close only if browser permits (script-opened windows)
        let closed = false;
        try {
          if (window.opener && !window.opener.closed) {
            window.close();
            closed = true;
          }
        } catch (_e) {
          closed = false;
        }
        if (!closed) {
          exitModal.classList.remove('hidden');
        }
      });
    }

    if (exitReturnBtn && exitModal) {
      exitReturnBtn.addEventListener('click', function () {
        playClick();
        exitModal.classList.add('hidden');
      });
    }

    if (exitModal) {
      exitModal.addEventListener('click', function (e) {
        if (e.target === exitModal) {
          playClick();
          exitModal.classList.add('hidden');
        }
      });
    }

    // Close Exit overlay on Escape
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && exitModal && !exitModal.classList.contains('hidden')) {
        exitModal.classList.add('hidden');
      }
    });

    // Subtle reveal animation replay whenever returning to main menu
    if (titleOverlay) {
      titleOverlay.classList.add('menu-entered');
    }
  }

  LH.UIComponents.MenuIntro = { init: initMenuIntro };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMenuIntro);
  } else {
    initMenuIntro();
  }
})(window);
