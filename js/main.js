/**
 * ADDA & BITES — Main Entry & Homepage Controller
 */
document.addEventListener("DOMContentLoaded", async () => {
  if (window.AddaNav) window.AddaNav.init();
  if (window.AddaCart) window.AddaCart.init();
  if (window.AddaFoodModal) window.AddaFoodModal.bindDelegation();
  if (window.AddaUI) window.AddaUI.initScrollReveal();

  // Initialize GSAP / ScrollTrigger / Lenis choreography
  if (window.AddaMotion) window.AddaMotion.init();

  // Demo Testimonial Carousel
  const track = document.getElementById("testimonial-track");
  if (track) {
    const slides = Array.from(track.querySelectorAll(".testimonial-slide"));
    let idx = 0;
    const prevBtn = document.getElementById("testimonial-prev");
    const nextBtn = document.getElementById("testimonial-next");

    function showSlide(nextIdx) {
      idx = (nextIdx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
    }
    if (prevBtn) prevBtn.addEventListener("click", () => showSlide(idx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showSlide(idx + 1));
  }
});
