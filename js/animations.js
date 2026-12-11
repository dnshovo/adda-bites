/**
 * ADDA & BITES — Cinematic Motion Choreography (GSAP + ScrollTrigger + Lenis)
 * Respects prefers-reduced-motion and degrades gracefully if libraries are absent.
 */
window.AddaMotion = (function () {
  function init() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof window.gsap === "undefined") {
      return;
    }

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Optional Lenis smooth scrolling (desktop fine-pointer only; mobile uses native momentum scroll)
    let lenis = null;
    const isDesktopPointer = window.matchMedia("(pointer: fine) and (min-width: 768px)").matches;
    if (isDesktopPointer && typeof window.Lenis !== "undefined") {
      lenis = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });

      if (ScrollTrigger) {
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
      }
    }

    // -----------------------------------------------------------------------
    // 1. Hero Entrance Sequence (above-the-fold, non-blocking for FCP/LCP)
    //    Keep opacity: 1 on header, H1, and LCP dish image so initial paint is never hidden.
    // -----------------------------------------------------------------------
    const hero = document.querySelector(".cine-hero");
    if (hero) {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Step 1: Subtle header settle (no opacity hide)
      tl.from("#site-header", { y: -10, duration: 0.5 })
        // Step 2: Masked headline settle (no opacity hide)
        .from(
          ".cine-hero .line-inner",
          {
            yPercent: 24,
            duration: 0.75,
            stagger: 0.1
          },
          "<"
        )
        // Step 3: Main food dish subtle scale settle (LCP stays opacity: 1)
        .from(
          ".hero-stage__dish",
          {
            scale: 0.95,
            duration: 0.85,
            ease: "power2.out"
          },
          "<"
        )
        // Step 4: Individual floating ingredients
        .from(
          ".hero-ing",
          {
            scale: 0.84,
            y: 18,
            duration: 0.75,
            stagger: 0.08
          },
          "-=0.65"
        )
        // Step 5: Supporting text, actions & meta
        .from(
          ".cine-hero__fade",
          {
            y: 12,
            duration: 0.65,
            stagger: 0.07
          },
          "-=0.55"
        );
    }

    if (!ScrollTrigger) return;

    const mm = gsap.matchMedia();

    // Desktop & Tablet rich scroll choreography
    mm.add("(min-width: 768px)", () => {
      // Hero subtle scroll depth
      if (hero) {
        gsap.to(".hero-stage__dish", {
          y: -45,
          scrollTrigger: {
            trigger: ".cine-hero",
            start: "top top",
            end: "bottom top",
            scrub: 1
          }
        });

        gsap.to(".hero-ing--garlic-1", {
          y: -90,
          rotation: -28,
          scrollTrigger: { trigger: ".cine-hero", start: "top top", end: "bottom top", scrub: 1 }
        });
        gsap.to(".hero-ing--tomato-1", {
          y: -65,
          rotation: 24,
          scrollTrigger: { trigger: ".cine-hero", start: "top top", end: "bottom top", scrub: 1 }
        });
        gsap.to(".hero-ing--garlic-2", {
          y: -40,
          scrollTrigger: { trigger: ".cine-hero", start: "top top", end: "bottom top", scrub: 1 }
        });
        gsap.to(".hero-ing--tomato-2", {
          y: -110,
          scrollTrigger: { trigger: ".cine-hero", start: "top top", end: "bottom top", scrub: 1 }
        });
      }

      // 2. Story Section: Image & Ivory Panel from opposite directions + clip reveal
      const story = document.querySelector(".cine-story");
      if (story) {
        gsap.from(".cine-story__media", {
          x: -55,
          opacity: 0,
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: { trigger: story, start: "top 78%", once: true }
        });

        gsap.to(".cine-story__media img", {
          yPercent: -10,
          scrollTrigger: { trigger: story, start: "top bottom", end: "bottom top", scrub: 1 }
        });

        gsap.from(".cine-story__panel", {
          x: 65,
          opacity: 0,
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: { trigger: story, start: "top 75%", once: true }
        });
      }

      // 3. Artistic Menu Journey: Plate rotation + masked text reveals
      document.querySelectorAll(".dish-stage").forEach((stage, i) => {
        const plate = stage.querySelector(".dish-stage__plate");
        const content = stage.querySelector(".dish-stage__content");
        const accents = stage.querySelectorAll(".dish-stage__accent");

        if (plate) {
          gsap.fromTo(
            plate,
            { rotation: i % 2 === 0 ? -16 : 16, y: 30 },
            {
              rotation: i % 2 === 0 ? 18 : -18,
              y: -30,
              ease: "none",
              scrollTrigger: {
                trigger: stage,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.15
              }
            }
          );
        }

        if (content) {
          gsap.from(content.children, {
            y: 28,
            opacity: 0,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: { trigger: stage, start: "top 75%", once: true }
          });
        }

        accents.forEach((acc, idx) => {
          gsap.to(acc, {
            y: idx % 2 === 0 ? -45 : 40,
            rotation: idx % 2 === 0 ? 15 : -15,
            scrollTrigger: { trigger: stage, start: "top bottom", end: "bottom top", scrub: 1 }
          });
        });
      });

      // 4. Signature Ingredients: Scroll-driven assembly around central dish
      const ingSection = document.querySelector(".cine-ingredients");
      if (ingSection) {
        const offsets = [
          { sel: ".ing-orbit--1", x: -90, y: -70, r: -25 },
          { sel: ".ing-orbit--2", x: 95, y: -60, r: 22 },
          { sel: ".ing-orbit--3", x: -85, y: 75, r: 20 },
          { sel: ".ing-orbit--4", x: 90, y: 80, r: -22 }
        ];

        offsets.forEach((o) => {
          const el = ingSection.querySelector(o.sel);
          if (!el) return;
          gsap.from(el, {
            x: o.x,
            y: o.y,
            rotation: o.r,
            opacity: 0.25,
            scale: 0.82,
            ease: "none",
            scrollTrigger: {
              trigger: ".ingredients-stage",
              start: "top 85%",
              end: "center 52%",
              scrub: 1
            }
          });
        });

        gsap.from(".ingredients-stage__center", {
          scale: 0.9,
          opacity: 0.4,
          scrollTrigger: {
            trigger: ".ingredients-stage",
            start: "top 85%",
            end: "center 55%",
            scrub: 1
          }
        });
      }

      // 5. Adda Experience overlapping photo parallax
      const adda = document.querySelector(".cine-adda");
      if (adda) {
        gsap.to(".cine-adda__inset-photo", {
          y: -36,
          scrollTrigger: { trigger: adda, start: "top bottom", end: "bottom top", scrub: 1 }
        });
        gsap.from(".cine-adda__card", {
          y: 45,
          opacity: 0,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: { trigger: adda, start: "top 75%", once: true }
        });
      }

      // 6. Reservation Banner subtle parallax
      const resBanner = document.querySelector(".cine-reservation");
      if (resBanner) {
        gsap.to(".cine-reservation__bg", {
          yPercent: 10,
          scale: 1.05,
          scrollTrigger: { trigger: resBanner, start: "top bottom", end: "bottom top", scrub: 1 }
        });
      }
    });
  }

  return { init };
})();
