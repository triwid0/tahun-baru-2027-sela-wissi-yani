(() => {
  "use strict";

  const config = window.SURPRISE_CONFIG || {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ========================================================================
     Helper Utilitas
     ======================================================================== */

  function getByPath(obj, path) {
    return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
  }

  function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
  }

  /* ========================================================================
     Elemen DOM
     ======================================================================== */

  const screens = Array.from(document.querySelectorAll(".screen"));
  const navButtons = Array.from(document.querySelectorAll("[data-next], #protest-btn, #replay-btn"));
  const announcer = document.getElementById("sr-announcer");
  const bgParticles = document.getElementById("bg-particles");
  const confettiLayer = document.getElementById("confetti-layer");

  // Musik
  const musicToggle = document.getElementById("music-toggle");

  // Layar 1: Password
  const lockCard = document.getElementById("lock-card");
  const heartIndicators = document.getElementById("heart-indicators");
  const heartDots = Array.from(document.querySelectorAll(".heart-dot"));
  const lockFeedback = document.getElementById("lock-feedback");
  const keypad = document.querySelector(".keypad");

  // Layar 2: Amplop
  const envelopeTrigger = document.getElementById("envelope-trigger");
  const mainEnvelope = document.getElementById("main-envelope");
  const envelopeStamp = document.getElementById("envelope-stamp");

  // Layar 3: Pertanyaan
  const protestBtn = document.getElementById("protest-btn");
  const protestBubble = document.getElementById("protest-bubble");

  // Layar 4: Kotak Kado
  const giftBox = document.getElementById("gift-box");
  const giftConfettiAnchor = document.getElementById("gift-confetti-anchor");

  // Layar 6: Surat Utama
  const letterScrollWrap = document.querySelector(".letter-scroll-wrap");
  const letterScroll = document.getElementById("letter-scroll");
  const letterContent = document.getElementById("letter-content");

  // Layar 8: Penutup
  const closingStage = document.getElementById("closing-stage");
  const replayBtn = document.getElementById("replay-btn");

  /* ========================================================================
     State Aplikasi
     ======================================================================== */

  const targetPassword = String(config.password || "110703");
  let currentScreenIndex = 0;
  let enteredDigits = "";
  let isValidatingLock = false;
  let isTransitioning = false;
  let isOpeningEnvelope = false;
  let protestIndex = 0;
  let letterRevealTimers = [];
  let giftOpenTimer = null;

  /* ========================================================================
     Hydrate Konten dari config.js
     ======================================================================== */

  function hydrateContent() {
    if (config.meta && config.meta.pageTitle) {
      document.title = config.meta.pageTitle;
    }

    document.querySelectorAll("[data-text]").forEach((el) => {
      const value = getByPath(config, el.dataset.text);
      if (typeof value === "string") {
        el.textContent = value;
      }
    });

    const backspaceBtn = document.querySelector('[data-action="backspace"]');
    if (backspaceBtn && config.screens?.lock?.deleteLabel) {
      backspaceBtn.setAttribute("title", config.screens.lock.deleteLabel);
    }

    if (envelopeTrigger && config.screens?.envelope?.ariaLabel) {
      envelopeTrigger.setAttribute("aria-label", config.screens.envelope.ariaLabel);
    }

    hydrateLetter();
  }

  function hydrateLetter() {
    if (!letterContent) return;
    letterContent.textContent = "";

    const paragraphs = config.screens?.letter?.paragraphs || [];
    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.className = "letter-reveal-item";
      p.textContent = text;
      letterContent.appendChild(p);
    });

    if (config.screens?.letter?.signature) {
      const sig = document.createElement("p");
      sig.className = "letter-signature letter-reveal-item";
      sig.textContent = config.screens.letter.signature;
      letterContent.appendChild(sig);
    }

    updateLetterFade();
  }

  function clearLetterTimers() {
    letterRevealTimers.forEach((id) => window.clearTimeout(id));
    letterRevealTimers = [];
  }

  function startLetterReveal() {
    if (!letterContent) return;
    clearLetterTimers();

    const items = Array.from(letterContent.querySelectorAll(".letter-reveal-item"));
    if (prefersReducedMotion.matches) {
      items.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    items.forEach((el) => el.classList.remove("is-revealed"));
    items.forEach((el, index) => {
      const timerId = window.setTimeout(() => {
        el.classList.add("is-revealed");
      }, 220 + index * 260);
      letterRevealTimers.push(timerId);
    });
  }

  /* ========================================================================
     Partikel Latar Belakang (Hati & Kilau Lembut)
     ======================================================================== */

  function createAmbientParticles() {
    if (!bgParticles || prefersReducedMotion.matches) return;

    const total = 14;
    const svgNS = "http://www.w3.org/2000/svg";

    for (let i = 0; i < total; i += 1) {
      const item = document.createElement("span");
      item.className = "ambient-particle";

      const isHeart = i % 2 === 0;
      const size = Math.round(randomBetween(12, 22));
      const left = randomBetween(4, 94);
      const duration = randomBetween(13, 22);
      const delay = -randomBetween(0, 18);
      const sway = randomBetween(-26, 26);
      const maxOpacity = randomBetween(0.28, 0.52);

      item.style.width = `${size}px`;
      item.style.height = `${size}px`;
      item.style.left = `${left}%`;
      item.style.setProperty("--duration", `${duration.toFixed(2)}s`);
      item.style.setProperty("--delay", `${delay.toFixed(2)}s`);
      item.style.setProperty("--sway", `${sway.toFixed(1)}px`);
      item.style.setProperty("--max-opacity", maxOpacity.toFixed(2));

      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");

      const path = document.createElementNS(svgNS, "path");
      if (isHeart) {
        path.setAttribute(
          "d",
          "M12 21s-7-4.5-9.2-8.9C1.1 8.7 3 5 6.5 4.6c2-.2 3.8.9 5.5 2.6 1.7-1.7 3.5-2.8 5.5-2.6C21 5 22.9 8.7 21.2 12.1 19 16.5 12 21 12 21z"
        );
        path.setAttribute("fill", i % 4 === 0 ? "#FFD95A" : "#F5C84B");
      } else {
        path.setAttribute(
          "d",
          "M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"
        );
        path.setAttribute("fill", "#F4C430");
      }

      svg.appendChild(path);
      item.appendChild(svg);
      bgParticles.appendChild(item);
    }
  }

  /* ========================================================================
     Efek Partikel & Confetti (Transform + Opacity saja via Web Animations API)
     ======================================================================== */

  function createSvgHeart(color, size) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.style.width = `${size}px`;
    svg.style.height = `${size}px`;

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute(
      "d",
      "M12 21s-7-4.5-9.2-8.9C1.1 8.7 3 5 6.5 4.6c2-.2 3.8.9 5.5 2.6 1.7-1.7 3.5-2.8 5.5-2.6C21 5 22.9 8.7 21.2 12.1 19 16.5 12 21 12 21z"
    );
    path.setAttribute("fill", color);
    svg.appendChild(path);
    return svg;
  }

  function launchBurst(originXPercent = 50, originYPercent = 45, count = 32, heartsOnly = false) {
    if (!confettiLayer || prefersReducedMotion.matches) return;

    const colors = ["#FFD95A", "#FFC436", "#FF8585", "#FFB570", "#F7E07E"];

    for (let i = 0; i < count; i += 1) {
      const particle = document.createElement("span");
      particle.className = "burst-particle";
      particle.style.left = `${originXPercent}%`;
      particle.style.top = `${originYPercent}%`;

      const isHeart = heartsOnly || i % 3 !== 0;
      const color = colors[i % colors.length];

      if (isHeart) {
        const size = Math.round(randomBetween(12, 22));
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.appendChild(createSvgHeart(color, size));
      } else {
        particle.classList.add("burst-confetti-dot");
        particle.style.width = `${randomBetween(7, 11)}px`;
        particle.style.height = `${randomBetween(10, 16)}px`;
        particle.style.backgroundColor = color;
      }

      confettiLayer.appendChild(particle);

      const angle = randomBetween(0, Math.PI * 2);
      const distance = randomBetween(heartsOnly ? 45 : 75, heartsOnly ? 120 : 205);
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - randomBetween(18, 65);
      const rot = randomBetween(-220, 220);
      const duration = randomBetween(720, 1220);
      const delay = randomBetween(0, 100);

      const animation = particle.animate(
        [
          {
            opacity: 0,
            transform: "translate3d(-50%, -50%, 0) scale(0.35) rotate(0deg)",
          },
          {
            opacity: 1,
            transform: `translate3d(calc(-50% + ${(dx * 0.45).toFixed(1)}px), calc(-50% + ${(dy * 0.45).toFixed(1)}px), 0) scale(1.1) rotate(${(rot * 0.4).toFixed(1)}deg)`,
            offset: 0.35,
          },
          {
            opacity: 0,
            transform: `translate3d(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${(dy + 50).toFixed(1)}px), 0) scale(0.75) rotate(${rot.toFixed(1)}deg)`,
          },
        ],
        {
          duration,
          delay,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "forwards",
        }
      );

      animation.onfinish = () => {
        particle.remove();
      };
    }
  }

  function launchStampHeartBurst() {
    if (!confettiLayer || !envelopeStamp || prefersReducedMotion.matches) return;
    const rect = envelopeStamp.getBoundingClientRect();
    const xPct = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
    const yPct = ((rect.top + rect.height / 2) / window.innerHeight) * 100;
    launchBurst(xPct, yPct, 16, true);
  }

  function launchGiftConfetti() {
    if (!giftConfettiAnchor || prefersReducedMotion.matches) return;
    giftConfettiAnchor.textContent = "";

    const colors = ["#FFD95A", "#FF7582", "#FFB570", "#FFE680", "#FF9E9E"];
    const total = 24;

    for (let i = 0; i < total; i += 1) {
      const piece = document.createElement("span");
      piece.className = "gift-burst-piece";
      const color = colors[i % colors.length];

      if (i % 4 === 0) {
        piece.appendChild(createSvgHeart(color, 13));
      } else {
        piece.style.width = `${Math.round(randomBetween(6, 10))}px`;
        piece.style.height = `${Math.round(randomBetween(8, 13))}px`;
        piece.style.borderRadius = "3px";
        piece.style.backgroundColor = color;
      }

      giftConfettiAnchor.appendChild(piece);

      const dx = randomBetween(-95, 95);
      const peakY = -randomBetween(58, 115);
      const endY = randomBetween(-10, 40);
      const rot = randomBetween(-260, 260);
      const duration = randomBetween(850, 1250);

      const anim = piece.animate(
        [
          { opacity: 0, transform: "translate3d(-50%, 0, 0) scale(0.3) rotate(0deg)" },
          { opacity: 1, transform: `translate3d(${(dx * 0.55).toFixed(1)}px, ${peakY.toFixed(1)}px, 0) scale(1) rotate(${(rot * 0.5).toFixed(1)}deg)`, offset: 0.48 },
          { opacity: 0, transform: `translate3d(${dx.toFixed(1)}px, ${endY.toFixed(1)}px, 0) scale(0.75) rotate(${rot.toFixed(1)}deg)` },
        ],
        {
          duration,
          delay: randomBetween(0, 140),
          easing: "cubic-bezier(0.2, 0.85, 0.35, 1)",
          fill: "forwards",
        }
      );

      anim.onfinish = () => piece.remove();
    }
  }

  /* ========================================================================
     Musik Latar (Langsung Putar Saat Buka + Fallback Sentuhan Pertama)
     ======================================================================== */

  const musicSrc = config.music || "assets/music.mp3";
  const bgAudio = new Audio(musicSrc);
  bgAudio.loop = true;
  bgAudio.preload = "auto";
  bgAudio.volume = 0.5;

  let isAudioAvailable = true;
  let isUserMuted = false;
  let hasStartedAudio = false;

  bgAudio.addEventListener("error", () => {
    isAudioAvailable = false;
    updateMusicButtonUI(false);
  });

  function updateMusicButtonUI(playing) {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.classList.toggle("is-unavailable", !isAudioAvailable);
    musicToggle.setAttribute("aria-pressed", String(playing));

    const muteLabel = config.meta?.musicMuteLabel || "Matikan musik latar";
    const unmuteLabel = config.meta?.musicUnmuteLabel || "Putar atau nyalakan musik latar";
    musicToggle.setAttribute("aria-label", playing ? muteLabel : unmuteLabel);
  }

  function removeAutoplayFallbackListeners() {
    document.removeEventListener("pointerdown", handleFirstInteraction);
    document.removeEventListener("click", handleFirstInteraction);
    document.removeEventListener("touchend", handleFirstInteraction);
    document.removeEventListener("keydown", handleFirstInteraction);
  }

  async function tryStartMusic() {
    if (!isAudioAvailable || isUserMuted || hasStartedAudio) return;
    try {
      await bgAudio.play();
      hasStartedAudio = true;
      updateMusicButtonUI(true);
      removeAutoplayFallbackListeners();
    } catch {
      // Browser memblokir autoplay sebelum ada interaksi pengguna
      updateMusicButtonUI(false);
    }
  }

  function handleFirstInteraction(event) {
    if (event.target && event.target.closest("#music-toggle")) return;
    tryStartMusic();
  }

  document.addEventListener("pointerdown", handleFirstInteraction, { passive: true });
  document.addEventListener("click", handleFirstInteraction, { passive: true });
  document.addEventListener("touchend", handleFirstInteraction, { passive: true });
  document.addEventListener("keydown", handleFirstInteraction);

  if (musicToggle) {
    musicToggle.addEventListener("click", async () => {
      if (!isAudioAvailable) return;

      if (bgAudio.paused) {
        isUserMuted = false;
        bgAudio.muted = false;
        try {
          await bgAudio.play();
          hasStartedAudio = true;
          updateMusicButtonUI(true);
        } catch {
          updateMusicButtonUI(false);
        }
      } else {
        isUserMuted = true;
        bgAudio.pause();
        updateMusicButtonUI(false);
      }
    });
  }

  /* ========================================================================
     Kunci Tombol Selama Transisi & Navigasi Antar Layar
     ======================================================================== */

  function setButtonsLocked(locked) {
    navButtons.forEach((btn) => {
      btn.disabled = locked;
    });
    if (envelopeTrigger) {
      envelopeTrigger.disabled = locked;
    }
  }

  function resetEnvelopeVisual() {
    if (mainEnvelope) {
      mainEnvelope.classList.remove("is-opening", "is-expanding");
    }
    if (envelopeTrigger) {
      envelopeTrigger.classList.remove("is-opening");
    }
    isOpeningEnvelope = false;
  }

  function resetGiftVisual() {
    if (giftOpenTimer) {
      window.clearTimeout(giftOpenTimer);
      giftOpenTimer = null;
    }
    if (giftBox) {
      giftBox.classList.remove("is-open");
    }
    if (giftConfettiAnchor) {
      giftConfettiAnchor.textContent = "";
    }
  }

  function resetClosingVisual() {
    if (closingStage) {
      closingStage.classList.remove("is-animated");
    }
  }

  function goToScreen(nextIndex) {
    if (
      nextIndex < 0 ||
      nextIndex >= screens.length ||
      nextIndex === currentScreenIndex ||
      isTransitioning
    ) {
      return;
    }

    const prevIndex = currentScreenIndex;
    const prevScreen = screens[prevIndex];
    const nextScreen = screens[nextIndex];

    isTransitioning = true;
    setButtonsLocked(true);

    if (prevIndex === 5) {
      clearLetterTimers();
    }

    prevScreen.classList.remove("is-active");
    prevScreen.classList.add("is-leaving");
    prevScreen.setAttribute("aria-hidden", "true");
    prevScreen.inert = true;

    nextScreen.classList.remove("is-leaving");
    nextScreen.removeAttribute("aria-hidden");
    nextScreen.inert = false;
    nextScreen.setAttribute("tabindex", "-1");

    if (nextIndex === 3) {
      resetGiftVisual();
    }
    if (nextIndex === 5 && letterScroll) {
      letterScroll.scrollTop = 0;
      updateLetterFade();
    }
    if (nextIndex === 7 && closingStage) {
      resetClosingVisual();
      void closingStage.offsetWidth;
    }

    requestAnimationFrame(() => {
      nextScreen.classList.add("is-active");
      nextScreen.focus({ preventScroll: true });
    });

    const heading = nextScreen.querySelector("h1, h2");
    if (announcer && heading) {
      announcer.textContent = heading.textContent;
    }

    currentScreenIndex = nextIndex;

    const cleanupDelay = prefersReducedMotion.matches ? 210 : 490;
    window.setTimeout(() => {
      prevScreen.classList.remove("is-leaving");
      if (prevIndex === 1) {
        resetEnvelopeVisual();
      }
      if (prevIndex === 3) {
        resetGiftVisual();
      }
      if (prevIndex === 7) {
        resetClosingVisual();
      }

      isTransitioning = false;
      setButtonsLocked(false);

      // Pemicu animasi khusus per layar saat selesai berpindah halaman
      if (nextIndex === 3 && giftBox) {
        giftOpenTimer = window.setTimeout(() => {
          giftBox.classList.add("is-open");
          launchGiftConfetti();
        }, prefersReducedMotion.matches ? 0 : 120);
      } else if (nextIndex === 5) {
        startLetterReveal();
      } else if (nextIndex === 7) {
        if (closingStage) {
          closingStage.classList.add("is-animated");
        }
        launchBurst(50, 38, 30, true);
      }
    }, cleanupDelay);
  }

  document.querySelectorAll("[data-next]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isTransitioning || isOpeningEnvelope) return;
      goToScreen(currentScreenIndex + 1);
    });
  });

  /* ========================================================================
     Layar 1: Logika Password & Keypad
     ======================================================================== */

  function syncHeartIndicators() {
    heartDots.forEach((dot, idx) => {
      dot.classList.toggle("is-filled", idx < enteredDigits.length);
    });

    if (heartIndicators) {
      heartIndicators.setAttribute(
        "aria-label",
        `${enteredDigits.length} dari ${targetPassword.length} angka dimasukkan`
      );
    }
  }

  function showLockFeedback(message) {
    if (!lockFeedback) return;
    lockFeedback.textContent = message;
    lockFeedback.classList.toggle("is-visible", Boolean(message));
  }

  function triggerLockShake() {
    if (!lockCard) return;
    lockCard.classList.remove("is-shaking");
    void lockCard.offsetWidth;
    lockCard.classList.add("is-shaking");
  }

  function handleDigitInput(digit) {
    if (currentScreenIndex !== 0 || isValidatingLock || isTransitioning) return;
    if (enteredDigits.length >= targetPassword.length) return;

    showLockFeedback("");
    enteredDigits += digit;
    syncHeartIndicators();

    if (enteredDigits.length === targetPassword.length) {
      isValidatingLock = true;
      window.setTimeout(() => {
        if (enteredDigits === targetPassword) {
          launchBurst(50, 46, 32, false);
          window.setTimeout(() => {
            isValidatingLock = false;
            goToScreen(1);
          }, 340);
        } else {
          triggerLockShake();
          showLockFeedback(config.screens?.lock?.error || "Sandi belum tepat, coba lagi ya!");
          window.setTimeout(() => {
            enteredDigits = "";
            syncHeartIndicators();
            isValidatingLock = false;
          }, 420);
        }
      }, 170);
    }
  }

  function handleBackspace() {
    if (currentScreenIndex !== 0 || isValidatingLock || isTransitioning) return;
    if (!enteredDigits.length) return;

    showLockFeedback("");
    enteredDigits = enteredDigits.slice(0, -1);
    syncHeartIndicators();
  }

  if (keypad) {
    keypad.addEventListener("click", (event) => {
      const btn = event.target.closest("button");
      if (!btn) return;

      if (btn.dataset.key !== undefined) {
        handleDigitInput(btn.dataset.key);
      } else if (btn.dataset.action === "backspace") {
        handleBackspace();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (currentScreenIndex !== 0) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (/^[0-9]$/.test(event.key)) {
      event.preventDefault();
      handleDigitInput(event.key);
    } else if (event.key === "Backspace") {
      event.preventDefault();
      handleBackspace();
    } else if (event.key === "Escape") {
      enteredDigits = "";
      showLockFeedback("");
      syncHeartIndicators();
    }
  });

  /* ========================================================================
     Layar 2: Animasi Amplop Saat Diklik
     ======================================================================== */

  if (envelopeTrigger && mainEnvelope) {
    envelopeTrigger.addEventListener("click", () => {
      if (currentScreenIndex !== 1 || isTransitioning || isOpeningEnvelope) return;

      isOpeningEnvelope = true;
      setButtonsLocked(true);

      if (prefersReducedMotion.matches) {
        goToScreen(2);
        return;
      }

      // 1. Stempel pecah jadi hati kecil
      launchStampHeartBurst();

      // 2. Tutup terbuka (rotateX 3D) & surat naik keluar
      envelopeTrigger.classList.add("is-opening");
      mainEnvelope.classList.add("is-opening");

      // 3. Surat membesar dan masuk ke layar kertas berikutnya
      window.setTimeout(() => {
        mainEnvelope.classList.add("is-expanding");
        window.setTimeout(() => {
          goToScreen(2);
        }, 230);
      }, 540);
    });
  }

  /* ========================================================================
     Layar 3: Tombol Protes Lucu
     ======================================================================== */

  if (protestBtn && protestBubble) {
    protestBtn.addEventListener("click", () => {
      if (isTransitioning) return;

      const protests = config.screens?.question?.protests || [
        "Ehh kok dipikir-pikir dulu sih?",
      ];
      protestBubble.textContent = protests[protestIndex % protests.length];
      protestIndex += 1;

      protestBubble.classList.add("is-visible");
      protestBubble.classList.remove("is-pop");
      void protestBubble.offsetWidth;
      protestBubble.classList.add("is-pop");
    });
  }

  /* ========================================================================
     Layar 6: Gradasi Pudar Bawah pada Area Scroll Surat
     ======================================================================== */

  function updateLetterFade() {
    if (!letterScroll || !letterScrollWrap) return;
    const { scrollTop, scrollHeight, clientHeight } = letterScroll;
    const isAtBottom = scrollHeight - clientHeight - scrollTop <= 10;
    letterScrollWrap.classList.toggle("is-at-bottom", isAtBottom);
  }

  if (letterScroll) {
    letterScroll.addEventListener("scroll", updateLetterFade, { passive: true });
    window.addEventListener("resize", updateLetterFade);
  }

  /* ========================================================================
     Layar 8: Tombol Replay (Kembali ke Layar 1)
     ======================================================================== */

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      if (isTransitioning) return;

      enteredDigits = "";
      isValidatingLock = false;
      protestIndex = 0;
      clearLetterTimers();
      resetEnvelopeVisual();
      resetGiftVisual();
      syncHeartIndicators();
      showLockFeedback("");

      if (protestBubble) {
        protestBubble.textContent = "";
        protestBubble.classList.remove("is-visible", "is-pop");
      }

      goToScreen(0);
    });
  }

  /* ========================================================================
     Inisialisasi
     ======================================================================== */

  hydrateContent();
  createAmbientParticles();
  syncHeartIndicators();
  updateMusicButtonUI(false);
  tryStartMusic();
})();
