/**
 * formulaire.js — Ajouter ou modifier un festival.
 * Points terminaux : GET /genres, GET /festivals/{id},
 *                    POST /festivals (ajout), PUT /festivals/{id} (modification)
 *
 * formulaire.html          → ajout
 * formulaire.html?id=6     → modification du festival 6
 */

const formulaire = document.getElementById('formulaire');
const message = document.getElementById('message');
const id = lireParametre('id');

/** Remplit les listes « Genre » et « Mois » */
async function preparerListes() {
  const choixMois = document.getElementById('choix-mois');
  MOIS.forEach((nom, i) => {
    choixMois.innerHTML += `<option value="${i + 1}">${nom}</option>`;
  });

  const genres = await getGenres();
  const choixGenre = document.getElementById('choix-genre');
  for (const g of genres) {
    choixGenre.innerHTML += `<option value="${g.id}">${echapper(g.nom)}</option>`;
  }
}

/** En modification : pré-remplit le formulaire avec les données du festival */
async function preRemplir() {
  const f = await getFestival(id);

  document.getElementById('titre-formulaire').textContent = 'Modifier ' + f.nom;
  document.getElementById('lien-retour').href = 'festival.html?id=' + id;

  // Chaque champ du formulaire porte le même nom qu'une colonne de la base
  for (const champ of formulaire.elements) {
    if (champ.name) champ.value = f[champ.name] ?? '';
  }
}

/** Envoi du formulaire */
formulaire.addEventListener('submit', async (evenement) => {
  evenement.preventDefault(); // on reste sur la page : c'est JavaScript qui envoie

  // Transforme le formulaire en objet { nom: "...", ville: "...", ... }
  const festival = Object.fromEntries(new FormData(formulaire));
  const bouton = formulaire.querySelector('button');
  bouton.disabled = true;

  try {
    const resultat = id ? await modifierFestival(id, festival) : await ajouterFestival(festival);
    window.location.href = 'festival.html?id=' + resultat.id;
  } catch (erreur) {
    afficherErreur(message, erreur);
    message.scrollIntoView({ behavior: 'smooth' });
    bouton.disabled = false;
  }
});

// Au chargement de la page
(async () => {
  try {
    await preparerListes();
    if (id) await preRemplir();
  } catch (erreur) {
    afficherErreur(message, erreur);
  }
})();
