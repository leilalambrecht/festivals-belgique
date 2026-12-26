<?php
namespace App\Models;

use PDO;

/**
 * Modèle Festival : toutes les requêtes SQL sur la table « festivals ».
 */
class Festival
{
    /** Colonnes que l'utilisateur peut remplir (POST et PUT) */
    public const CHAMPS = ['nom', 'ville', 'province', 'mois', 'duree_jours',
                           'annee_creation', 'description', 'site_web', 'genre_id'];

    /** Début commun des SELECT : on joint la table genres pour avoir le nom du genre */
    private const SELECT = "SELECT f.*, g.nom AS genre
                            FROM festivals f
                            JOIN genres g ON g.id = f.genre_id";

    public function __construct(private PDO $pdo) {}

    /**
     * Liste des festivals avec 3 filtres facultatifs :
     *   genre (id), province (nom), recherche (dans le nom ou la ville)
     */
    public function tous(array $filtres = []): array
    {
        $conditions = [];
        $valeurs = [];

        if (!empty($filtres['genre'])) {
            $conditions[] = 'f.genre_id = :genre';
            $valeurs['genre'] = $filtres['genre'];
        }
        if (!empty($filtres['province'])) {
            $conditions[] = 'f.province = :province';
            $valeurs['province'] = $filtres['province'];
        }
        if (!empty($filtres['recherche'])) {
            $conditions[] = '(f.nom LIKE :recherche OR f.ville LIKE :recherche2)';
            $valeurs['recherche'] = '%' . $filtres['recherche'] . '%';
            $valeurs['recherche2'] = '%' . $filtres['recherche'] . '%';
        }

        $sql = self::SELECT;
        if ($conditions) {
            $sql .= ' WHERE ' . implode(' AND ', $conditions);
        }
        $sql .= ' ORDER BY f.mois, f.nom';

        $requete = $this->pdo->prepare($sql);
        $requete->execute($valeurs);
        return $requete->fetchAll();
    }

    /** Un festival par son id (ou null) */
    public function parId(int $id): ?array
    {
        $requete = $this->pdo->prepare(self::SELECT . ' WHERE f.id = :id');
        $requete->execute(['id' => $id]);

        return $requete->fetch() ?: null;
    }

    /** Les provinces qui ont au moins un festival, avec le nombre de festivals */
    public function provinces(): array
    {
        $sql = "SELECT province, COUNT(*) AS nb_festivals
                FROM festivals
                GROUP BY province
                ORDER BY province";

        return $this->pdo->query($sql)->fetchAll();
    }

    /** Ajoute un festival et renvoie son nouvel id */
    public function ajouter(array $donnees): int
    {
        $sql = "INSERT INTO festivals (nom, ville, province, mois, duree_jours, annee_creation, description, site_web, genre_id)
                VALUES (:nom, :ville, :province, :mois, :duree_jours, :annee_creation, :description, :site_web, :genre_id)";

        $this->pdo->prepare($sql)->execute($this->garderChamps($donnees));
        return (int) $this->pdo->lastInsertId();
    }

    /** Modifie un festival existant */
    public function modifier(int $id, array $donnees): void
    {
        $sql = "UPDATE festivals SET
                    nom = :nom, ville = :ville, province = :province, mois = :mois,
                    duree_jours = :duree_jours, annee_creation = :annee_creation,
                    description = :description, site_web = :site_web, genre_id = :genre_id
                WHERE id = :id";

        $valeurs = $this->garderChamps($donnees);
        $valeurs['id'] = $id;
        $this->pdo->prepare($sql)->execute($valeurs);
    }

    /** Supprime un festival. Renvoie false s'il n'existait pas. */
    public function supprimer(int $id): bool
    {
        $requete = $this->pdo->prepare('DELETE FROM festivals WHERE id = :id');
        $requete->execute(['id' => $id]);

        return $requete->rowCount() > 0;
    }

    /** Garde uniquement les colonnes autorisées ; un champ vide devient NULL */
    private function garderChamps(array $donnees): array
    {
        $resultat = [];
        foreach (self::CHAMPS as $champ) {
            $valeur = $donnees[$champ] ?? null;
            $resultat[$champ] = ($valeur === '') ? null : $valeur;
        }
        return $resultat;
    }
}
