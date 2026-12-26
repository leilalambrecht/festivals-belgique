/**
 * festival.js — Fiche détaillée d'un festival.
 * Points terminaux : GET /festivals/{id}, DELETE /festivals/{id}
 */

const fiche = document.getElementById('fiche');
const id = lireParametre('id'); // festival.html?id=6 → "6"

async function chargerFestival() {
  afficherChargement(fiche);

  try {
    const f = await getFestival(id);
    document.title = f.nom + ' · Festivals de Belgique';

    fiche.innerHTML = `
      <section class="bloc-cerise">
        <a class="etiquette etiquette-claire" href="genre.html?id=${f.genre_id}">${echapper(f.genre)}</a>
        <h1>${echapper(f.nom)}</h1>
        <p class="bloc-lieu">${echapper(f.ville)}, ${echapper(f.province)}</p>
      </section>

      <dl class="infos">
        <div><dt>Quand</dt><dd>${MOIS[f.mois - 1]}</dd></div>
        <div><dt>Durée</dt><dd>${f.duree_jours} jour${f.duree_jours > 1 ? 's' : ''}</dd></div>
        <div><dt>Depuis</dt><dd>${f.annee_creation ?? '—'}</dd></div>
        <div><dt>Province</dt><dd>${echapper(f.province)}</dd></div>
      </dl>

      ${f.description ? `<p class="description">${echapper(f.description)}</p>` : ''}
      ${f.site_web ? `<p><a class="lien" href="${echapper(f.site_web)}" target="_blank" rel="noopener">Site officiel ↗</a></p>` : ''}

      <div class="actions">
        <a class="bouton" href="formulaire.html?id=${f.id}">Modifier</a>
        <button class="bouton bouton-contour" id="supprimer">Supprimer</button>
      </div>
      <div id="message"></div>`;

    document.getElementById('supprimer').addEventListener('click', () => supprimer(f));
  } catch (erreur) {
    afficherErreur(fiche, erreur);
  }
}

async function supprimer(f) {
  if (!confirm('Supprimer « ' + f.nom + ' » ?')) return;

  try {
    await supprimerFestival(f.id);
    window.location.href = 'index.html';
  } catch (erreur) {
    afficherErreur(document.getElementById('message'), erreur);
  }
}

chargerFestival();
