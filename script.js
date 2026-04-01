const nav = document.querySelector(".site-nav");
const toggle = document.querySelector(".menu-toggle");
const themeToggle = document.querySelector(".theme-toggle");
const themeLabel = document.querySelector(".theme-toggle-label");
const page = document.body.dataset.page;
const root = document.documentElement;
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const modelCards = Array.from(document.querySelectorAll(".model-card"));
const modelDetailsTitle = document.querySelector("#model-details-title");
const modelDetailsSummary = document.querySelector("#model-details-summary");
const modelDetailsDescription = document.querySelector("#model-details-description");
const modelHighlightOneLabel = document.querySelector("#model-highlight-one-label");
const modelHighlightOneValue = document.querySelector("#model-highlight-one-value");
const modelHighlightTwoLabel = document.querySelector("#model-highlight-two-label");
const modelHighlightTwoValue = document.querySelector("#model-highlight-two-value");
const modelHighlightThreeLabel = document.querySelector("#model-highlight-three-label");
const modelHighlightThreeValue = document.querySelector("#model-highlight-three-value");

function setTheme(theme, persist = true) {
  root.dataset.theme = theme;

  if (themeLabel) {
    themeLabel.textContent = theme === "light" ? "Light Mode" : "Dark Mode";
  }

  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(theme === "light"));
    themeToggle.setAttribute(
      "aria-label",
      theme === "light" ? "Switch to dark mode" : "Switch to light mode"
    );
  }

  if (persist) {
    try {
      localStorage.setItem("bmw-theme", theme);
    } catch (error) {
      // Ignore storage issues and keep the current theme in memory.
    }
  }
}

setTheme(root.dataset.theme || "dark", false);

const contactFields = {
  name: {
    input: document.querySelector("#name"),
    error: document.querySelector("#name-error"),
    validate(value) {
      if (!value) {
        return "Please enter your name.";
      }

      if (value.length < 2) {
        return "Name must be at least 2 characters.";
      }

      return "";
    }
  },
  email: {
    input: document.querySelector("#email"),
    error: document.querySelector("#email-error"),
    validate(value) {
      if (!value) {
        return "Please enter your email address.";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Enter a valid email address.";
      }

      return "";
    }
  },
  message: {
    input: document.querySelector("#message"),
    error: document.querySelector("#message-error"),
    validate(value) {
      if (!value) {
        return "Please enter your message.";
      }

      if (value.length < 10) {
        return "Message must be at least 10 characters.";
      }

      return "";
    }
  }
};

function setFieldState(field, message) {
  if (!field?.input || !field?.error) {
    return;
  }

  const hasError = Boolean(message);
  field.input.classList.toggle("is-invalid", hasError);
  field.input.classList.toggle("is-valid", !hasError && field.input.value.trim().length > 0);
  field.input.setAttribute("aria-invalid", String(hasError));
  field.error.textContent = message;
}

function validateContactField(fieldName) {
  const field = contactFields[fieldName];

  if (!field?.input) {
    return true;
  }

  const message = field.validate(field.input.value.trim());
  setFieldState(field, message);
  return !message;
}

function setFormStatus(message, type = "") {
  if (!formStatus) {
    return;
  }

  formStatus.textContent = message;
  formStatus.classList.remove("is-success", "is-error");

  if (type) {
    formStatus.classList.add(`is-${type}`);
  }
}

function resetContactFormState() {
  Object.values(contactFields).forEach((field) => {
    if (!field?.input || !field?.error) {
      return;
    }

    field.input.classList.remove("is-invalid", "is-valid");
    field.input.removeAttribute("aria-invalid");
    field.input.dataset.touched = "false";
    field.error.textContent = "";
  });
}

function updateModelDetails(card) {
  if (
    !card ||
    !modelDetailsTitle ||
    !modelDetailsSummary ||
    !modelDetailsDescription ||
    !modelHighlightOneLabel ||
    !modelHighlightOneValue ||
    !modelHighlightTwoLabel ||
    !modelHighlightTwoValue ||
    !modelHighlightThreeLabel ||
    !modelHighlightThreeValue
  ) {
    return;
  }

  modelDetailsTitle.textContent = card.dataset.modelName || "";
  modelDetailsSummary.textContent = card.dataset.modelSummary || "";
  modelDetailsDescription.textContent = card.dataset.modelDescription || "";
  modelHighlightOneLabel.textContent = card.dataset.modelHighlightOneLabel || "";
  modelHighlightOneValue.textContent = card.dataset.modelHighlightOneValue || "";
  modelHighlightTwoLabel.textContent = card.dataset.modelHighlightTwoLabel || "";
  modelHighlightTwoValue.textContent = card.dataset.modelHighlightTwoValue || "";
  modelHighlightThreeLabel.textContent = card.dataset.modelHighlightThreeLabel || "";
  modelHighlightThreeValue.textContent = card.dataset.modelHighlightThreeValue || "";
}

function selectModelCard(card) {
  if (!card) {
    return;
  }

  modelCards.forEach((item) => {
    const isSelected = item === card;
    item.classList.toggle("is-selected", isSelected);
    item.setAttribute("aria-pressed", String(isSelected));
  });

  updateModelDetails(card);
}

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    nav.classList.toggle("is-open");
  });
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
  });
}

if (page === "contact" && contactForm) {
  Object.entries(contactFields).forEach(([fieldName, field]) => {
    if (!field?.input) {
      return;
    }

    field.input.dataset.touched = "false";

    field.input.addEventListener("blur", () => {
      field.input.dataset.touched = "true";
      validateContactField(fieldName);
    });

    field.input.addEventListener("input", () => {
      if (field.input.dataset.touched === "true") {
        validateContactField(fieldName);
      }

      if (formStatus?.classList.contains("is-success")) {
        setFormStatus("");
      }
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const isFormValid = Object.keys(contactFields).every((fieldName) => {
      const field = contactFields[fieldName];

      if (field?.input) {
        field.input.dataset.touched = "true";
      }

      return validateContactField(fieldName);
    });

    if (!isFormValid) {
      setFormStatus("Please fix the highlighted fields before sending your inquiry.", "error");
      return;
    }

    setFormStatus("Inquiry sent successfully. We will be in touch soon.", "success");
    contactForm.reset();
    resetContactFormState();
  });
}

if (page === "models" && modelCards.length) {
  modelCards.forEach((card) => {
    card.addEventListener("click", () => {
      selectModelCard(card);
    });

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectModelCard(card);
      }
    });
  });

  selectModelCard(modelCards.find((card) => card.classList.contains("is-selected")) || modelCards[0]);
}

document.querySelectorAll(".site-nav a").forEach((link) => {
  const href = link.getAttribute("href");

  if (
    (page === "home" && href === "index.html") ||
    (page === "models" && href === "models.html") ||
    (page === "innovation" && href === "innovation.html") ||
    (page === "heritage" && href === "heritage.html") ||
    (page === "contact" && href === "contact.html")
  ) {
    link.classList.add("is-active");
  }

  link.addEventListener("click", () => {
    if (nav && toggle) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
});
