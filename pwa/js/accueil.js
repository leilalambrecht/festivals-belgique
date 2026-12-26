/**
 * accueil.js — Page d'accueil : liste des festivals + recherche et filtres.
 * Points terminaux : GET /festivals, GET /genres, GET /provinces
 */

const liste = document.getElementById('liste');
const compteur = document.getElementById('compteur');
const champRecherche = document.getElementById('recherche');
const choixGenre = document.getElementById('filtre-genre');
const choixProvince = document.getElementById('filtre-province');

/** Remplit les deux listes déroulantes de filtres */
async function chargerFiltres() {
  try {
    const genres = await getGenres();
    for (const g of genres) {
      choixGenre.innerHTML += `<option value="${g.id}">${echapper(g.nom)}</option>`;
    }

    const provinces = await getProvinces();
    for (const p of provinces) {
      choixProvince.innerHTML += `<option value="${echapper(p.province)}">${echapper(p.province)} (${p.nb_festivals})</option>`;
    }
  } catch (erreur) {
    console.error(erreur); // les filtres manquent, mais la liste peut quand même s'afficher
  }

  // Filtre reçu depuis la page Explorer, ex. index.html?province=Liège
  choixGenre.value = lireParametre('genre') || '';
  choixProvince.value = lireParametre('province') || '';
}

/** Demande les festivals à l'API selon les filtres choisis, puis les affiche */
async function chargerFestivals() {
  afficherChargement(liste);

  try {
    const festivals = await getFestivals({
      recherche: champRecherche.value.trim(),
      genre: choixGenre.value,
      province: choixProvince.value,
    });

    compteur.textContent = festivals.length + ' festival' + (festivals.length > 1 ? 's' : '');

    if (festivals.length === 0) {
      liste.innerHTML = '<p class="etat">Aucun festival ne correspond à ta recherche.</p>';
    } else {
      liste.innerHTML = festivals.map(carteFestival).join('');
    }
  } catch (erreur) {
    compteur.textContent = '';
    afficherErreur(liste, erreur);
  }
}

// Recherche : on attend 300 ms après la dernière touche avant d'interroger l'API
let minuteur;
champRecherche.addEventListener('input', () => {
  clearTimeout(minuteur);
  minuteur = setTimeout(chargerFestivals, 300);
});
choixGenre.addEventListener('change', chargerFestivals);
choixProvince.addEventListener('change', chargerFestivals);

// Bouton « Effacer » : le formulaire se vide, puis on recharge la liste
document.getElementById('filtres').addEventListener('reset', () => {
  setTimeout(chargerFestivals, 0);
});
// Touche Entrée dans la recherche : pas de rechargement de la page
document.getElementById('filtres').addEventListener('submit', (e) => e.preventDefault());

// Au chargement de la page
chargerFiltres().then(chargerFestivals);
