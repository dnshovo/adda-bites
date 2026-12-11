/**
 * ADDA & BITES — Minimal Editorial Navigation & Footer
 */
window.AddaNav = (function () {
  const NAV_LINKS = [
    { href: "index.html", label: "Home" },
    { href: "menu.html", label: "Menu" },
    { href: "offers.html", label: "Offers" },
    { href: "gallery.html", label: "Gallery" },
    { href: "about.html", label: "About" },
    { href: "contact.html", label: "Contact" },
    { href: "account.html", label: "Account" }
  ];

  function currentFile() {
    const path = window.location.pathname;
    const file = path.split("/").pop();
    return file || "index.html";
  }

  function renderHeader() {
    const host = document.getElementById("site-header");
    if (!host) return;
    const active = currentFile();
    const isHeroPage = host.dataset.hero === "true";

    host.className = `site-header ${isHeroPage ? "is-transparent" : "is-solid"}`;
    host.innerHTML = `
      <div class="container nav-inner">
        <a href="index.html" class="brand-mark" aria-label="ADDA & BITES Home">
          <span class="brand-mark__monogram" aria-hidden="true">A</span>
          <span class="brand-mark__text">
            <strong>ADDA &amp; BITES</strong>
            <small>Dhaka · Kitchen</small>
          </span>
        </a>

        <nav class="nav-links" aria-label="Primary Navigation">
          ${NAV_LINKS.map(
            (l) => `<a href="${l.href}" class="nav-link ${active === l.href ? "is-active" : ""}">${l.label}</a>`
          ).join("")}
        </nav>

        <div class="nav-actions">
          <button type="button" class="cart-trigger" id="open-cart-btn" aria-label="Open shopping cart">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            <span class="cart-count" id="nav-cart-count">0</span>
          </button>
          <a href="reservation.html" class="btn btn--outline-light btn--sm nav-reserve-btn">Book a Table</a>
          <button type="button" class="hamburger-btn" id="mobile-menu-btn" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="mobile-drawer">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>

      <div class="mobile-drawer" id="mobile-drawer" hidden>
        <div class="mobile-drawer__inner">
          ${NAV_LINKS.map(
            (l) => `<a href="${l.href}" class="mobile-nav-link ${active === l.href ? "is-active" : ""}">${l.label}</a>`
          ).join("")}
          <a href="reservation.html" class="btn btn--primary btn--block" style="margin-top: 1rem;">Book a Table</a>
        </div>
      </div>
    `;

    function onScroll() {
      if (!isHeroPage) return;
      if (window.scrollY > 48) {
        host.classList.remove("is-transparent");
        host.classList.add("is-solid");
      } else {
        host.classList.add("is-transparent");
        host.classList.remove("is-solid");
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const burger = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-drawer");
    if (burger && drawer) {
      function closeDrawer() {
        drawer.hidden = true;
        burger.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
      burger.addEventListener("click", () => {
        const opening = drawer.hidden;
        drawer.hidden = !opening;
        burger.classList.toggle("is-open", opening);
        burger.setAttribute("aria-expanded", String(opening));
      });
      drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeDrawer));
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !drawer.hidden) closeDrawer();
      });
    }

    if (!document.getElementById("mobile-floating-cart")) {
      const fab = document.createElement("button");
      fab.type = "button";
      fab.id = "mobile-floating-cart";
      fab.className = "mobile-cart-fab";
      fab.hidden = true;
      fab.innerHTML = `<span>Cart</span><strong id="fab-cart-count">0</strong>`;
      fab.addEventListener("click", () => {
        if (window.AddaCart) window.AddaCart.openDrawer();
      });
      document.body.appendChild(fab);
    }
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.className = "site-footer";
    host.innerHTML = `
      <div class="container footer-grid">
        <div class="footer-brand">
          <div class="footer-logo">
            <span class="brand-mark__monogram" aria-hidden="true">A</span>
            <div>
              <strong>ADDA &amp; BITES</strong>
              <span>Good Food. Great Adda.</span>
            </div>
          </div>
          <p>An independent Dhaka dining room celebrating slow conversations, open-flame cooking, and plates meant for sharing.</p>
          <p class="footer-demo-note">University Project — ADDA &amp; BITES is a student portfolio website built for Multimedia &amp; Creative Technology.</p>
        </div>

        <div>
          <h4>Navigate</h4>
          <ul class="footer-list">
            <li><a href="index.html">Home</a></li>
            <li><a href="menu.html">Full Menu</a></li>
            <li><a href="offers.html">Offers &amp; Combos</a></li>
            <li><a href="gallery.html">Gallery</a></li>
            <li><a href="about.html">About Us</a></li>
            <li><a href="reservation.html">Book a Table</a></li>
            <li><a href="contact.html">Contact</a></li>
          </ul>
        </div>

        <div>
          <h4>Kitchen</h4>
          <ul class="footer-list">
            <li><a href="menu.html?category=burgers">Burgers</a></li>
            <li><a href="menu.html?category=pizza">Wood-Fired Pizza</a></li>
            <li><a href="menu.html?category=pasta">Artisan Pasta</a></li>
            <li><a href="menu.html?category=grill">Grill &amp; BBQ</a></li>
            <li><a href="menu.html?category=rice">Rice Bowls</a></li>
            <li><a href="menu.html?category=combos">Adda Combos</a></li>
          </ul>
        </div>

        <div>
          <h4>Banani Dining Room</h4>
          <ul class="footer-list footer-contact">
            <li>House 24, Road 11, Banani<br>Dhaka 1213</li>
            <li>+880 1700-000123</li>
            <li>hello@addaandbites.com</li>
            <li>Daily · 11:00 AM – 11:30 PM</li>
          </ul>
          <div class="footer-socials" aria-label="Social Media">
            <a href="contact.html">Instagram</a>
            <a href="contact.html">Facebook</a>
            <a href="contact.html">YouTube</a>
          </div>
        </div>
      </div>

      <div class="container footer-bottom">
        <span>&copy; ${new Date().getFullYear()} ADDA &amp; BITES</span>
        <span>University Multimedia &amp; Creative Technology Project</span>
      </div>
    `;
  }

  function init() {
    renderHeader();
    renderFooter();
  }

  return { init };
})();
