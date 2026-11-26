<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Elevage;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

abstract class Controller
{
    /** Erreur 403 si l'utilisateur n'est ni admin ni propriétaire. */
    protected function autoriser(Request $request, ?int $proprietaireId): void
    {
        $user = $request->user();

        abort_unless(
            $user->isAdmin() || (int) $proprietaireId === (int) $user->id,
            403,
            'Accès refusé : cette ressource ne vous appartient pas.'
        );
    }

    /** Récupère un élevage et vérifie qu'il appartient à l'utilisateur. */
    protected function elevageAutorise(Request $request, int $elevageId): Elevage
    {
        $elevage = Elevage::findOrFail($elevageId);
        $this->autoriser($request, $elevage->user_id);

        return $elevage;
    }

    /** Récupère un animal et vérifie qu'il appartient à l'utilisateur. */
    protected function animalAutorise(Request $request, int $animalId): Animal
    {
        $animal = Animal::with('elevage')->findOrFail($animalId);
        $this->autoriser($request, $animal->elevage->user_id);

        return $animal;
    }

    /** Vérifie qu'un animal (facultatif) fait partie de l'élevage indiqué. */
    protected function verifierAnimalDansElevage(?int $animalId, int $elevageId): void
    {
        if ($animalId && (int) Animal::whereKey($animalId)->value('elevage_id') !== (int) $elevageId) {
            throw ValidationException::withMessages([
                'animal_id' => "Cet animal n'appartient pas à l'élevage sélectionné.",
            ]);
        }
    }

    /** Nombre d'éléments par page (15 par défaut, 100 maximum). */
    protected function parPage(Request $request): int
    {
        return min(max($request->integer('per_page', 15), 1), 100);
    }

    /** "required" pour un ajout (POST), "sometimes" pour une modification (PUT). */
    protected function obligatoire(Request $request): string
    {
        return $request->isMethod('post') ? 'required' : 'sometimes';
    }
}