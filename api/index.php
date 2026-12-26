<?php
/**
 * API REST « Festivals de Belgique » — point d'entrée unique.
 * Grâce au fichier .htaccess, toutes les URLs de l'API arrivent ici,
 * puis Slim choisit la bonne route.
 */

use App\Controllers\FestivalController;
use App\Controllers\GenreController;
use App\Database;
use App\Models\Festival;
use App\Models\Genre;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Exception\HttpException;
use Slim\Factory\AppFactory;

// Charge Slim (dossier vendor) et nos classes (dossier src)
require __DIR__ . '/vendor/autoload.php';

$app = AppFactory::create();

// L'API est dans un sous-dossier de htdocs : on donne ce chemin à Slim
// (par exemple /festivals-belgique/api)
$app->setBasePath(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])));

// Permet de lire le JSON envoyé par la PWA en POST et en PUT
$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();

// ------------------------------------------------------------------
// Erreurs : toujours une réponse JSON avec le bon statut HTTP
// ------------------------------------------------------------------
$errorMiddleware = $app->addErrorMiddleware(false, true, true);
$errorMiddleware->setDefaultErrorHandler(function (Request $request, Throwable $exception) use ($app) {
    // Erreur prévue par Slim (404 route inconnue, 405 mauvaise méthode) ou erreur du serveur (500)
    $statut = $exception instanceof HttpException ? $exception->getCode() : 500;
    $messages = [404 => 'Cette route n\'existe pas', 405 => 'Méthode HTTP non autorisée sur cette route'];
    $message = $messages[$statut] ?? 'Erreur du serveur';

    $response = $app->getResponseFactory()->createResponse($statut);
    $response->getBody()->write(json_encode(['erreur' => $message], JSON_UNESCAPED_UNICODE));
    return $response->withHeader('Content-Type', 'application/json; charset=utf-8');
});

// ------------------------------------------------------------------
// CORS : autorise la PWA à appeler l'API même depuis une autre adresse
// ------------------------------------------------------------------
$app->add(function (Request $request, $handler) {
    // Le navigateur envoie parfois une requête OPTIONS « de vérification » : on répond juste OK
    if ($request->getMethod() === 'OPTIONS') {
        $response = new \Slim\Psr7\Response();
    } else {
        $response = $handler->handle($request);
    }
    return $response
        ->withHeader('Access-Control-Allow-Origin', '*')
        ->withHeader('Access-Control-Allow-Headers', 'Content-Type')
        ->withHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
});

// ------------------------------------------------------------------
// Création des objets : connexion → modèles → contrôleurs
// ------------------------------------------------------------------
try {
    $pdo = Database::connexion();
} catch (PDOException $e) {
    // MySQL éteint ou base pas importée : on répond quand même en JSON
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: *');
    echo json_encode(['erreur' => 'Base de données inaccessible'], JSON_UNESCAPED_UNICODE);
    exit;
}

$festivalModel = new Festival($pdo);
$genreModel = new Genre($pdo);

$festivals = new FestivalController($festivalModel, $genreModel);
$genres = new GenreController($genreModel, $festivalModel);

// ------------------------------------------------------------------
// Routes
// ------------------------------------------------------------------
$app->get('/festivals', [$festivals, 'liste']);
$app->get('/festivals/{id:[0-9]+}', [$festivals, 'detail']);
$app->post('/festivals', [$festivals, 'ajouter']);
$app->put('/festivals/{id:[0-9]+}', [$festivals, 'modifier']);
$app->delete('/festivals/{id:[0-9]+}', [$festivals, 'supprimer']);

$app->get('/genres', [$genres, 'liste']);
$app->get('/genres/{id:[0-9]+}/festivals', [$genres, 'festivals']);

$app->get('/provinces', [$festivals, 'provinces']);

$app->run();
