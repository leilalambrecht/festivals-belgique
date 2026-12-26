/**
 * api.js — Toutes les communications avec l'API REST.
 * Chaque fonction correspond à un point terminal de l'API.
 */

// L'API est dans le dossier voisin : festivals-belgique/pwa → festivals-belgique/api
const API_URL = '../api';

/**
 * Fonction de base utilisée par toutes les autres :
 * envoie la requête, lit la réponse JSON et déclenche une erreur si besoin.
 */
async function appelApi(chemin, options = {}) {
  let reponse;

  try {
    reponse = await fetch(API_URL + chemin, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (e) {
    // fetch échoue seulement si le serveur ne répond pas du tout
    throw new Error("Impossible de joindre l'API. Vérifie que Apache et MySQL sont démarrés dans XAMPP.");
  }

  const donnees = await reponse.json();

  // reponse.ok est faux pour les statuts 400, 404, 500…
  if (!reponse.ok) {
    const erreur = new Error(donnees.erreur || 'Erreur inconnue');
    erreur.details = donnees.details || [];
    throw erreur;
  }

  return donnees;
}

// ---------- GET (lecture) ----------

/** GET /festivals?genre=&province=&recherche= */
function getFestivals(filtres = {}) {
  // URLSearchParams construit « genre=3&province=Liège » ; on enlève les filtres vides
  const parametres = new URLSearchParams();
  for (const cle in filtres) {
    if (filtres[cle]) parametres.append(cle, filtres[cle]);
  }
  const texte = parametres.toString();
  return appelApi('/festivals' + (texte ? '?' + texte : ''));
}

/** GET /festivals/{id} */
function getFestival(id) {
  return appelApi('/festivals/' + id);
}

/** GET /genres */
function getGenres() {
  return appelApi('/genres');
}

/** GET /genres/{id}/festivals */
function getFestivalsDuGenre(id) {
  return appelApi('/genres/' + id + '/festivals');
}

/** GET /provinces */
function getProvinces() {
  return appelApi('/provinces');
}

// ---------- POST, PUT, DELETE (modification) ----------

/** POST /festivals */
function ajouterFestival(festival) {
  return appelApi('/festivals', { method: 'POST', body: JSON.stringify(festival) });
}

/** PUT /festivals/{id} */
function modifierFestival(id, festival) {
  return appelApi('/festivals/' + id, { method: 'PUT', body: JSON.stringify(festival) });
}

/** DELETE /festivals/{id} */
function supprimerFestival(id) {
  return appelApi('/festivals/' + id, { method: 'DELETE' });
}
