// Badges colorés pour la colonne « statut » des listes de demandes.
document.addEventListener("DOMContentLoaded", () => {
  const map = { "Dossier déposé": "soumise", "Pièces complémentaires demandées": "incomplete", "En cours d'étude": "en_etude",
    "Accord de principe": "accord_principe", "Validée / débloquée": "validee", "Rejetée": "rejetee" };
  document.querySelectorAll("td.field-status").forEach((td) => {
    const t = td.textContent.trim();
    if (map[t]) td.innerHTML = `<span class="st st-${map[t]}">${t}</span>`;
  });
});
