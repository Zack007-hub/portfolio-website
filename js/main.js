const siteHeader = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav__toggle");
const navMenu = document.querySelector("#nav-menu");
const navLinks = document.querySelectorAll(".nav__link");
const sections = document.querySelectorAll("main section[id]");

/**
 * Close the mobile navigation menu and reset its ARIA state.
 */
function closeMobileMenu() {
  if (!navMenu || !navToggle) return;
  navMenu.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
}

/**
 * Highlight the nav link matching the given section hash (e.g. "#hero").
 */
function setActiveNavLink(targetHash) {
  navLinks.forEach((link) => {
    const isMatch = link.getAttribute("href") === targetHash;
    link.classList.toggle("is-active", isMatch);
  });
}

// 1. Mobile menu toggle
if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Close mobile menu when clicking anywhere outside the menu or toggle button
  document.addEventListener("click", (event) => {
    if (!navMenu.classList.contains("is-open")) return;
    if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
      closeMobileMenu();
    }
  });

  // Close mobile menu when pressing Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
      closeMobileMenu();
      navToggle.focus();
    }
  });
}

// 2. Active link feedback & auto-close mobile menu on click
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const targetHash = link.getAttribute("href");
    if (targetHash) {
      setActiveNavLink(targetHash);
    }
    closeMobileMenu();
  });
});

const isAtPageTop = () => window.scrollY <= 20;
const isAtPageBottom = () =>
  window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

// 3. Header depth effect and top/bottom active-link boundaries on scroll
const handleScroll = () => {
  if (siteHeader) {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 20);
  }
  if (sections.length > 0) {
    if (isAtPageTop()) {
      setActiveNavLink(`#${sections[0].id}`);
    } else if (isAtPageBottom()) {
      setActiveNavLink(`#${sections[sections.length - 1].id}`);
    }
  }
};

window.addEventListener("scroll", handleScroll, { passive: true });
handleScroll();

// 4. Highlight active nav link based on the visible section
if (sections.length > 0 && "IntersectionObserver" in window) {
  setActiveNavLink(`#${sections[0].id}`);

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      if (isAtPageTop() || isAtPageBottom()) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNavLink(`#${entry.target.id}`);
        }
      });
    },
    {
      rootMargin: "-40% 0px -55% 0px",
    }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

// 5. Toggle placeholder project card details
const projectButtons = document.querySelectorAll(".project-card__btn");

projectButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const detailsId = button.getAttribute("aria-controls");
    const detailsEl = detailsId ? document.getElementById(detailsId) : null;
    if (!detailsEl) return;

    const isExpanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isExpanded));
    detailsEl.hidden = isExpanded;
    button.textContent = isExpanded ? "View details" : "Hide details";
  });
});

// 6. Contact form validation and success feedback
const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");

if (contactForm && contactStatus) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const formFields = [
    {
      input: document.querySelector("#contact-name"),
      errorEl: document.querySelector("#contact-name-error"),
      validate: (value) =>
        value.trim().length >= 2
          ? ""
          : "Please enter your name (at least 2 characters).",
    },
    {
      input: document.querySelector("#contact-email"),
      errorEl: document.querySelector("#contact-email-error"),
      validate: (value) =>
        emailPattern.test(value.trim())
          ? ""
          : "Please enter a valid email address.",
    },
    {
      input: document.querySelector("#contact-message"),
      errorEl: document.querySelector("#contact-message-error"),
      validate: (value) =>
        value.trim().length >= 10
          ? ""
          : "Please enter a message (at least 10 characters).",
    },
  ];

  const validateField = ({ input, errorEl, validate }) => {
    if (!input || !errorEl) return true;
    const errorMessage = validate(input.value);
    const hasError = Boolean(errorMessage);

    input.classList.toggle("is-invalid", hasError);
    input.setAttribute("aria-invalid", String(hasError));
    errorEl.textContent = errorMessage;
    return !hasError;
  };

  formFields.forEach((field) => {
    if (!field.input) return;
    field.input.addEventListener("input", () => {
      if (field.input.classList.contains("is-invalid")) {
        validateField(field);
      }
      if (contactStatus.textContent) {
        contactStatus.textContent = "";
        contactStatus.classList.remove("is-success");
      }
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    let firstInvalidInput = null;
    let allValid = true;

    formFields.forEach((field) => {
      const isFieldValid = validateField(field);
      if (!isFieldValid) {
        allValid = false;
        if (!firstInvalidInput) {
          firstInvalidInput = field.input;
        }
      }
    });

    if (!allValid) {
      contactStatus.textContent = "";
      contactStatus.classList.remove("is-success");
      if (firstInvalidInput) firstInvalidInput.focus();
      return;
    }

    const senderName = formFields[0].input ? formFields[0].input.value.trim() : "there";
    contactStatus.textContent = `Thanks, ${senderName}! Your message has been sent successfully.`;
    contactStatus.classList.add("is-success");
    contactForm.reset();
  });
}
