const header = document.querySelector(".site-header");

if (header) {
  const menuButton = header.querySelector(".menu-toggle");
  const menuLabel = menuButton.querySelector(".menu-label");
  const navigation = header.querySelector(".site-nav");
  const mobile = window.matchMedia("(max-width: 740px)");

  function setMenuOpen(open) {
    header.toggleAttribute("data-menu-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuLabel.textContent = open ? "Close" : "Menu";
  }

  menuButton.addEventListener("click", () => {
    setMenuOpen(!header.hasAttribute("data-menu-open"));
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenuOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !header.hasAttribute("data-menu-open")) return;
    setMenuOpen(false);
    menuButton.focus();
  });

  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) setMenuOpen(false);
  });

  mobile.addEventListener("change", () => setMenuOpen(false));
  header.setAttribute("data-menu-ready", "");
  menuButton.hidden = false;
}

const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

if (motion.matches && "IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px 32px", threshold: 0.08 });

  document.querySelectorAll("[data-reveal]").forEach((element) => reveal.observe(element));
}

const hero = document.querySelector(".hero");

if (hero) {
  const parallax = window.matchMedia("(min-width: 850px) and (prefers-reduced-motion: no-preference)");
  let frame = 0;

  function updateHeroOffset() {
    const offset = Math.min(34, Math.max(0, window.scrollY) * 0.075);
    hero.style.setProperty("--hero-offset", `${offset}px`);
    frame = 0;
  }

  function onScroll() {
    if (!frame) frame = requestAnimationFrame(updateHeroOffset);
  }

  function syncParallax() {
    if (parallax.matches) {
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      return;
    }

    window.removeEventListener("scroll", onScroll);
    cancelAnimationFrame(frame);
    frame = 0;
    hero.style.removeProperty("--hero-offset");
  }

  parallax.addEventListener("change", syncParallax);
  syncParallax();
}

const enquiryForm = document.querySelector("#enquiry-form");

if (enquiryForm) {
  const draft = document.querySelector("#enquiry-draft");
  const draftText = document.querySelector("#draft-text");
  const copyButton = document.querySelector("#copy-enquiry");
  const status = document.querySelector("#enquiry-status");
  const nameField = enquiryForm.elements.namedItem("name");
  const detailsField = enquiryForm.elements.namedItem("details");

  enquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();

    nameField.setCustomValidity(nameField.value.trim() ? "" : "Please enter your name.");
    detailsField.setCustomValidity(detailsField.value.trim() ? "" : "Please tell us about your project.");
    if (!enquiryForm.reportValidity()) return;

    const fields = new FormData(enquiryForm);
    const value = (key) => fields.get(key).trim();
    const lines = [
      "Project enquiry for SOSOSHA",
      "",
      `Name: ${value("name")}`,
      `Email: ${value("email")}`,
      `Company / Brand: ${value("company") || "—"}`,
      `Type of project: ${value("project-type")}`,
      `Estimated budget: ${value("budget") || "—"}`,
      "",
      "Project details",
      value("details")
    ];

    draftText.value = lines.join("\n");
    draft.hidden = false;
    status.textContent = "Your enquiry is ready to copy.";
    draftText.focus();
  });

  enquiryForm.addEventListener("input", (event) => {
    event.target.setCustomValidity("");
    if (draft.hidden) return;
    draft.hidden = true;
    draftText.value = "";
    status.textContent = "";
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(draftText.value);
      status.textContent = "Enquiry copied. You can now paste it into your message.";
    } catch {
      draftText.focus();
      draftText.select();
      status.textContent = "The draft is selected so you can copy it manually.";
    }
  });

  document.querySelector('a[href="#enquiry"]').addEventListener("click", () => {
    requestAnimationFrame(() => nameField.focus({ preventScroll: true }));
  });

  enquiryForm.hidden = false;
}
