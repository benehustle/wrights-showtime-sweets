import { SITE } from "./site.js";
import { SHOWS } from "./shows.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

export function todayISO(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Australia/Brisbane",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatRange(start, end) {
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  const smn = MONTHS[sm - 1];
  const emn = MONTHS[em - 1];
  if (sy === ey && sm === em) {
    if (sd === ed) return `${sd} ${smn}`;
    return `${sd} to ${ed} ${smn}`;
  }
  if (sy === ey) return `${sd} ${smn} to ${ed} ${emn}`;
  return `${sd} ${smn} ${sy} to ${ed} ${emn} ${ey}`;
}

export function splitShows(now = todayISO()) {
  const confirmed = SHOWS.filter((show) => show.confirmed);
  const upcoming = confirmed
    .filter((show) => show.end >= now)
    .sort((a, b) => a.start.localeCompare(b.start));
  const past = confirmed
    .filter((show) => show.end < now)
    .sort((a, b) => b.end.localeCompare(a.end));
  return { upcoming, past };
}

const SOCIAL_ORDER = [
  ["facebook", "Facebook"],
  ["instagram", "Instagram"],
  ["tiktok", "TikTok"],
  ["lemon8", "Lemon8"],
  ["blog", "Blog"],
];

export function safeUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.href;
  } catch {
    return "";
  }
  return "";
}

export function socialItems() {
  return SOCIAL_ORDER
    .map(([key, label]) => ({ key, label, url: safeUrl(SITE.socials[key]) }))
    .filter((item) => item.url);
}

export function pageBase() {
  if (typeof document === "undefined") return "./";
  return document.body?.dataset.base || "./";
}

export function pageHref(file) {
  const base = pageBase();
  if (!file || file === "index.html") return base === "./" ? "./" : base;
  return `${base}${file}`;
}

function phoneLink() {
  return `<a href="tel:${SITE.phone.tel}" aria-label="Call ${esc(SITE.brand)} on ${esc(SITE.phone.display)}">${esc(SITE.phone.display)}</a>`;
}

function followLinksHtml(className = "follow-links") {
  const items = socialItems();
  if (!items.length) return "";
  const links = items
    .map((item) => `<a href="${esc(item.url)}" rel="noopener noreferrer">${esc(item.label)}</a>`)
    .join("");
  return `<p class="${className}">${links}</p>`;
}

function callLine(kind) {
  if (kind === "next") {
    return `<p>Call ${phoneLink()} to ask where we'll be.</p>`;
  }
  return `<p class="follow-fallback">Call ${phoneLink()}, ${esc(SITE.phone.hours)}, and we'll tell you where we're headed.</p>`;
}

export function cellMarkup(count = SITE.varieties) {
  const total = Number(count) || 0;
  let html = "";
  for (let i = 0; i < total; i += 1) {
    html += i === total - 1 ? '<i class="lit on"></i>' : '<i class="lit"></i>';
  }
  return html;
}

function showRow(show, { recent = false } = {}) {
  const place = show.place ? `<p class="show-place">${esc(show.place)}</p>` : "";
  const hours = Array.isArray(show.hours) && show.hours.length
    ? `<ul class="hours">${show.hours.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>`
    : "";
  const spot = recent
    ? ""
    : `<p class="spot">Look for the pink and purple marquee with the yellow valance.</p>`;
  const town = show.town ? `<p class="show-town">${esc(show.town)}</p>` : "";
  return `<article class="show-row">
    <p class="show-date">${esc(formatRange(show.start, show.end))}</p>
    <div>
      <h3>${esc(show.name)}</h3>
      ${town}
      ${place}
      ${hours}
      ${spot}
    </div>
  </article>`;
}

export function renderFill(name) {
  const { upcoming, past } = splitShows();
  const links = socialItems();

  if (name === "nextup") {
    if (!upcoming.length) {
      const tail = links.length ? followLinksHtml() : callLine("next");
      return `<div class="nextup-empty"><p>Dates go up on our socials first.</p>${tail}</div>`;
    }
    const show = upcoming[0];
    const where = show.town ? `${show.name}, ${show.town}` : show.name;
    return `<div class="nextup-live"><p class="nextup-date">${esc(formatRange(show.start, show.end))}</p><div class="nextup-meta"><h3>${esc(where)}</h3><a class="text-link" href="${pageHref("shows.html")}">All dates →</a></div></div>`;
  }

  if (name === "follow") {
    if (!links.length) return callLine("follow");
    return `<p>New dates, last-minute changes and news on the second stand go up here first.</p>${followLinksHtml()}`;
  }

  if (name === "footer-social") {
    return links.length ? followLinksHtml("follow-links footer-links") : "";
  }

  if (name === "shows-upcoming") {
    if (!upcoming.length) {
      const tail = links.length
        ? followLinksHtml()
        : callLine("follow");
      return `<div class="empty-shows"><h2>Dates go up on our socials first.</h2><p>Follow along and you'll see each show as it goes up.</p>${tail}</div>`;
    }
    return `<div class="show-list">${upcoming.map((show) => showRow(show)).join("")}</div>`;
  }

  if (name === "shows-recent") {
    if (!past.length) {
      return `<p class="circuit">"From Canberra to Cairns, regional country shows to Royal exhibitions." That's the circuit we work, season after season.</p>`;
    }
    return `<p class="circuit">"From Canberra to Cairns, regional country shows to Royal exhibitions." That's the circuit, and here's where the stand has been lately.</p><div class="show-list recent">${past.map((show) => showRow(show, { recent: true })).join("")}</div>`;
  }

  if (name === "list-follow") {
    if (!links.length) return callLine("follow");
    return `<p>Or follow us and catch the next one.</p>${followLinksHtml()}`;
  }

  if (name === "vip-button") {
    const url = safeUrl(SITE.vip.signupUrl);
    if (!SITE.vip.on || !url) return "";
    return `<a class="btn btn-primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Join the VIP Lolly Club for $5 (opens our sign-up page in a new tab)">Join for $5</a>`;
  }

  if (name === "bags") {
    if (!SITE.bags.on || !SITE.bags.items?.length) {
      return `<p class="bag-line">Three bag sizes, priced on the board at the stand.</p>`;
    }
    const cols = SITE.bags.items.map((item) => {
      const price = item.price ? `<p class="bag-price">$${esc(item.price)}</p>` : "";
      const weight = item.weight ? `<p>${esc(item.weight)}</p>` : "";
      return `<div class="bag-col"><h3>${esc(item.name || "")}</h3>${weight}${price}</div>`;
    }).join("");
    return `<div class="bag-grid">${cols}</div><p class="bag-note">Prices can change by event. Check the board at the stand.</p>`;
  }

  if (name === "blog-story") {
    const url = safeUrl(SITE.socials.blogStory);
    if (!url) return "";
    return `<p><a class="text-link" href="${esc(url)}" rel="noopener noreferrer">Read the full story on our blog →</a></p>`;
  }

  return null;
}

export function needsLiveRender() {
  const { upcoming, past } = splitShows();
  return Boolean(
    upcoming.length ||
    past.length ||
    socialItems().length ||
    safeUrl(SITE.vip.signupUrl) ||
    (SITE.bags.on && SITE.bags.items?.length) ||
    safeUrl(SITE.socials.blogStory)
  );
}
