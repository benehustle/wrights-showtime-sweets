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

export function cellMarkup(count = SITE.varieties) {
  const total = Number(count) || 0;
  let html = "";
  for (let i = 0; i < total; i += 1) {
    html += i === total - 1 ? '<i class="lit on"></i>' : '<i class="lit"></i>';
  }
  return html;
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

function socialLink(item) {
  return `<a href="${esc(item.url)}" target="_blank" rel="noopener" aria-label="${esc(SITE.brand)} on ${esc(item.label)} (opens in a new tab)">${esc(item.label)}</a>`;
}

function followLinksHtml(className = "follow-links", { skipFacebook = false } = {}) {
  const items = socialItems().filter((item) => !(skipFacebook && item.key === "facebook"));
  if (!items.length) return "";
  return `<p class="${className}">${items.map(socialLink).join("")}</p>`;
}

function facebookUrl() {
  return safeUrl(SITE.socials.facebook);
}

function facebookButton(variant = "secondary") {
  const url = facebookUrl();
  if (!url) return "";
  const cls = variant === "primary" ? "btn btn-primary" : "btn btn-secondary";
  return `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener" aria-label="See dates on Facebook (opens in a new tab)">See dates on Facebook</a>`;
}

function whereNextSocials() {
  const items = socialItems().filter((item) => item.key !== "facebook");
  if (!items.length) return "";
  return `<p class="follow-links where-next-socials">${items.map(socialLink).join("")}</p>`;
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

function upcomingLines(upcoming) {
  if (!upcoming.length) return "";
  return upcoming.map((show) => {
    const where = show.town ? `${show.name}, ${show.town}` : show.name;
    return `<p class="where-next-line"><span class="where-next-date">${esc(formatRange(show.start, show.end))}</span> <span class="where-next-meta">${esc(where)}</span></p>`;
  }).join("");
}

export function renderFill(name) {
  const { upcoming, past } = splitShows();
  const links = socialItems();

  if (name === "where-next-home") {
    const lines = upcomingLines(upcoming);
    return `${lines}<div class="where-next-actions">${facebookButton("secondary")}${whereNextSocials()}</div>`;
  }

  if (name === "where-next-shows") {
    const rows = upcoming.length
      ? `<div class="show-list">${upcoming.map((show) => showRow(show)).join("")}</div>`
      : "";
    return `${rows}<div class="where-next-actions">${facebookButton("primary")}${whereNextSocials()}</div><p class="spot">Look for the pink and purple marquee with the yellow valance.</p>`;
  }

  if (name === "where-next-compact") {
    const url = facebookUrl();
    if (!url) return `<p class="where-next-compact">Dates change, and Facebook has them first.</p>`;
    return `<p class="where-next-compact">Dates change, and Facebook has them first. <a class="text-link" href="${esc(url)}" target="_blank" rel="noopener" aria-label="See dates on Facebook (opens in a new tab)">See dates on Facebook →</a></p>`;
  }

  if (name === "follow") {
    if (!links.length) {
      return `<p class="follow-fallback">Call ${phoneLink()}, ${esc(SITE.phone.hours)}, and we'll tell you where we're headed.</p>`;
    }
    return `<p>New dates, last-minute changes and news on the second stand go up here first.</p>${followLinksHtml()}`;
  }

  if (name === "footer-social") {
    return links.length ? followLinksHtml("follow-links footer-links") : "";
  }

  if (name === "shows-recent") {
    if (!past.length) {
      return `<p class="circuit">"From Canberra to Cairns, regional country shows to Royal exhibitions." That's the circuit we work, season after season.</p>`;
    }
    return `<h2>Recently</h2><p class="circuit">"From Canberra to Cairns, regional country shows to Royal exhibitions." That's the circuit, and here's where the stand has been lately.</p><div class="show-list recent">${past.map((show) => showRow(show, { recent: true })).join("")}</div>`;
  }

  if (name === "list-follow") {
    if (!links.length) {
      return `<p class="follow-fallback">Call ${phoneLink()}, ${esc(SITE.phone.hours)}, and we'll tell you where we're headed.</p>`;
    }
    return `<p>Or follow us and catch the next one.</p>${followLinksHtml()}`;
  }

  if (name === "vip-button") {
    const url = safeUrl(SITE.vip.signupUrl);
    if (!SITE.vip.on || !url) return "";
    return `<a class="btn btn-primary" href="${esc(SITE.vip.signupUrl)}" target="_blank" rel="noopener" aria-label="Join the yearly VIP membership (opens the VIP sign-up page in a new tab)">Join the VIP Club</a>`;
  }

  if (name === "bags") {
    return "";
  }

  if (name === "blog-story") {
    const url = safeUrl(SITE.socials.blogStory);
    if (!url) return "";
    return `<p><a class="text-link" href="${esc(url)}" target="_blank" rel="noopener">Read the full story on our blog →</a></p>`;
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
