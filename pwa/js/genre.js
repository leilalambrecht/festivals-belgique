/**
 * genre.js — Festivals d'un genre.
 * Point terminal : GET /genres/{id}/festivals
 */

const entete = document.getElementById('entete-genre');
const liste = document.getElementById('liste');

async function chargerGenre() {
  afficherChargement(liste);

  try {
    const genre = await getFestivalsDuGenre(lireParametre('id'));
    document.title = genre.nom + ' · Festivals de Belgique';

    entete.innerHTML = `
      <section class="bloc-cerise">
        <h1>${echapper(genre.nom)}</h1>
        <p class="bloc-lieu">${echapper(genre.description)}</p>
      </section>`;

    if (genre.festivals.length === 0) {
      liste.innerHTML = '<p class="etat">Aucun festival dans ce genre pour l\'instant.</p>';
    } else {
      liste.innerHTML = genre.festivals.map(carteFestival).join('');
    }
  } catch (erreur) {
    afficherErreur(liste, erreur);
  }
}

chargerGenre();
