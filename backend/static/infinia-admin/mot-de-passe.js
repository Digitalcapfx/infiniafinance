// Bouton « œil » pour afficher / masquer le mot de passe (connexion, changement de mot de passe, utilisateurs).
(() => {
  const EYE = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>';

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('input[type="password"]').forEach((input) => {
      const wrap = document.createElement("span");
      wrap.className = "pwd-wrap";
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pwd-toggle";
      const set = (visible) => {
        input.type = visible ? "text" : "password";
        btn.innerHTML = visible ? EYE_OFF : EYE;
        btn.setAttribute("aria-label", visible ? "Masquer le mot de passe" : "Afficher le mot de passe");
        btn.title = btn.getAttribute("aria-label");
        btn.setAttribute("aria-pressed", String(visible));
      };
      set(false);
      btn.addEventListener("click", () => { set(input.type === "password"); input.focus(); });
      wrap.appendChild(btn);

      // Par sécurité, le mot de passe est remasqué avant l'envoi du formulaire.
      if (input.form) input.form.addEventListener("submit", () => set(false));
    });
  });
})();
