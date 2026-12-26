/**
 * explorer.js — Page Explorer : genres et provinces.
 * Points terminaux : GET /genres, GET /provinces
 */

const zoneGenres = document.getElementById('genres');
const zoneProvinces = document.getElementById('provinces');

async function chargerGenres() {
  afficherChargement(zoneGenres);
  try {
    const genres = await getGenres();

    // Chaque genre mène à genre.html?id=… (page qui utilise GET /genres/{id}/festivals)
    zoneGenres.innerHTML = genres.map((g) => `
      <a class="tuile" href="genre.html?id=${g.id}">
        <strong>${echapper(g.nom)}</strong>
        <span>${echapper(g.description)}</span>
        <span class="tuile-nombre">${g.nb_festivals} festival${g.nb_festivals > 1 ? 's' : ''}</span>
      </a>`).join('');
  } catch (erreur) {
    afficherErreur(zoneGenres, erreur);
  }
}

async function chargerProvinces() {
  afficherChargement(zoneProvinces);
  try {
    const provinces = await getProvinces();

    // Chaque province ouvre l'accueil déjà filtré : index.html?province=…
    zoneProvinces.innerHTML = provinces.map((p) => `
      <a class="province" href="index.html?province=${encodeURIComponent(p.province)}">
        <span>${echapper(p.province)}</span>
        <strong>${p.nb_festivals}</strong>
      </a>`).join('');
  } catch (erreur) {
    afficherErreur(zoneProvinces, erreur);
  }
}

chargerGenres();
chargerProvinces();
