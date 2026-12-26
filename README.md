# Festivals de Belgique

Application web progressive (PWA) qui présente les festivals de musique de Belgique : où, quand, quel style.

Projet EMMU3 — HEPL 2026-2027
- **API REST** en PHP avec **Slim 4** et **MySQL** — cours *Interfaces de programmation d'applications* (M. Mattioli)
- **PWA** en **HTML, CSS et JavaScript** qui exploite cette API — cours *Techniques de développement d'applications web et mobiles* (M. Ernotte)

**Rien à installer** : Slim est déjà inclus dans `api/vendor`. Il suffit de XAMPP.

---

## Installation (XAMPP)

1. Copier le dossier **`festivals-belgique`** dans `C:\xampp\htdocs\`
2. Démarrer **Apache** et **MySQL** dans le panneau XAMPP.
3. Ouvrir http://localhost/phpmyadmin → onglet **Importer** → choisir `base-de-donnees/festivals_belgique.sql` → **Importer**.
4. Ouvrir l'application : **http://localhost/festivals-belgique/pwa/**

Vérifier l'API seule : http://localhost/festivals-belgique/api/festivals (affiche du JSON).

> Mot de passe MySQL différent de celui par défaut ? Le modifier dans `api/config.php`.

### Installer l'application (PWA)
Dans Chrome ou Edge, sur http://localhost/festivals-belgique/pwa/, cliquer sur l'icône **Installer** à droite de la barre d'adresse.

---

## Organisation des fichiers

```
festivals-belgique/
├── base-de-donnees/
│   └── festivals_belgique.sql     Création des 2 tables + 24 festivals
│
├── api/                           API REST (Slim 4)
│   ├── index.php                  Point d'entrée : configuration de Slim + toutes les routes
│   ├── .htaccess                  Envoie toutes les URLs vers index.php
│   ├── config.php                 Identifiants MySQL
│   ├── composer.json              Liste des dépendances (Slim)
│   ├── vendor/                    Slim, déjà inclus
│   └── src/
│       ├── Database.php           Connexion PDO
│       ├── Models/
│       │   ├── Festival.php       Requêtes SQL sur la table festivals
│       │   └── Genre.php          Requêtes SQL sur la table genres
│       └── Controllers/
│           ├── Controller.php     Méthode json() commune
│           ├── FestivalController.php
│           └── GenreController.php
│
└── pwa/                           Application (HTML / CSS / JS)
    ├── index.html                 Liste des festivals + recherche et filtres
    ├── festival.html              Fiche d'un festival
    ├── explorer.html              Genres et provinces
    ├── genre.html                 Festivals d'un genre
    ├── formulaire.html            Ajouter / modifier un festival
    ├── manifest.json              Manifeste de la PWA
    ├── sw.js                      Service worker (cache)
    ├── css/style.css
    ├── js/api.js                  Tous les appels à l'API (fetch)
    ├── js/commun.js               Fonctions partagées + enregistrement du service worker
    ├── js/accueil.js, festival.js, explorer.js, genre.js, formulaire.js   (1 fichier par page)
    ├── icons/                     Icônes 32, 180, 192, 512 et 512 « maskable »
    └── fonts/                     Polices Bowlby One et DM Sans (pour le hors ligne)
```

---

## Base de données

```
genres                              festivals
─────────────────────               ───────────────────────────────
id            INT  PK   ◄────┐      id              INT  PK
nom           VARCHAR(50)    │      nom             VARCHAR(100)
description   VARCHAR(255)   │      ville           VARCHAR(80)
                             │      province        VARCHAR(50)
                             │      mois            TINYINT   (1 à 12)
                             │      duree_jours     TINYINT
                             │      annee_creation  SMALLINT  (peut être NULL)
                             │      description     TEXT
                             │      site_web        VARCHAR(255)
                             └───── genre_id        INT  FK → genres.id
```

Relation **1-N** : un genre regroupe plusieurs festivals ; chaque festival a un genre principal.

---

## Points terminaux de l'API

URL de base : `http://localhost/festivals-belgique/api`

| Méthode | URL | Rôle | Page de la PWA |
|---|---|---|---|
| GET | `/festivals` | Liste des festivals (filtres facultatifs `genre`, `province`, `recherche`) | Accueil |
| GET | `/festivals/{id}` | Un festival | Fiche festival, formulaire (modification) |
| GET | `/genres` | Genres + nombre de festivals | Explorer, filtres de l'accueil, formulaire |
| GET | `/genres/{id}/festivals` | Un genre et ses festivals | Page d'un genre |
| GET | `/provinces` | Provinces + nombre de festivals | Explorer, filtre de l'accueil |
| POST | `/festivals` | Ajouter un festival | Formulaire |
| PUT | `/festivals/{id}` | Modifier un festival | Formulaire |
| DELETE | `/festivals/{id}` | Supprimer un festival | Fiche festival (bouton Supprimer) |

Exemples :
- `GET /festivals?province=Liège` → festivals de la province de Liège
- `GET /festivals?genre=5&recherche=gand` → festivals de jazz dont le nom ou la ville contient « gand »

Exemple de réponse `GET /festivals/6` :

```json
{
    "id": 6,
    "nom": "Les Ardentes",
    "ville": "Liège",
    "province": "Liège",
    "mois": 7,
    "duree_jours": 4,
    "annee_creation": 2006,
    "description": "Le festival hip-hop et urbain de Liège, au parc de la Boverie.",
    "site_web": "https://www.lesardentes.be",
    "genre_id": 3,
    "genre": "Hip-hop / Urbain"
}
```

Corps JSON attendu pour POST et PUT (champs avec * obligatoires) :

```json
{
    "nom": "Inc'Rock *", "ville": "Incourt *", "province": "Brabant wallon *",
    "mois": 5, "duree_jours": 3, "genre_id": 1,
    "annee_creation": 2002, "description": "...", "site_web": "https://..."
}
```

### Statuts HTTP

| Code | Quand |
|---|---|
| 200 OK | Lecture, modification ou suppression réussie |
| 201 Created | Festival ajouté |
| 400 Bad Request | Données invalides (la réponse liste les erreurs dans `details`) |
| 404 Not Found | Festival, genre ou route inexistant |
| 405 Method Not Allowed | Mauvaise méthode HTTP sur une route existante |
| 500 Internal Server Error | Erreur du serveur ou base de données inaccessible |

Toutes les erreurs ont la forme `{ "erreur": "message" }`.

---

## Technologies

- **API** : PHP 8, Slim 4, slim/psr7, PDO, MySQL (XAMPP)
- **PWA** : HTML, CSS (responsive, sans framework), JavaScript (fetch, async/await), manifest, service worker
- **Polices** : Bowlby One et DM Sans (licence libre SIL OFL)
- **Couleurs** : Pistachio Milk `#f4f0a8` et Cherry Punch `#a60043`

> Les informations sur les festivals (ville, mois habituel, durée, année de création) sont indicatives. Elles servent de données de démonstration.
