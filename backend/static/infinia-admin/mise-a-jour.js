// Mise à jour automatique du back-office, sur toutes les pages (vérification toutes les 60 s quand
// l'onglet est visible, et au retour sur l'onglet).
//
//  - Tableau de bord : indicateurs et « Crédits à traiter » remplacés sur place, sans rechargement.
//  - Listes : si les données ont changé, la page se recharge d'elle-même… sauf si l'utilisateur est
//    en train d'agir (cases cochées, action choisie, saisie en cours) : on attend qu'il ait fini.
//  - Fiches : si le dossier a été modifié ailleurs, la page se recharge d'elle-même si rien n'a été
//    touché ; sinon un bandeau prévient, pour ne jamais écraser une saisie en cours.
(() => {
  const PERIODE = 60 * 1000;
  const FLAG = "infinia-maj";
  let derniere = Date.now();
  let enCours = false;
  let saisie = false; // l'utilisateur a modifié un champ depuis le chargement

  const lire = async () => {
    const res = await fetch(window.location.href, { credentials: "same-origin", cache: "no-store" });
    // Session expirée : on recharge, Django renvoie vers la page de connexion.
    if (res.redirected && res.url.includes("/login/")) { window.location.reload(); return null; }
    if (!res.ok) return null;
    return new DOMParser().parseFromString(await res.text(), "text/html");
  };

  const recharger = (message) => {
    sessionStorage.setItem(FLAG, message);
    window.location.reload();
  };

  const toast = (texte) => {
    const el = document.createElement("div");
    el.className = "v2-toast";
    el.setAttribute("role", "status");
    el.textContent = texte;
    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 3500);
  };

  // ------------------------------------------------------------------ tableau de bord
  const ZONES = [".v2-kpis", ".v2-dash-grid"];
  const heure = () => {
    const el = document.querySelector(".v2-sync time");
    if (!el) return;
    const d = new Date(derniere);
    el.textContent = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    el.dateTime = d.toISOString();
  };
  async function tableauDeBord() {
    const doc = await lire();
    if (!doc) return;
    for (const sel of ZONES) {
      const neuf = doc.querySelector(sel), ancien = document.querySelector(sel);
      if (neuf && ancien && neuf.innerHTML !== ancien.innerHTML) ancien.replaceWith(neuf);
    }
    heure();
  }

  // ------------------------------------------------------------------ listes
  const signatureListe = (doc) =>
    ["#result_list tbody", ".paginator", "#changelist-filter"].map((s) => doc.querySelector(s)?.textContent.replace(/\s+/g, " ") ?? "").join("|");
  const listeOccupee = () =>
    saisie ||
    !!document.querySelector("#changelist input.action-select:checked, #action-toggle:checked") ||
    !!document.querySelector('#changelist-form select[name="action"]')?.value ||
    !!document.activeElement?.closest?.("#changelist, #changelist-search, .infinia-search");
  let baseListe = null;
  async function liste() {
    const doc = await lire();
    if (!doc) return;
    const sig = signatureListe(doc);
    if (baseListe === null) { baseListe = sig; return; }
    if (sig !== baseListe) {
      if (!listeOccupee()) recharger("Liste mise à jour");
      else attente = true; // rechargée dès que l'utilisateur aura fini (cf. tour suivant)
    }
  }

  // ------------------------------------------------------------------ fiches
  const formulaire = (doc) => doc.querySelector("#content-main form");
  const signatureFiche = (doc) => {
    const f = formulaire(doc);
    if (!f) return "";
    const champs = [...f.querySelectorAll("input[name], select[name], textarea[name]")]
      .filter((el) => el.name !== "csrfmiddlewaretoken" && el.type !== "file" && el.type !== "password")
      .map((el) => {
        if (el.type === "checkbox" || el.type === "radio") return `${el.name}=${el.checked}`;
        if (el.tagName === "SELECT") return `${el.name}=${[...el.options].filter((o) => o.selected).map((o) => o.value).join(",")}`;
        return `${el.name}=${el.value}`;
      });
    const lectureSeule = [...f.querySelectorAll(".readonly")].map((el) => el.textContent.trim());
    return champs.concat(lectureSeule).join("\n");
  };
  let baseFiche = null;
  let bandeau = false;
  async function fiche() {
    const doc = await lire();
    if (!doc) return;
    const sig = signatureFiche(doc);
    if (baseFiche === null) { baseFiche = sig; return; }
    if (sig === baseFiche) return;
    if (!saisie) { recharger("Fiche mise à jour"); return; }
    if (bandeau) return;
    bandeau = true;
    const b = document.createElement("div");
    b.className = "v2-conflit";
    b.setAttribute("role", "alert");
    b.innerHTML = "<span><strong>Ce dossier vient d’être modifié par quelqu’un d’autre.</strong> Vos changements ne sont pas encore enregistrés.</span>";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Recharger la fiche";
    btn.addEventListener("click", () => { saisie = false; recharger("Fiche mise à jour"); });
    b.appendChild(btn);
    document.querySelector("#content")?.prepend(b);
  }

  // ------------------------------------------------------------------ boucle
  let attente = false;
  let tache = null;

  async function tour() {
    if (enCours || !tache || document.visibilityState !== "visible" || !navigator.onLine) return;
    enCours = true;
    try {
      if (attente && !listeOccupee()) { recharger("Liste mise à jour"); return; }
      await tache();
      derniere = Date.now();
      if (tache === tableauDeBord) heure();
    } catch { /* réseau indisponible : nouvel essai au tour suivant */ }
    finally { enCours = false; }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const msg = sessionStorage.getItem(FLAG);
    if (msg) { sessionStorage.removeItem(FLAG); toast(msg); }

    const b = document.body.classList;
    if (document.querySelector(".v2-kpis")) { tache = tableauDeBord; heure(); }
    else if (b.contains("change-list") && document.querySelector("#result_list")) tache = liste;
    else if (b.contains("change-form") && formulaire(document) && !/\/add\/$/.test(location.pathname)) tache = fiche;
    if (!tache) return;

    const marquer = (e) => { if (e.target.closest?.("#content-main form, #changelist-form")) saisie = true; };
    document.addEventListener("input", marquer, true);
    document.addEventListener("change", (e) => { if (!e.target.classList?.contains("action-select") && e.target.id !== "action-toggle") marquer(e); }, true);
    document.addEventListener("submit", () => { saisie = false; tache = null; }, true); // envoi en cours : on ne touche plus à rien

    if (tache !== tableauDeBord) tour(); // empreinte de départ
    window.setInterval(tour, PERIODE);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && Date.now() - derniere > PERIODE) tour();
    });
  });
})();
