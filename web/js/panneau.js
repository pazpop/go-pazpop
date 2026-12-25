/* Le panneau à côté du plateau : titre, bulle d'Ishi, boutons d'action. */
export const $ = (id) => document.getElementById(id);

export function entete(titre, sousTitre = "") {
  $("titre").textContent = titre;
  $("sous").textContent = sousTitre;
}

// humeur : "", "content", "oups" ou "pense" (voir le visage d'Ishi dans css/panneau.css).
export function dit(texte, humeur = "") {
  $("bulle").textContent = texte;
  $("tete").setAttribute("class", humeur);
}

/* boutons : [texte, action, options] ; un élément vide est ignoré.
   options : fort (bouton principal), off (désactivé), on (enfoncé ou non, pour un interrupteur) */
export function actions(boutons) {
  const rang = [...$("actions").children].indexOf(document.activeElement);
  $("actions").replaceChildren(
    ...boutons.filter(Boolean).map(([texte, action, { fort, off, on } = {}]) => {
      const bouton = document.createElement("button");
      bouton.className = fort ? "b fort" : "b";
      bouton.textContent = texte;
      bouton.disabled = Boolean(off);
      if (on !== undefined) bouton.setAttribute("aria-pressed", on);
      bouton.onclick = action;
      return bouton;
    }),
  );
  // Au clavier, le bouton utilisé vient d'être remplacé : on reste au même endroit.
  if (rang >= 0) ($("actions").children[rang] ?? $("actions").firstChild)?.focus({ preventScroll: true });
}

export const videInfos = () => $("infos").replaceChildren();
export const hautDePage = () => scrollTo({ top: 0 });
