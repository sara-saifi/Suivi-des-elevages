<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Elevage;
use Illuminate\Http\Request;

abstract class Controller
{
    // Un éleveur ne peut agir que sur ses propres élevages ; l'admin sur tous
    protected function verifierElevage(Request $request, int $elevageId): void
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return;
        }

        abort_unless(
            Elevage::where('id', $elevageId)->where('user_id', $user->id)->exists(),
            403,
            'Accès refusé.'
        );
    }

    protected function verifierAnimal(Request $request, int $animalId): void
    {
        $animal = Animal::findOrFail($animalId);
        $this->verifierElevage($request, $animal->elevage_id);
    }
}