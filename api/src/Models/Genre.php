<?php
namespace App\Models;

use PDO;

/**
 * Modèle Genre : toutes les requêtes SQL sur la table « genres ».
 */
class Genre
{
    public function __construct(private PDO $pdo) {}

    /** Tous les genres, avec le nombre de festivals de chacun */
    public function tous(): array
    {
        $sql = "SELECT g.id, g.nom, g.description, COUNT(f.id) AS nb_festivals
                FROM genres g
                LEFT JOIN festivals f ON f.genre_id = g.id
                GROUP BY g.id, g.nom, g.description
                ORDER BY g.nom";

        return $this->pdo->query($sql)->fetchAll();
    }

    /** Un genre par son id (ou null s'il n'existe pas) */
    public function parId(int $id): ?array
    {
        $requete = $this->pdo->prepare("SELECT id, nom, description FROM genres WHERE id = :id");
        $requete->execute(['id' => $id]);

        return $requete->fetch() ?: null;
    }
}
