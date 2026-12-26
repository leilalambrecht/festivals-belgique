<?php
namespace App\Controllers;

use Psr\Http\Message\ResponseInterface as Response;

/**
 * Classe parent des contrôleurs : une seule méthode pour répondre en JSON.
 */
abstract class Controller
{
    /**
     * Écrit $donnees en JSON dans la réponse, avec le statut HTTP voulu.
     * Exemples : 200 OK, 201 créé, 400 données invalides, 404 introuvable.
     */
    protected function json(Response $response, mixed $donnees, int $statut = 200): Response
    {
        $response->getBody()->write(
            json_encode($donnees, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT)
        );

        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($statut);
    }
}
