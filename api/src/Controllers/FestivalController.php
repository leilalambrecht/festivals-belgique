<?php
namespace App\Controllers;

use App\Models\Festival;
use App\Models\Genre;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class FestivalController extends Controller
{
    public function __construct(private Festival $festivals, private Genre $genres) {}

    /** GET /festivals?genre=&province=&recherche= → liste filtrée */
    public function liste(Request $request, Response $response): Response
    {
        $filtres = $request->getQueryParams(); // paramètres après le « ? » de l'URL
        return $this->json($response, $this->festivals->tous($filtres));
    }

    /** GET /festivals/{id} → un festival */
    public function detail(Request $request, Response $response, array $args): Response
    {
        $festival = $this->festivals->parId((int) $args['id']);

        if ($festival === null) {
            return $this->json($response, ['erreur' => 'Festival introuvable'], 404);
        }
        return $this->json($response, $festival);
    }

    /** GET /provinces → provinces et nombre de festivals */
    public function provinces(Request $request, Response $response): Response
    {
        return $this->json($response, $this->festivals->provinces());
    }

    /** POST /festivals → ajoute un festival (données envoyées en JSON) */
    public function ajouter(Request $request, Response $response): Response
    {
        $donnees = (array) $request->getParsedBody();

        $erreurs = $this->valider($donnees);
        if ($erreurs) {
            return $this->json($response, ['erreur' => 'Données invalides', 'details' => $erreurs], 400);
        }

        $id = $this->festivals->ajouter($donnees);
        return $this->json($response, $this->festivals->parId($id), 201); // 201 = créé
    }

    /** PUT /festivals/{id} → modifie un festival */
    public function modifier(Request $request, Response $response, array $args): Response
    {
        $id = (int) $args['id'];
        if ($this->festivals->parId($id) === null) {
            return $this->json($response, ['erreur' => 'Festival introuvable'], 404);
        }

        $donnees = (array) $request->getParsedBody();
        $erreurs = $this->valider($donnees);
        if ($erreurs) {
            return $this->json($response, ['erreur' => 'Données invalides', 'details' => $erreurs], 400);
        }

        $this->festivals->modifier($id, $donnees);
        return $this->json($response, $this->festivals->parId($id));
    }

    /** DELETE /festivals/{id} → supprime un festival */
    public function supprimer(Request $request, Response $response, array $args): Response
    {
        if (!$this->festivals->supprimer((int) $args['id'])) {
            return $this->json($response, ['erreur' => 'Festival introuvable'], 404);
        }
        return $this->json($response, ['message' => 'Festival supprimé']);
    }

    /** Vérifie les données reçues et renvoie la liste des erreurs (vide si tout est bon) */
    private function valider(array $d): array
    {
        $erreurs = [];

        foreach (['nom', 'ville', 'province', 'mois', 'duree_jours', 'genre_id'] as $champ) {
            if (!isset($d[$champ]) || trim((string) $d[$champ]) === '') {
                $erreurs[] = "Le champ « $champ » est obligatoire";
            }
        }
        if ($erreurs) {
            return $erreurs;
        }

        if (!ctype_digit((string) $d['mois']) || $d['mois'] < 1 || $d['mois'] > 12) {
            $erreurs[] = 'Le mois doit être un nombre entre 1 et 12';
        }
        if (!ctype_digit((string) $d['duree_jours']) || $d['duree_jours'] < 1) {
            $erreurs[] = 'La durée doit être d\'au moins 1 jour';
        }
        if (!empty($d['annee_creation']) && (!ctype_digit((string) $d['annee_creation'])
                || $d['annee_creation'] < 1900 || $d['annee_creation'] > (int) date('Y'))) {
            $erreurs[] = "L'année de création n'est pas valide";
        }
        if ($this->genres->parId((int) $d['genre_id']) === null) {
            $erreurs[] = "Ce genre n'existe pas";
        }

        return $erreurs;
    }
}
