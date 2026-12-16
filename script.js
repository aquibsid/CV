"use strict";

/* Mark JavaScript as available */
document.documentElement.classList.add("js-ready");

/*
 * All interactive wiring runs only after the DOM exists.
 * Root-cause fix: when this script is inlined into <head> for the
 * standalone preview, the defer attribute is lost and the script used
 * to run before any buttons were parsed, so language/nav/copy
 * listeners were attached to an empty NodeList and Arabic (and every
 * other button) appeared dead in the preview.
 */
function initSite() {


const navToggle = document.getElementById("navToggle");
const siteNav = document.getElementById("siteNav");
const siteHeader = document.getElementById("siteHeader");
const languageButtons = document.querySelectorAll(".lang-btn");
const translatableElements = document.querySelectorAll("[data-en][data-ar]");
const currentYear = document.getElementById("currentYear");

/* Footer year */
if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

/* Mobile navigation */
function closeNavigation() {
  if (!siteNav || !navToggle) return;

  siteNav.classList.remove("open");
  navToggle.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open navigation");
  document.body.classList.remove("nav-open");
}

function openNavigation() {
  if (!siteNav || !navToggle) return;

  siteNav.classList.add("open");
  navToggle.classList.add("open");
  navToggle.setAttribute("aria-expanded", "true");
  navToggle.setAttribute("aria-label", "Close navigation");
  document.body.classList.add("nav-open");
}

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    if (siteNav.classList.contains("open")) {
      closeNavigation();
    } else {
      openNavigation();
    }
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNavigation();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      siteNav.classList.contains("open") &&
      !siteNav.contains(event.target) &&
      !navToggle.contains(event.target)
    ) {
      closeNavigation();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) {
      closeNavigation();
    }
  });
}

/* Header scroll effect */
function updateHeader() {
  if (siteHeader) {
    siteHeader.classList.toggle("scrolled", window.scrollY > 20);
  }
}

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

/* Active navigation link */
const navLinks = document.querySelectorAll('.site-nav > a[href^="#"]');
const sections = document.querySelectorAll("main section[id]");

if (
  "IntersectionObserver" in window &&
  sections.length &&
  navLinks.length
) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => {
          link.classList.remove("active");
        });

        const activeLink = document.querySelector(
          `.site-nav > a[href="#${entry.target.id}"]`
        );

        if (activeLink) {
          activeLink.classList.add("active");
        }
      });
    },
    {
      rootMargin: "-25% 0px -65% 0px"
    }
  );

  sections.forEach((section) => {
    sectionObserver.observe(section);
  });
}

/* English / Arabic language system */
function setLanguage(language) {
  const isArabic = language === "ar";
  const selectedAttribute = isArabic ? "data-ar" : "data-en";

  translatableElements.forEach((element) => {
    const translatedText = element.getAttribute(selectedAttribute);

    if (translatedText === null) return;

    /*
     * Replace text without deleting nested elements.
     * Elements containing nested markup are updated through
     * their first non-empty text node.
     */
    if (element.children.length > 0) {
      const textNode = Array.from(element.childNodes).find(
        (node) =>
          node.nodeType === Node.TEXT_NODE &&
          node.textContent.trim()
      );

      if (textNode) {
        textNode.textContent = translatedText;
      } else {
        element.setAttribute("aria-label", translatedText);
      }
    } else {
      element.textContent = translatedText;
    }
  });

  document.documentElement.lang = isArabic ? "ar" : "en";
  document.documentElement.dir = isArabic ? "rtl" : "ltr";

  languageButtons.forEach((button) => {
    const active = button.getAttribute("data-lang") === language;

    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  try {
    localStorage.setItem("aquib-language", language);
  } catch (error) {
    /* Language switching still works if storage is unavailable. */
  }

  if (typeof updateThemeButton === "function") {
    updateThemeButton();
  }
}

languageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const language = button.getAttribute("data-lang");

    if (language === "en" || language === "ar") {
      setLanguage(language);
    }
  });
});

/* Restore saved language, defaulting to English */
let savedLanguage = "en";

try {
  const storedLanguage = localStorage.getItem("aquib-language");

  if (storedLanguage === "en" || storedLanguage === "ar") {
    savedLanguage = storedLanguage;
  }
} catch (error) {
  /* Default to English if storage is unavailable. */
}

setLanguage(savedLanguage);

/* Dark / light theme toggle (default: Light Corporate) */
const themeToggle = document.getElementById("themeToggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function updateThemeButton() {
  const themeToggle = document.getElementById("themeToggle");
  if (!themeToggle) return;
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const isArabic = document.documentElement.lang === "ar";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isArabic
      ? (isDark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الليلي")
      : (isDark ? "Switch to light mode" : "Switch to dark mode")
  );
  themeToggle.setAttribute("title", isArabic ? "المظهر" : (isDark ? "Light mode" : "Dark mode"));
}

function setTheme(theme, save) {
  const isDark = theme === "dark";
  if (isDark) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  if (themeMeta) {
    themeMeta.setAttribute("content", isDark ? "#0b1220" : "#f8fafc");
  }
  if (save) {
    try {
      localStorage.setItem("aquib-theme", isDark ? "dark" : "light");
    } catch (error) {
      /* Theme still switches for this session. */
    }
  }
  updateThemeButton();
}

/* Sync button/meta with the theme applied by the early head script */
setTheme(
  document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light",
  false
);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    setTheme(isDark ? "light" : "dark", true);
  });
}


/* Company logo fallback */
function enableLogoFallback(imageSelector, fallbackSelector) {
  document.querySelectorAll(imageSelector).forEach((image) => {
    const container = image.closest("a") || image.parentElement;
    const fallback = container
      ? container.querySelector(fallbackSelector)
      : null;

    function showFallback() {
      image.hidden = true;

      if (fallback) {
        fallback.hidden = false;
      }
    }

    image.addEventListener("error", showFallback);

    /*
     * Handle an image that failed before this script attached
     * its event listener, without hiding an unloaded lazy image.
     */
    if (
      image.complete &&
      image.currentSrc &&
      image.naturalWidth === 0
    ) {
      showFallback();
    }
  });
}

enableLogoFallback(".logo-tile img", ".logo-fallback");

enableLogoFallback(
  ".experience-company-logo",
  ".experience-logo-fallback"
);

/* Copy credential IDs */
async function copyTextToClipboard(value) {
  /* Preferred method on HTTPS and supported browsers */
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch (error) {
      /* Continue to the fallback. */
    }
  }

  /* Fallback for browsers without Clipboard API support */
  const textarea = document.createElement("textarea");

  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.setAttribute("aria-hidden", "true");

  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "-9999px";
  textarea.style.width = "1px";
  textarea.style.height = "1px";
  textarea.style.opacity = "0";

  document.body.appendChild(textarea);

  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, textarea.value.length);

  let copied = false;

  try {
    copied = document.execCommand("copy");
  } catch (error) {
    copied = false;
  } finally {
    textarea.remove();
  }

  return copied;
}

document.addEventListener("click", async (event) => {
  const target = event.target;

  if (!(target instanceof Element)) return;

  const button = target.closest(".copy-credential");

  if (!button || button.disabled) return;

  const value = button.dataset.copyValue;

  if (!value) {
    button.textContent = "No ID available";
    return;
  }

  const isArabic = document.documentElement.lang === "ar";
  const originalText = isArabic
    ? button.dataset.ar || "نسخ"
    : button.dataset.en || "Copy";
  button.disabled = true;
  button.setAttribute("aria-live", "polite");

  try {
    const copied = await copyTextToClipboard(value);

    if (copied) {
      button.textContent = isArabic ? "تم النسخ ✓" : "Copied ✓";
      button.classList.add("copied");
      button.setAttribute(
        "title",
        "Credential ID copied to clipboard"
      );
    } else {
      button.textContent = isArabic ? "تعذر النسخ" : "Copy unavailable";
      button.setAttribute(
        "title",
        "Copy failed. Please select and copy the credential ID manually."
      );
    }
  } catch (error) {
    button.textContent = isArabic ? "تعذر النسخ" : "Copy unavailable";
    button.setAttribute(
      "title",
      "Copy failed. Please copy the credential ID manually."
    );
  }

  window.setTimeout(() => {
    button.textContent =
      document.documentElement.lang === "ar"
        ? button.dataset.ar || originalText
        : button.dataset.en || originalText;
    button.classList.remove("copied");
    button.disabled = false;
    button.removeAttribute("title");
  }, 2200);
});

/* Smooth internal navigation */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");

    if (!targetId || targetId === "#") return;

    const target = document.querySelector(targetId);

    if (!target) return;

    event.preventDefault();

    history.replaceState(null, "", targetId);

    target.scrollIntoView({
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "auto"
        : "smooth",
      block: "start"
    });
  });
});


/* Scroll-reveal animations (progressive enhancement:
   content stays visible if JS or IntersectionObserver is unavailable) */
(function initReveal() {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const revealTargets = document.querySelectorAll(
    ".hero-content, .profile-card, .section-heading, " +
      ".experience-card, .logo-tile, .capability-card, " +
      ".education-card, .credentials, .certification-card, " +
      ".contact-item, .about-content"
  );

  if (reduceMotion || !("IntersectionObserver" in window)) {
    return; /* Leave everything visible, no animation. */
  }

  revealTargets.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.setProperty(
      "--reveal-delay",
      `${Math.min(index % 4, 3) * 70}ms`
    );
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );

  revealTargets.forEach((element) => revealObserver.observe(element));

  /* Safety net: never leave content hidden. */
  window.setTimeout(() => {
    revealTargets.forEach((element) =>
      element.classList.add("visible")
    );
  }, 4000);
})();

/* Back-to-top button */
const backToTop = document.getElementById("backToTop");

if (backToTop) {
  const toggleBackToTop = () => {
    backToTop.classList.toggle("show", window.scrollY > 600);
  };

  window.addEventListener("scroll", toggleBackToTop, {
    passive: true
  });
  toggleBackToTop();

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "auto"
        : "smooth"
    });
  });
}

}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSite, { once: true });
} else {
  initSite();
}
