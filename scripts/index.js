window.addEventListener('load', () => {

  const preloader =
    document.getElementById('preloader');

  setTimeout(() => {

    preloader.classList.add('hide-preloader');

    initWordRotator();
    initLottieSequencer();
    initScrollIntersectionEngine();
    initPremiumFeaturesEngine();
    initInsightScrollSection();
    initFooterTicker(); // Safely triggers ticker rotation frame track loops

  }, 2500);

});

/* ==========================================================
   INTERSECTION ENGINE
   ========================================================== */

function initScrollIntersectionEngine() {

  const animatedTargets =
    document.querySelectorAll('.scroll-animated-text');

  const observerOptions = {
    root: document.querySelector('.scroll-stack-wrapper'),
    rootMargin: '0px',
    threshold: 0.35
  };

  const textRevealObserver =
    new IntersectionObserver((entries) => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-active');
        }

        else {
          entry.target.classList.remove('reveal-active');
        }

      });

    }, observerOptions);

  animatedTargets.forEach(target =>
    textRevealObserver.observe(target)
  );

}

/* ==========================================================
   FEATURES ENGINE (PROGRESS MAPPING & RAF OPTIMIZATION)
   ========================================================== */

function initPremiumFeaturesEngine() {

  const track =
    document.querySelector('.features-pinned-track');

  const scrollWrapper =
    document.querySelector('.scroll-stack-wrapper');

  const canvasBg =
    document.querySelector('.chromatic-bg-canvas');

  const textCards =
    document.querySelectorAll('.feature-text-card');

  const visualCards =
    document.querySelectorAll('.feature-visual-card');

  if (!track || !scrollWrapper) return;

  const totalFrames = textCards.length;
  let ticking = false;

  function updateFrames() {

    const trackTop = track.offsetTop;
    const trackHeight = track.offsetHeight;
    const currentScroll = scrollWrapper.scrollTop;
    const viewHeight = window.innerHeight;
    const maxScrollable = trackHeight - viewHeight;

    if (
      currentScroll >= trackTop &&
      currentScroll <= trackTop + maxScrollable
    ) {

      const progress =
        (currentScroll - trackTop) / maxScrollable;

      let activeFrameIndex = 0;

      if (progress > 0.33 && progress <= 0.66) {
        activeFrameIndex = 1;
      }

      else if (progress > 0.66) {
        activeFrameIndex = 2;
      }

      for (let i = 0; i < totalFrames; i++) {

        const textElement = textCards[i];
        const visualElement = visualCards[i];

        textElement.classList.remove(
          'active-frame',
          'exit-frame'
        );

        visualElement.classList.remove(
          'active-frame',
          'exit-frame'
        );

        if (i === activeFrameIndex) {
          textElement.classList.add('active-frame');
          visualElement.classList.add('active-frame');
        }

        else if (i < activeFrameIndex) {
          textElement.classList.add('exit-frame');
          visualElement.classList.add('exit-frame');
        }

      }

      /* BACKGROUND SHIFT VIA COLOR INTERPOLATION */

      const r =
        Math.round(188 + (progress * (182 - 188)));

      const g =
        Math.round(209 + (progress * (200 - 209)));

      const b =
        Math.round(188 + (progress * (219 - 188)));

      const rOut =
        Math.round(166 + (progress * (158 - 166)));

      const gOut =
        Math.round(205 + (progress * (182 - 205)));

      const bOut =
        Math.round(166 + (progress * (209 - 166)));

      canvasBg.style.background =
        `radial-gradient(circle at center,
        #ffffff 0%,
        rgb(${r}, ${g}, ${b}) 55%,
        rgb(${rOut}, ${gOut}, ${bOut}) 100%)`;

    }

    else if (currentScroll < trackTop) {

      for (let i = 0; i < totalFrames; i++) {
        textCards[i].classList.remove('active-frame', 'exit-frame');
        visualCards[i].classList.remove('active-frame', 'exit-frame');
      }

      textCards[0].classList.add('active-frame');
      visualCards[0].classList.add('active-frame');

    }

  }

  textCards[0].classList.add('active-frame');
  visualCards[0].classList.add('active-frame');

  // Throttled via requestAnimationFrame window layer
  scrollWrapper.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateFrames();
        ticking = false;
      });
      ticking = true;
    }
  });

  updateFrames();

}

/* ==========================================================
   DARK INSIGHT SECTION (STANDARDIZED RADIAL SHIFTS)
   ========================================================== */

function initInsightScrollSection() {

  const track =
    document.querySelector('.insight-pinned-track');

  const wrapper =
    document.querySelector('.scroll-stack-wrapper');

  const panels =
    document.querySelectorAll('.insight-panel');

  const ring =
    document.querySelector('.ring-progress');

  const number =
    document.querySelector('.ring-step-number');

  const bg =
    document.querySelector('.chromatic-bg-canvas');

  if (!track || !wrapper) return;

  const circumference = 817;
  let ticking = false;

  function updateInsightSection() {

    const trackTop = track.offsetTop;
    const trackHeight = track.offsetHeight;
    const scrollY = wrapper.scrollTop;
    const vh = window.innerHeight;
    const maxScroll = trackHeight - vh;

    if (
      scrollY >= trackTop &&
      scrollY <= trackTop + maxScroll
    ) {

      const progress =
        (scrollY - trackTop) / maxScroll;

      /* PROGRESS RING */

      const dashOffset =
        circumference - (progress * circumference);

      ring.style.strokeDashoffset = dashOffset;

      /* ACTIVE PANEL */

      let activeIndex = 0;

      if (progress > 0.33 && progress <= 0.66) {
        activeIndex = 1;
      }

      else if (progress > 0.66) {
        activeIndex = 2;
      }

      panels.forEach(panel =>
        panel.classList.remove('active-panel')
      );

      panels[activeIndex].classList.add('active-panel');

      number.textContent = `0${activeIndex + 1}`;

      /* BACKGROUND TRANSITION */

      const darkProgress = Math.min(progress * 2.2, 1);

      const r = Math.round(158 + ((7 - 158) * darkProgress));
      const g = Math.round(182 + ((17 - 182) * darkProgress));
      const b = Math.round(209 + ((31 - 209) * darkProgress));

      // Uses a smooth gradient fallback string structure to stabilize background flashes
      bg.style.background = 
        `radial-gradient(circle at center, 
        rgb(${r + 20}, ${g + 20}, ${b + 25}) 0%, 
        rgb(${r}, ${g}, ${b}) 100%)`;

    }

  }

  wrapper.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateInsightSection();
        ticking = false;
      });
      ticking = true;
    }
  });

  updateInsightSection();

}

/* ==========================================================
   WORD ROTATOR
   ========================================================== */

function initWordRotator() {

  const targetSpan =
    document.getElementById('rotating-word');

  const targetPhrases = [
    "JEE",
    "NEET",
    "100% free",
    "100% realistic"
  ];

  let currentIndex = 0;

  if (!targetSpan) return;

  setInterval(() => {

    targetSpan.classList.add('swap-out');

    setTimeout(() => {

      currentIndex =
        (currentIndex + 1) %
        targetPhrases.length;

      targetSpan.textContent =
        targetPhrases[currentIndex];

      targetSpan.classList.remove('swap-out');
      targetSpan.classList.add('swap-in');

      targetSpan.offsetHeight;

      targetSpan.classList.remove('swap-in');

    }, 400);

  }, 3000);

}

/* ==========================================================
   LOTTIE LOOP SEQUENCER
   ========================================================== */

function initLottieSequencer() {

  const sequenceWrappers =
    document.querySelectorAll('.lottie-pos');

  let currentActiveIndex = 0;

  if (sequenceWrappers.length === 0) return;

  function runSequenceStep(index) {

    sequenceWrappers.forEach(el =>
      el.classList.remove('active-sequence')
    );

    const currentWrapper =
      sequenceWrappers[index];

    if (!currentWrapper) return;

    const playerNode =
      currentWrapper.querySelector('dotlottie-wc');

    currentWrapper.classList.add('active-sequence');

    if (playerNode) {

      let stepTriggered = false;

      const moveToNext = () => {
        if (stepTriggered) return;
        stepTriggered = true;

        currentActiveIndex =
          (currentActiveIndex + 1) %
          sequenceWrappers.length;

        runSequenceStep(currentActiveIndex);
      };

      const setupPlaybackTracking = () => {
        playerNode.seek(0);
        playerNode.play();
      };

      if (playerNode.isReady) {
        setupPlaybackTracking();
      }

      else {
        playerNode.addEventListener(
          'ready',
          setupPlaybackTracking,
          { once: true }
        );
      }

      setTimeout(() => {
        if (currentWrapper.classList.contains('active-sequence')) {
          moveToNext();
        }
      }, 3200);

    }

  }

  runSequenceStep(currentActiveIndex);

}


// Note: initFooterTicker() is completely handled cleanly inside style.css now!