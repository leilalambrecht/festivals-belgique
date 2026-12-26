<?php
namespace App;

use PDO;

/**
 * Crée la connexion PDO à la base de données.
 */
class Database
{
    public static function connexion(): PDO
    {
        $config = require __DIR__ . '/../config.php';

        $pdo = new PDO(
            "mysql:host={$config['host']};dbname={$config['dbname']};charset=utf8mb4",
            $config['user'],
            $config['password']
        );

        // Une erreur SQL déclenche une exception (au lieu d'échouer en silence)
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        // Les résultats sont des tableaux associatifs : ['nom' => 'Dour', ...]
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

        return $pdo;
    }
}
