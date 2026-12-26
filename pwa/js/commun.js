/**
 * commun.js — Fonctions utilisées par plusieurs pages.
 */

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/**
 * Protège un texte avant de l'insérer avec innerHTML.
 * Si quelqu'un tape <script> dans un formulaire, il s'affiche comme du texte
 * au lieu d'être exécuté (protection contre les failles XSS).
 */
function echapper(texte) {
  const div = document.createElement('div');
  div.textContent = texte ?? '';
  return div.innerHTML;
}

/** Lit un paramètre de l'URL : pour « festival.html?id=6 », lireParametre('id') renvoie "6" */
function lireParametre(nom) {
  return new URLSearchParams(window.location.search).get(nom);
}

/** HTML d'une carte de festival (accueil et page d'un genre) */
function carteFestival(f) {
  return `
    <a class="carte" href="festival.html?id=${f.id}">
      <span class="carte-mois">${MOIS[f.mois - 1].slice(0, 4)}</span>
      <span class="etiquette">${echapper(f.genre)}</span>
      <h3>${echapper(f.nom)}</h3>
      <p class="carte-lieu">${echapper(f.ville)} · ${echapper(f.province)}</p>
      <p class="carte-infos">${MOIS[f.mois - 1]} · ${f.duree_jours} jour${f.duree_jours > 1 ? 's' : ''}</p>
    </a>`;
}

/** Affiche un message « Chargement… » dans un élément */
function afficherChargement(element) {
  element.innerHTML = '<p class="etat">Chargement…</p>';
}

/** Affiche une erreur (et ses détails éventuels) dans un élément */
function afficherErreur(element, erreur) {
  const details = (erreur.details || []).map((d) => `<li>${echapper(d)}</li>`).join('');
  element.innerHTML = `
    <div class="erreur" role="alert">
      <strong>Oups !</strong> ${echapper(erreur.message)}
      ${details ? `<ul>${details}</ul>` : ''}
    </div>`;
}

// ---------- Bandeau « hors ligne » ----------
function majConnexion() {
  document.getElementById('hors-ligne').hidden = navigator.onLine;
}
window.addEventListener('online', majConnexion);
window.addEventListener('offline', majConnexion);
majConnexion();

// ---------- Service worker (obligatoire pour que la PWA soit installable) ----------
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js')
    .then(() => console.log('Service worker enregistré'))
    .catch((e) => console.error('Service worker non enregistré :', e));
}
