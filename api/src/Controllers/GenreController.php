<?php
namespace App\Controllers;

use App\Models\Festival;
use App\Models\Genre;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class GenreController extends Controller
{
    public function __construct(private Genre $genres, private Festival $festivals) {}

    /** GET /genres → liste des genres */
    public function liste(Request $request, Response $response): Response
    {
        return $this->json($response, $this->genres->tous());
    }

    /** GET /genres/{id}/festivals → un genre et ses festivals */
    public function festivals(Request $request, Response $response, array $args): Response
    {
        $genre = $this->genres->parId((int) $args['id']);

        if ($genre === null) {
            return $this->json($response, ['erreur' => 'Genre introuvable'], 404);
        }

        $genre['festivals'] = $this->festivals->tous(['genre' => $genre['id']]);
        return $this->json($response, $genre);
    }
}
