// ============================================================
//  JWHITE — main.js
//  All interactive behavior for the website.
// ============================================================


// ------------------------------------------------------------
//  1. WAIT FOR DOM
//     Everything runs after the HTML is fully loaded.
// ------------------------------------------------------------
document.addEventListener('DOMContentLoaded', function () {


  // ----------------------------------------------------------
  //  2. STICKY NAV SHADOW
  //     Adds a shadow to the nav once the user scrolls down.
  // ----------------------------------------------------------
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });


  // ----------------------------------------------------------
  //  3. MOBILE HAMBURGER MENU
  //     Opens and closes the slide-in drawer on small screens.
  // ----------------------------------------------------------
  const hamburger    = document.getElementById('hamburger');
  const mobileNav    = document.getElementById('mobileNav');
  const mobileClose  = document.getElementById('mobileNavClose');
  const mobileLinks  = document.querySelectorAll('.mobile-nav-link');

  const backdrop = document.getElementById('mobileNavBackdrop');
  const mobileViewport = window.matchMedia('(max-width: 768px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  hamburger.addEventListener('click', function () {
    mobileNav.inert = false;
    mobileNav.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileNav.classList.add('open');
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
    mobileClose.focus();
  });

  mobileClose.addEventListener('click', () => closeMobileNav(true));
  backdrop.addEventListener('click', () => closeMobileNav(true));
  mobileLinks.forEach(link => link.addEventListener('click', () => closeMobileNav(false)));
  mobileViewport.addEventListener('change', e => { if (!e.matches) closeMobileNav(false); });
  document.addEventListener('keydown', function (e) {
    if (!mobileNav.classList.contains('open')) return;
    if (e.key === 'Escape') closeMobileNav(true);
    if (e.key === 'Tab') {
      const focusable = [mobileClose, ...mobileLinks];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  function closeMobileNav(restoreFocus) {
    if (mobileNav.contains(document.activeElement)) {
      if (restoreFocus && mobileViewport.matches) hamburger.focus();
      else document.activeElement.blur();
    }
    mobileNav.classList.remove('open');
    backdrop.classList.remove('open');
    mobileNav.inert = true;
    mobileNav.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  // ----------------------------------------------------------
  //  4. SMOOTH SCROLL FOR NAV LINKS
  //     Scrolls to the section with a small offset so the
  //     sticky nav doesn't cover the section heading.
  // ----------------------------------------------------------
  const allNavLinks = document.querySelectorAll('a[href^="#"]');

  allNavLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      const target   = document.querySelector(targetId);

      if (target) {
        e.preventDefault();
        const navHeight = navbar.offsetHeight;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;

        window.scrollTo({ top: targetTop, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      }
    });
  });


  // ----------------------------------------------------------
  //  5. CONTACT FORM SUBMISSION
  //     Prevents the default page reload and shows a success
  //     message instead. Replace this with a real backend
  //     (e.g. Formspree, EmailJS) when going live.
  // ----------------------------------------------------------
  const contactForm   = document.getElementById('contactForm');
  const formSuccess   = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault(); // stop page from reloading

      // Basic validation: check both fields have content
      const name    = contactForm.querySelector('input[name="name"]').value.trim();
      const contact = contactForm.querySelector('input[name="contact"]').value.trim();

      if (!name || !contact) {
        alert('Please fill in both fields before sending.');
        return;
      }

      // Hide the form and show success message
      formSuccess.classList.add('visible');

      // --- TO CONNECT A REAL EMAIL SERVICE ---
      // Option A — Formspree (free, no backend needed):
      //   1. Go to https://formspree.io and create a form.
      //   2. Change the <form> action to your Formspree URL:
      //      <form action="https://formspree.io/f/YOUR_ID" method="POST">
      //   3. Remove the e.preventDefault() and JS handler above.
      //
      // Option B — EmailJS (send email directly from JS):
      //   1. Sign up at https://emailjs.com
      //   2. npm install @emailjs/browser  or use their CDN script
      //   3. Call emailjs.send(serviceId, templateId, { name, contact })
    });
  }


  // ----------------------------------------------------------
  //  6. SCROLL REVEAL ANIMATION
  //     Fades in cards and sections as they enter the viewport.
  //     Uses the IntersectionObserver API — no libraries needed.
  // ----------------------------------------------------------
  const revealElements = document.querySelectorAll(
    '.menu-card, .catering-card, .stat-box, .section-title'
  );

  // Reveal once using CSS classes, without overriding hover transforms.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('reveal-pending');
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px 16px 0px' });
    revealElements.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('reveal-pending');
      observer.observe(el);
    });
  }

  // ----------------------------------------------------------
  //  7. ACTIVE NAV LINK HIGHLIGHT
  //     Highlights the nav link for the section currently
  //     in view as the user scrolls down the page.
  // ----------------------------------------------------------
  const sections  = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a, .mobile-nav-link');

  window.addEventListener('scroll', function () {
    let currentSection = '';

    sections.forEach(function (section) {
      const sectionTop = section.offsetTop - navbar.offsetHeight - 40;
      if (window.scrollY >= sectionTop) {
        currentSection = section.getAttribute('id');
      }
    });

    navAnchors.forEach(function (anchor) {
      const active = anchor.getAttribute('href') === '#' + currentSection;
      anchor.classList.toggle('active', active);
      if (active) anchor.setAttribute('aria-current', 'location');
      else anchor.removeAttribute('aria-current');
    });
  });

}); // end DOMContentLoaded
