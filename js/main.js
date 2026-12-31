// Menu mobile : ouvre / ferme la navigation sur petit écran.
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

// Visionneuse : tout lien .zoomable ouvre son image (href) en grand, adaptée à l'écran.
// - Image normale : un clic n'importe où (ou la croix, ou Échap) ferme.
// - Lien avec data-loupe (fiches de héros) : un clic sur l'image l'affiche en taille réelle,
//   centrée sur le point cliqué ; on s'y déplace à la molette ou en faisant glisser.
//   Un nouveau clic revient à la vue adaptée à l'écran.
const zoomables = document.querySelectorAll("a.zoomable");

if (zoomables.length) {
  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.innerHTML =
    '<button class="lightbox-close" type="button" aria-label="Fermer">&times;</button>' +
    '<div class="lightbox-stage"><img alt=""></div>';
  document.body.append(box);

  const image = box.querySelector("img");
  let loupe = false;
  let drag = null;   // glisser en cours
  let moved = false; // vrai si la souris a bougé : ce n'est alors pas un clic

  const fit = () => box.classList.remove("is-zoomed");

  zoomables.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      fit();
      loupe = link.hasAttribute("data-loupe");
      box.classList.toggle("has-loupe", loupe);
      image.src = link.href;
      image.alt = link.querySelector("img")?.alt ?? "";
      box.showModal();
    });
  });

  image.addEventListener("click", (event) => {
    event.stopPropagation();
    if (moved) return;
    if (!loupe) { box.close(); return; }

    if (box.classList.contains("is-zoomed")) { fit(); return; }

    // Point cliqué, en proportion de l'image affichée
    const r = image.getBoundingClientRect();
    const fx = (event.clientX - r.left) / r.width;
    const fy = (event.clientY - r.top) / r.height;

    box.classList.add("is-zoomed");
    // Garder le point cliqué sous la souris après l'agrandissement
    const z = image.getBoundingClientRect();
    box.scrollLeft += z.left + fx * z.width - event.clientX;
    box.scrollTop += z.top + fy * z.height - event.clientY;
  });

  // Déplacement par glisser en taille réelle
  box.addEventListener("pointerdown", (event) => {
    moved = false;
    if (!box.classList.contains("is-zoomed") || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, left: box.scrollLeft, top: box.scrollTop };
  });
  box.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) { moved = true; box.classList.add("is-dragging"); }
    box.scrollLeft = drag.left - dx;
    box.scrollTop = drag.top - dy;
  });
  const endDrag = () => { drag = null; box.classList.remove("is-dragging"); };
  box.addEventListener("pointerup", endDrag);
  box.addEventListener("pointercancel", endDrag);
  image.addEventListener("dragstart", (event) => event.preventDefault());

  box.addEventListener("click", () => { if (!moved) box.close(); });
  box.addEventListener("close", () => { image.src = ""; fit(); });
}
