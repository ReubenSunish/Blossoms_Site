"use strict";

import content from "./content.js";
import "./lanterns.js";
const events = content.events;
const pending = "To be announced";
const get = (id) => document.getElementById(id);

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function addFact(list, label, value) {
  list.append(element("dt", label), element("dd", value || pending));
}

function eventCard(event) {
  const card = element("article", "", event.image ? "event-card" : "event-card no-image");
  if (event.image) {
    const image = element("img");
    image.src = event.image;
    image.alt = event.imageAlt || "";
    image.width = 720;
    image.height = 400;
    image.loading = "lazy";
    card.append(image);
  }
  const body = element("div", "", "card-body");
  const facts = element("dl", "", "facts");
  addFact(facts, "Date", event.deanery.date);
  addFact(facts, "Maximum members", String(event.maxParticipants || ""));
  const label = event.sample ? event.category + " · Sample event" : event.category;
  body.append(element("p", label, "category"), element("h3", event.name),
    element("p", event.description), facts);
  card.append(body);
  return card;
}

const categories = ["All events", ...new Set(events.map((event) => event.category))];
const filterButtons = categories.map((category, index) => {
  const button = element("button", category);
  button.type = "button";
  button.addEventListener("click", () => selectCategory(index));
  get("filters").append(button);
  return button;
});

function selectCategory(index) {
  filterButtons.forEach((button, position) => button.setAttribute("aria-pressed", position === index));
  const visible = index === 0 ? events : events.filter((event) => event.category === categories[index]);
  get("event-list").replaceChildren(...visible.map(eventCard));
  if (!visible.length) get("event-list").append(element("p", "Events will be announced here."));
  get("filter-status").textContent = `${visible.length} ${visible.length === 1 ? "event" : "events"} shown.`;
}

const scheduleButtons = document.querySelectorAll("[data-stage]");
function showSchedule(stage) {
  scheduleButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.stage === stage));
  const finals = stage === "finals";
  get("schedule-caption").textContent = finals ? "Inter-deanery finals schedule" : "Deanery round schedule";
  const rows = events.map((event) => {
    const row = element("tr");
    const name = element("th", event.name + (event.sample ? " (sample)" : ""));
    name.scope = "row";
    const { date } = event[stage];
    row.append(name, element("td", date || pending));
    return row;
  });
  if (!rows.length) {
    const row = element("tr");
    const message = element("td", pending);
    message.colSpan = 2;
    row.append(message);
    rows.push(row);
  }
  get("schedule-rows").replaceChildren(...rows);
}

function showCertificates() {
  const { date, time, venue } = content.certificates;
  get("certificate-date").textContent = date || "Date To Be Announced";
  get("certificate-details").textContent = [time, venue].filter(Boolean).join(" · ") ||
    "Collection time and venue will be posted here.";
}

function showParticipation() {
  const { why, steps, guidance, feedbackEmail } = content.participation;
  get("why-join").textContent = why;
  get("join-steps").textContent = steps;
  get("guidance").textContent = guidance;
  const address = feedbackEmail.trim();
  const link = get("feedback-link");
  get("feedback-note").textContent = address
    ? "Send comments and questions to the dedicated Blossoms inbox."
    : "The dedicated feedback email will be listed here once it is available.";
  if (address) {
    link.href = "mailto:" + encodeURIComponent(address).replace("%40", "@") + "?subject=Blossoms%202027%20feedback";
    link.hidden = false;
  }
}

selectCategory(0);
scheduleButtons.forEach((button) => button.addEventListener("click", () => showSchedule(button.dataset.stage)));
showSchedule("deanery");
showCertificates();
showParticipation();

const {festival, collaboration, departments, gallery, socials} = content;
document.title = `${festival.name} ${festival.year} | CSE × Architecture`;
get("hero-title").replaceChildren(document.createTextNode(festival.name + " "), element("em", festival.year));
for (const label of document.querySelectorAll('[data-festival]')) {
  label.textContent = `${festival.name} ${festival.year}`;
}
get("footer-team").textContent = festival.team;
get("campus").textContent = festival.campus;
get("hero-team").textContent = festival.team;
get("festival-description").textContent = festival.description;
get("architecture-copy").textContent = collaboration.architecture;
get("courtyard-copy").textContent = collaboration.courtyard;

function teamMember(member) {
  const entry = element("div", "", "team-member");
  const bio = element("div");
  bio.append(element("strong", member.name || "Name to be announced"), element("p", member.role));
  entry.append(bio);
  return entry;
}

for (const department of departments) {
  const column = element("article");
  column.append(element("h3", department.name), ...department.members.map(teamMember));
  get("team-grid").append(column);
}

const coordinators = content.coordinators || [];
get("coordinator-group").hidden = !coordinators.length;
get("coordinator-grid").append(...coordinators.map(teamMember));

for (const {label,url} of socials) {
  const link = element("a",label);
  link.href = url;
  get("social-links").append(link);
}

const galleryDialog = get("gallery-dialog");
let galleryIndex = 0;
let carouselIndex = 0;
let galleryTrigger;

function showGallery(index) {
  galleryIndex = ((index % gallery.length) + gallery.length) % gallery.length;
  const item = gallery[galleryIndex];
  const img = get("gallery-image");
  img.src = item.image;
  img.alt = item.alt;
  get("gallery-title").textContent = item.title;
  get("gallery-caption").textContent = item.caption;
}

const galleryStage = get("gallery-stage");
const galleryDots = get("gallery-dots");
const galleryCarousel = get("gallery-carousel");
const gallerySlides = [];
const dotButtons = [];

function updateCarousel(nextIndex) {
  if (!gallery.length) return;
  const total = gallery.length;
  carouselIndex = ((nextIndex % total) + total) % total;
  const active = gallery[carouselIndex];
  get("gallery-active-title").textContent = active.title;
  get("gallery-active-caption").textContent = active.caption;

  gallerySlides.forEach((slide, index) => {
    let diff = index - carouselIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    const pos = diff === 0 ? "center" : diff === -1 ? "prev" : diff === 1 ? "next" : "back";
    slide.dataset.pos = pos;
    slide.setAttribute("aria-hidden", pos === "back" ? "true" : "false");
    slide.tabIndex = pos === "center" ? 0 : -1;
  });

  dotButtons.forEach((dot, index) => {
    dot.setAttribute("aria-selected", String(index === carouselIndex));
  });
}

gallery.forEach((item, index) => {
  const slide = element("button", "", "gallery-slide");
  slide.type = "button";
  slide.setAttribute("aria-label", `${item.title}. ${item.caption}`);
  const img = element("img");
  img.src = item.image;
  img.alt = item.alt || "";
  img.loading = "lazy";
  img.width = 960;
  img.height = 680;
  slide.append(img);
  slide.addEventListener("click", () => {
    if (index === carouselIndex) {
      galleryTrigger = slide;
      showGallery(index);
      galleryDialog.showModal();
    } else {
      updateCarousel(index);
    }
  });
  galleryStage.append(slide);
  gallerySlides.push(slide);

  const dot = element("button", "", "gallery-dot");
  dot.type = "button";
  dot.setAttribute("role", "tab");
  dot.setAttribute("aria-label", `View ${item.title}`);
  dot.addEventListener("click", () => updateCarousel(index));
  galleryDots.append(dot);
  dotButtons.push(dot);
});

updateCarousel(0);
get("carousel-prev").addEventListener("click", () => updateCarousel(carouselIndex - 1));
get("carousel-next").addEventListener("click", () => updateCarousel(carouselIndex + 1));

let touchStartX = null;
galleryStage.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0]?.clientX ?? null;
}, { passive: true });
galleryStage.addEventListener("touchend", (event) => {
  if (touchStartX === null) return;
  const delta = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
  touchStartX = null;
  if (Math.abs(delta) > 40) updateCarousel(carouselIndex + (delta < 0 ? 1 : -1));
}, { passive: true });

if (!matchMedia("(prefers-reduced-motion: reduce)").matches && gallery.length > 1) {
  setInterval(() => {
    if (!galleryDialog.open && !galleryCarousel.matches(":hover") && !galleryCarousel.contains(document.activeElement)) {
      updateCarousel(carouselIndex + 1);
    }
  }, 4500);
}

get("gallery-previous").addEventListener("click",()=>showGallery(galleryIndex-1));
get("gallery-next").addEventListener("click",()=>showGallery(galleryIndex+1));
galleryDialog.addEventListener("keydown",event=>{
  if(event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showGallery(galleryIndex + (event.key === "ArrowLeft" ? -1 : 1));
  }
});
galleryDialog.addEventListener("close",()=>galleryTrigger?.focus());
