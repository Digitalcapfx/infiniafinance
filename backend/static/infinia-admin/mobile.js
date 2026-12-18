// Back-office sur téléphone et tablette : menu tiroir, recherche repliable, tableaux en cartes,
// filtres repliables. Sans effet visible sur ordinateur (tout est piloté par mobile.css).
(() => {
  const PETIT = window.matchMedia("(max-width: 1024px)");

  document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;

    // ---------------------------------------------------------------- menu tiroir
    const nav = document.getElementById("nav-sidebar");
    const burger = document.querySelector(".nav-burger");
    const fond = document.querySelector(".nav-backdrop");
    if (!nav && burger) burger.hidden = true; // pages sans menu (ex. changement de mot de passe)
    const ouvrir = (oui) => {
      body.classList.toggle("nav-open", oui);
      burger?.setAttribute("aria-expanded", String(oui));
      if (fond) fond.hidden = !oui;
      if (oui) nav?.querySelector("a.active, a")?.focus({ preventScroll: true });
      else if (document.activeElement && nav?.contains(document.activeElement)) burger?.focus();
    };
    burger?.addEventListener("click", () => ouvrir(!body.classList.contains("nav-open")));
    nav?.querySelector(".nav-close")?.addEventListener("click", () => ouvrir(false));
    fond?.addEventListener("click", () => ouvrir(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && body.classList.contains("nav-open")) ouvrir(false); });
    PETIT.addEventListener("change", (e) => { if (!e.matches) ouvrir(false); });

    // ---------------------------------------------------------------- recherche
    const loupe = document.querySelector(".search-toggle");
    const recherche = document.getElementById("infinia-search");
    loupe?.addEventListener("click", () => {
      const oui = !body.classList.contains("search-open");
      body.classList.toggle("search-open", oui);
      loupe.setAttribute("aria-expanded", String(oui));
      if (oui) recherche?.querySelector("input")?.focus();
    });

    // ---------------------------------------------------------------- tableaux en cartes
    // Chaque cellule reçoit le titre de sa colonne (data-label), affiché en mobile à côté de la valeur.
    const etiqueter = () => document.querySelectorAll("#result_list, table.v2-table").forEach((table) => {
      const titres = [...table.querySelectorAll("thead th")].map((th) => th.textContent.replace(/\s+/g, " ").trim());
      table.querySelectorAll("tbody tr").forEach((tr) => {
        [...tr.children].forEach((cell, i) => { if (titres[i] && cell.dataset.label !== titres[i]) cell.dataset.label = titres[i]; });
      });
      table.classList.add("table-cartes");
    });
    etiqueter();
    // mise-a-jour.js remplace les zones du tableau de bord : on ré-étiquette après chaque remplacement
    const zone = document.getElementById("content");
    if (zone && window.MutationObserver) {
      let t;
      new MutationObserver(() => { clearTimeout(t); t = setTimeout(etiqueter, 50); }).observe(zone, { childList: true, subtree: true });
    }

    // ---------------------------------------------------------------- filtres repliables
    const filtres = document.getElementById("changelist-filter");
    if (filtres) {
      const actifs = filtres.querySelectorAll("li.selected a").length
        - filtres.querySelectorAll("li.selected:first-child a").length; // « Tout » ne compte pas
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filtres-toggle";
      btn.setAttribute("aria-controls", "changelist-filter");
      btn.setAttribute("aria-expanded", "false");
      btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/></svg><span>Filtres</span>';
      if (actifs > 0) btn.insertAdjacentHTML("beforeend", `<span class="badge">${actifs}</span>`);
      btn.addEventListener("click", () => {
        const oui = !filtres.classList.contains("ouvert");
        filtres.classList.toggle("ouvert", oui);
        btn.setAttribute("aria-expanded", String(oui));
      });
      filtres.parentNode.insertBefore(btn, filtres);
    }
  });
})();
