import "./styles.css";
import { SITE } from "./site.js";
import { FORMS_WEBHOOK_URL, SITE_KEY } from "./forms-config.js";
import { renderFill } from "./markup.js";

const pageLoadedAt = performance.now();
let warnedPlaceholder = false;

function cellMarkup(count) {
  const total = Number(count) || 0;
  let html = "";
  for (let i = 0; i < total; i += 1) {
    html += i === total - 1 ? '<i class="lit on"></i>' : '<i class="lit"></i>';
  }
  return html;
}

document.querySelectorAll("[data-fill]").forEach((node) => {
  const html = renderFill(node.dataset.fill);
  if (html === null) return;
  node.innerHTML = html;
});

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const panel = document.querySelector(".nav-panel");

function setMenu(open) {
  if (!header || !toggle || !panel) return;
  header.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  panel.hidden = !open;
  document.body.classList.toggle("nav-lock", open);
}

toggle?.addEventListener("click", () => {
  setMenu(!header.classList.contains("is-open"));
});

panel?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 1080) setMenu(false);
});

const onScroll = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 8);
};
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const year = String(new Date().getFullYear());
document.querySelectorAll("[data-year]").forEach((node) => {
  node.textContent = year;
});

document.querySelectorAll(".run").forEach((run) => {
  const count = Number(SITE.varieties) || 0;
  if (run.children.length !== count) {
    run.innerHTML = cellMarkup(count);
    run.style.setProperty("--n", String(count));
  }
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sweep = document.querySelector('[data-run="sweep"]');
if (sweep && !reduceMotion) {
  const cells = [...sweep.querySelectorAll("i")];
  let played = false;
  const start = () => {
    if (played) return;
    played = true;
    cells.forEach((cell) => cell.classList.remove("lit", "on"));
    cells.forEach((cell, index) => {
      window.setTimeout(() => {
        cell.classList.add("lit");
        cells.forEach((other) => other.classList.remove("on"));
        cell.classList.add("on");
      }, index * 50);
    });
  };
  if ("IntersectionObserver" in window) {
    const watcher = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        start();
        watcher.disconnect();
      }
    }, { threshold: 0.4 });
    watcher.observe(sweep);
  }
}

const BOOK_SUCCESS = `Thanks, your enquiry is in. We'll get back to you about your show. If the dates are close, give us a call on <a href="tel:${SITE.phone.tel}">${SITE.phone.display}</a>, ${SITE.phone.hours}.`;
const BOOK_ERROR = `That didn't send. Email us at ${SITE.email} or call <a href="tel:${SITE.phone.tel}">${SITE.phone.display}</a>.`;
const CONTACT_SUCCESS = `Thanks, it's in. We'll get back to you soon. If it's urgent, call <a href="tel:${SITE.phone.tel}">${SITE.phone.display}</a>, ${SITE.phone.hours}.`;
const CONTACT_ERROR = `That didn't send. Email us at ${SITE.email} or call <a href="tel:${SITE.phone.tel}">${SITE.phone.display}</a>.`;

function fieldError(input, message) {
  const field = input.closest(".field, .radios, .not-show") || input.parentElement;
  let note = field.querySelector(".field-error");
  if (!message) {
    input.removeAttribute("aria-invalid");
    if (note) note.hidden = true;
    return true;
  }
  if (!note) {
    note = document.createElement("p");
    note.className = "field-error";
    field.append(note);
  }
  note.hidden = false;
  note.textContent = message;
  input.setAttribute("aria-invalid", "true");
  if (!input.hasAttribute("aria-describedby")) {
    const id = input.id ? `${input.id}-error` : "";
    if (id) {
      note.id = id;
      input.setAttribute("aria-describedby", id);
    }
  }
  return false;
}

function validate(form) {
  let ok = true;
  let first = null;
  const mark = (input, message) => {
    const good = fieldError(input, message);
    if (!good && !first) first = input;
    if (!good) ok = false;
  };

  form.querySelectorAll("[required]").forEach((input) => {
    if (input.type === "radio" || input.type === "checkbox") return;
    const value = input.value.trim();
    if (!value) mark(input, "Please fill this in.");
    else mark(input, "");
  });

  const email = form.querySelector('[name="email"]');
  if (email && email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    mark(email, "That email doesn't look right. Check it and try again.");
  }

  const phone = form.querySelector('[name="phone"]');
  if (phone && phone.value.trim()) {
    const digits = phone.value.replace(/\D/g, "");
    if (digits.length < 8) mark(phone, "Please add a phone number we can call.");
  }

  if (first) first.focus();
  return ok;
}

function showStatus(form, kind) {
  const status = form.querySelector("[data-status]");
  if (!status) return;
  const book = form.dataset.form === "book";
  const message = kind === "success"
    ? (book ? BOOK_SUCCESS : CONTACT_SUCCESS)
    : (book ? BOOK_ERROR : CONTACT_ERROR);
  status.hidden = false;
  status.classList.toggle("is-error", kind === "error");
  status.classList.toggle("is-success", kind === "success");
  status.innerHTML = message;
  if (kind === "success") form.querySelector(".form-fields")?.setAttribute("hidden", "");
  status.focus?.();
}

function clean(value) {
  return String(value || "").replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f]/g, "").trim().slice(0, 2000);
}

function formPayload(form) {
  const value = (name) => clean(form.elements.namedItem(name)?.value);
  const book = form.dataset.form === "book";
  const reply = value("reply");
  const details = [];
  if (book) {
    ["organisation", "event_name", "event_dates", "town", "site_size"].forEach((name) => {
      const input = form.elements.namedItem(name);
      const fieldValue = clean(input.value);
      if (fieldValue) details.push(`${input.labels[0].textContent.trim()}: ${fieldValue}`);
    });
    const power = form.querySelector('[name="power"]:checked');
    if (power) details.push(`${power.closest("fieldset").querySelector("legend").textContent.trim()}: ${power.closest("label").textContent.trim()}`);
    const notShow = form.elements.namedItem("not_show");
    if (notShow.checked) details.push(`${notShow.closest("label").textContent.trim()}: Yes`);
  }
  const submitted = new Date();
  const localParts = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Sydney",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(submitted);
  const local = Object.fromEntries(localParts.map(({ type, value }) => [type, value]));
  const submittedLocal = `${local.day} ${local.month} ${local.year}, ${local.hour}:${local.minute}${local.dayPeriod.toLowerCase()}`;
  return Object.fromEntries(Object.entries({
    site_key: SITE_KEY,
    form_name: form.dataset.form,
    enquiry_type: book ? "Show booking enquiry" : "Website message",
    page_url: location.href,
    submitted_at: submitted.toISOString(),
    submitted_local: submittedLocal,
    visitor_name: value("name"),
    visitor_email: book ? value("email") : (reply.includes("@") ? reply : ""),
    visitor_phone: book ? value("phone") : (reply.includes("@") ? "" : reply),
    visitor_message: value("message"),
    visitor_details: details.join("\n"),
  }).map(([key, item]) => [key, clean(item)]));
}

document.querySelectorAll("form[data-form]").forEach((form) => {
  let sending = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !validate(form)) return;
    if (FORMS_WEBHOOK_URL.includes("REPLACE_WITH")) {
      if (!warnedPlaceholder) {
        console.warn("Forms webhook URL has not been configured.");
        warnedPlaceholder = true;
      }
      showStatus(form, "error");
      return;
    }
    if (form.elements.namedItem("company_website")?.value || performance.now() - pageLoadedAt < 3000) {
      showStatus(form, "success");
      return;
    }
    sending = true;
    const button = form.querySelector('[type="submit"]');
    if (button) button.disabled = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(FORMS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formPayload(form)),
        signal: controller.signal,
      });
      showStatus(form, response.ok ? "success" : "error");
    } catch {
      showStatus(form, "error");
    } finally {
      window.clearTimeout(timeout);
      sending = false;
      if (button) button.disabled = false;
    }
  });
});

// Keep content visible without JavaScript. Animate only as each stop enters view.
if (!reduceMotion && 'IntersectionObserver' in window) {
  const steps = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      steps.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.visit-path li').forEach((step, index) => {
    step.style.setProperty('--delay', `${(index % 5) * 70}ms`);
    steps.observe(step);
  });
}
