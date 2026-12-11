(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const loader = $(".intro-loader");
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Small branded intro; never blocks the page for long.
  window.addEventListener("load", () => {
    window.setTimeout(() => loader?.classList.add("is-done"), 850);
  });
  window.setTimeout(() => loader?.classList.add("is-done"), 1800);

  // Lenis smooth scroll, connected to GSAP ticker when both libraries are available.
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });
    if (window.gsap) {
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
    $$('a[href^="#"]').forEach((link) =>
      link.addEventListener("click", (e) => {
        const target = $(link.getAttribute("href"));
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -76 });
        }
      }),
    );
  }

  // Responsive navigation.
  const menuButton = $(".menu-toggle");
  const nav = $(".nav-links");
  menuButton?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.innerHTML = open
      ? '<i class="fa-solid fa-xmark"></i>'
      : '<i class="fa-solid fa-bars"></i>';
  });
  $$("a", nav || document).forEach((link) =>
    link.addEventListener("click", () => {
      nav?.classList.remove("open");
      menuButton?.setAttribute("aria-expanded", "false");
      if (menuButton) menuButton.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }),
  );

  // Sound is opt-in. UI tones are generated locally with Web Audio.
  let soundEnabled = false;
  let audioContext = null;
  const soundButton = $(".sound-toggle");
  function playTone(
    freq = 520,
    duration = 0.055,
    type = "sine",
    volume = 0.035,
  ) {
    if (!soundEnabled) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === "suspended") audioContext.resume();
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioContext.currentTime);
      gain.gain.setValueAtTime(volume, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + duration,
      );
      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.start();
      osc.stop(audioContext.currentTime + duration);
    } catch (_) {}
  }
  soundButton?.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundButton.setAttribute(
      "aria-label",
      soundEnabled ? "Disable sound effects" : "Enable sound effects",
    );
    soundButton.innerHTML = soundEnabled
      ? '<i class="fa-solid fa-volume-high"></i><span>SOUND ON</span>'
      : '<i class="fa-solid fa-volume-xmark"></i><span>SOUND OFF</span>';
    if (soundEnabled) {
      playTone(520, 0.08);
      window.setTimeout(() => playTone(780, 0.08), 90);
    }
  });
  document.addEventListener(
    "pointerover",
    (e) => {
      if (e.target.closest("a,button")) playTone(440, 0.025, "sine", 0.012);
    },
    { passive: true },
  );
  document.addEventListener("click", (e) => {
    if (e.target.closest("a,button")) playTone(620, 0.045, "triangle", 0.02);
  });

  // Voice is also opt-in and only runs after a direct click.
  const voiceButton = $("#voice-button");
  const voiceText =
    "Hey, I'm Byte, Ajay's tiny digital sidekick. He builds fintech products, web apps and mobile experiences. Have a look around!";
  voiceButton?.addEventListener("click", () => {
    if (!("speechSynthesis" in window)) {
      voiceButton.querySelector("span").textContent = "VOICE NOT SUPPORTED";
      return;
    }
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
      voiceButton.querySelector("span").textContent = "MEET BYTE";
      return;
    }
    const utterance = new SpeechSynthesisUtterance(voiceText);
    utterance.rate = 1.02;
    utterance.pitch = 1.12;
    utterance.volume = 0.85;
    utterance.onstart = () =>
      (voiceButton.querySelector("span").textContent = "BYTE IS TALKING");
    utterance.onend = utterance.onerror = () =>
      (voiceButton.querySelector("span").textContent = "MEET BYTE");
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
    playTone(700, 0.07);
  });

  // Motion One adds a subtle spring-like mascot sway when its CDN bundle is available.
  const motionMascot = $("#mascot");
  if (
    !reduceMotion &&
    window.Motion &&
    typeof window.Motion.animate === "function" &&
    motionMascot
  ) {
    try {
      window.Motion.animate(
        motionMascot,
        { rotate: [0, 1.2, -1.2, 0], y: [0, -4, 0] },
        { duration: 6, repeat: Infinity, easing: "ease-in-out" },
      );
    } catch (_) {}
  }

  // Pointer-reactive mascot eyes and gentle cursor aura.
  const mascot = $("#mascot");
  const eyes = $(".mascot-eyes");
  const aura = $(".cursor-aura");
  let pointerX = innerWidth / 2,
    pointerY = innerHeight / 2;
  window.addEventListener(
    "pointermove",
    (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (aura) {
        aura.style.left = `${pointerX}px`;
        aura.style.top = `${pointerY}px`;
      }
      if (mascot && eyes) {
        const r = mascot.getBoundingClientRect();
        const dx = (pointerX - (r.left + r.width / 2)) / Math.max(r.width, 1);
        const dy = (pointerY - (r.top + r.height / 2)) / Math.max(r.height, 1);
        eyes.style.transform = `translate(${Math.max(-5, Math.min(5, dx * 12))}px,${Math.max(-4, Math.min(4, dy * 10))}px)`;
      }
    },
    { passive: true },
  );

  // Scroll progress + reveal fallback.
  const progress = $(".scroll-progress span");
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress)
      progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  };
  addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -35px 0px" },
    );
    $$(".reveal").forEach((el) => observer.observe(el));
  } else $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  window.setTimeout(
    () => $$(".reveal").forEach((el) => el.classList.add("is-visible")),
    2200,
  );

  // GSAP scroll choreography.
  if (!reduceMotion && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-title > span", {
      yPercent: 115,
      opacity: 0,
      duration: 1.05,
      stagger: 0.12,
      ease: "power4.out",
      delay: 0.65,
    });
    gsap.from(".hero-title em", {
      y: 35,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
      delay: 1.05,
    });
    gsap.to(".hero-stage", {
      yPercent: 12,
      scale: 0.9,
      opacity: 0.65,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    $$(".project-card").forEach((card) => {
      const visual = $(".project-visual", card);
      if (visual)
        gsap.fromTo(
          visual,
          { y: 24, scale: 0.97 },
          {
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 88%", once: true },
          },
        );
    });
    $$(".section-kicker").forEach((kicker) => {
      gsap.from(kicker, {
        x: -25,
        opacity: 0,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: { trigger: kicker, start: "top 90%", once: true },
      });
    });
    gsap.to(".speed-track", {
      xPercent: -12,
      ease: "none",
      scrollTrigger: {
        trigger: ".speed-strip",
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
    // Cinematic mountain parallax: distant peaks, forest ridge and clouds move at different speeds.
    gsap.to(".distant-peaks", {
      y: 34,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 1,
      },
    });
    gsap.to(".ridge-mid", {
      y: 68,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 1,
      },
    });
    gsap.to(".ridge-front", {
      y: 105,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 1,
      },
    });
    gsap.to(".mountain-cloud", {
      x: 90,
      ease: "none",
      stagger: 0.08,
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 1,
      },
    });
    // Slow, scene-like movement while scrolling — a subtle video-trailer feel.
    gsap.fromTo(
      ".manifesto-art",
      { y: 52, scale: 0.92 },
      {
        y: -28,
        scale: 1.035,
        ease: "none",
        scrollTrigger: {
          trigger: ".manifesto-section",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
    gsap.utils
      .toArray(
        ".section-shell:not(.hero) .section-title-row, .about-layout, .career-route",
      )
      .forEach((scene) => {
        gsap.fromTo(
          scene,
          { y: 24 },
          {
            y: -12,
            ease: "none",
            scrollTrigger: {
              trigger: scene,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        );
      });
  }

  // Project archive filters: functional, instant and keyboard accessible.
  const filterButtons = $$(".filter-chip");
  const projectCards = $$(".project-card[data-category]");
  filterButtons.forEach((button) =>
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";
      filterButtons.forEach((item) =>
        item.classList.toggle("is-active", item === button),
      );
      projectCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-filtered", !show);
        card.setAttribute("aria-hidden", String(!show));
      });
      playTone(540, 0.04, "triangle", 0.018);
    }),
  );

  // Three.js scene: kinetic orbit rings, floating particles and lime light.
  const canvas = $("#hero-canvas");
  if (canvas && window.THREE && !reduceMotion) {
    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0, 10);
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
      });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
      const group = new THREE.Group();
      scene.add(group);
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x9fbd28,
        transparent: true,
        opacity: 0.5,
        wireframe: true,
      });
      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(3.35, 0.012, 8, 180),
        ringMaterial,
      );
      ringA.rotation.x = 1.08;
      ringA.rotation.y = 0.25;
      group.add(ringA);
      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(2.85, 0.009, 8, 160),
        new THREE.MeshBasicMaterial({
          color: 0x171815,
          transparent: true,
          opacity: 0.16,
          wireframe: true,
        }),
      );
      ringB.rotation.x = 0.7;
      ringB.rotation.y = -0.5;
      group.add(ringB);
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.18, 2),
        new THREE.MeshBasicMaterial({
          color: 0xd7ff43,
          wireframe: true,
          transparent: true,
          opacity: 0.32,
        }),
      );
      core.position.set(0.15, -0.1, -1);
      group.add(core);
      const count = 500,
        positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const radius = 2.3 + Math.random() * 3.2;
        const angle = Math.random() * Math.PI * 2;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 3;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3),
      );
      const particles = new THREE.Points(
        particleGeo,
        new THREE.PointsMaterial({
          color: 0x687f1e,
          size: 0.025,
          transparent: true,
          opacity: 0.55,
        }),
      );
      group.add(particles);
      let targetX = 0,
        targetY = 0,
        frame = 0;
      canvas.addEventListener(
        "pointermove",
        (e) => {
          const rect = canvas.getBoundingClientRect();
          targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.55;
          targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.4;
        },
        { passive: true },
      );
      function resize() {
        const rect = canvas.getBoundingClientRect();
        renderer.setSize(
          Math.max(1, rect.width),
          Math.max(1, rect.height),
          false,
        );
        camera.aspect = Math.max(1, rect.width) / Math.max(1, rect.height);
        camera.updateProjectionMatrix();
      }
      resize();
      new ResizeObserver(resize).observe(canvas);
      function render() {
        frame += 0.003;
        group.rotation.y += (targetX - group.rotation.y) * 0.025;
        group.rotation.x += (targetY - group.rotation.x) * 0.025;
        ringA.rotation.z = Math.sin(frame) * 0.12;
        ringB.rotation.z -= 0.001;
        core.rotation.x += 0.002;
        core.rotation.y -= 0.003;
        particles.rotation.y += 0.00035;
        renderer.render(scene, camera);
        requestAnimationFrame(render);
      }
      render();
    } catch (error) {
      console.warn(
        "Three.js scene unavailable; CSS visuals remain active.",
        error,
      );
    }
  }
})();
