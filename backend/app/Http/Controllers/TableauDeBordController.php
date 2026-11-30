<?php

namespace App\Http\Controllers;

use App\Models\Alimentation;
use App\Models\Animal;
use App\Models\Production;
use App\Models\Reproduction;
use App\Models\Traitement;
use Illuminate\Http\Request;

/**
 * Renvoie en UNE SEULE requête toutes les données du tableau de bord.
 * L'admin voit tout ; un éleveur ne voit que ses propres élevages.
 */
class TableauDeBordController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();
        $admin = $user->isAdmin();

        // Filtre pour les tables liées directement à un élevage
        $parElevage = fn ($q) => $admin
            ? $q
            : $q->whereHas('elevage', fn ($e) => $e->where('user_id', $user->id));

        // Filtre pour les tables liées à un animal (animal -> élevage)
        $parAnimal = fn ($q) => $admin
            ? $q
            : $q->whereHas('animal.elevage', fn ($e) => $e->where('user_id', $user->id));

        // 60 jours suffisent pour les graphiques
        $depuis = now()->subDays(60)->toDateString();

        // L'animal n'a plus de nom : on prend son code et son type
        $champsAnimal = 'animal:id,numero_identification,espece';

        return response()->json([
            'animaux' => $parElevage(Animal::query())->get(),

            'traitements' => $parAnimal(Traitement::with($champsAnimal))
                ->latest('id')->limit(300)->get(),

            'alimentations' => $parElevage(Alimentation::query())
                ->where('date_alimentation', '>=', $depuis)->get(),

            'productions' => $parElevage(Production::query())
                ->where('date_production', '>=', $depuis)->get(),

            'reproductions' => $parAnimal(Reproduction::with($champsAnimal))
                ->latest('id')->limit(300)->get(),
        ]);
    }
}