// Navegación y año de copyright.
const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector(".nav-links");
function closeMenu() {
  if (!menu || !menuButton) return;
  menu.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Abrir menú");
}
menuButton?.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menu?.classList.toggle("open", !isOpen);
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Abrir menú" : "Cerrar menú");
});
menu?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenu();
});
const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

// El visor recorre únicamente las fotos del filtro activo.
const galleryTriggers = Array.from(document.querySelectorAll(".gallery-trigger"));
const photoFilters = document.querySelector(".gallery-filters");
const galleryStatus = document.querySelector(".gallery-status");
const viewer = document.querySelector("#gallery-dialog");
const viewerImage = viewer?.querySelector(".dialog-image");
const viewerCaption = viewer?.querySelector(".dialog-caption");
const viewerCounter = viewer?.querySelector(".dialog-counter");
let currentImageIndex = 0;
let lastGalleryTrigger = null;
let visibleTriggers = galleryTriggers;

if (photoFilters && galleryStatus) {
  photoFilters.hidden = false;
  galleryStatus.hidden = false;
  galleryStatus.textContent = `${galleryTriggers.length} fotografías`;
  photoFilters.addEventListener("click", event => {
    const button = event.target.closest("button[data-photo-filter]");
    if (!button) return;

    const category = button.dataset.photoFilter;
    for (const filter of photoFilters.querySelectorAll("button")) {
      filter.setAttribute("aria-pressed", String(filter === button));
    }
    visibleTriggers = galleryTriggers.filter(trigger => {
      const item = trigger.closest("[data-photo-type]");
      item.hidden = category !== "all" && item.dataset.photoType !== category;
      return !item.hidden;
    });
    document.querySelector(".gallery-wall").hidden = category === "otras";
    const showOtherViews = category === "all" || category === "otras";
    document.querySelector(".additional-heading").hidden = !showOtherViews;
    document.querySelector(".additional-gallery").hidden = !showOtherViews;
    galleryStatus.textContent = `${visibleTriggers.length} fotografías`;
  });
}

function showGalleryImage(index) {
  if (!viewerImage || visibleTriggers.length === 0) return;
  currentImageIndex = (index + visibleTriggers.length) % visibleTriggers.length;
  const item = visibleTriggers[currentImageIndex];
  const photo = item.querySelector("img");
  viewerImage.src = item.href;
  viewerImage.alt = photo.alt;
  if (viewerCaption) viewerCaption.textContent = item.parentElement.querySelector("figcaption")?.textContent || "RD Construcciones";
  if (viewerCounter) viewerCounter.textContent = `${currentImageIndex + 1} / ${visibleTriggers.length}`;
}
galleryTriggers.forEach(trigger => {
  trigger.addEventListener("click", event => {
    if (!viewer || typeof viewer.showModal !== "function" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    lastGalleryTrigger = trigger;
    showGalleryImage(visibleTriggers.indexOf(trigger));
    viewer.showModal();
    viewer.querySelector(".dialog-close")?.focus();
  });
});
viewer?.querySelector(".dialog-close")?.addEventListener("click", () => viewer.close());
viewer?.querySelector(".dialog-prev")?.addEventListener("click", () => showGalleryImage(currentImageIndex - 1));
viewer?.querySelector(".dialog-next")?.addEventListener("click", () => showGalleryImage(currentImageIndex + 1));
viewer?.addEventListener("keydown", event => {
  if (event.key === "ArrowRight") { event.preventDefault(); showGalleryImage(currentImageIndex + 1); }
  if (event.key === "ArrowLeft") { event.preventDefault(); showGalleryImage(currentImageIndex - 1); }
});
viewer?.addEventListener("click", event => {
  if (event.target === viewer) viewer.close();
});
viewer?.addEventListener("close", () => lastGalleryTrigger?.focus());
