<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/**
 * Envoi et suppression de la photo d'un animal.
 * Les fichiers sont rangés dans storage/app/public/animaux
 */
class AnimalPhotoController extends Controller
{
    // POST /api/animals/{animal}/photo
    public function store(Request $request, Animal $animal)
    {
        $this->verifierProprietaire($request, $animal);

        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ], [
            'photo.required' => 'Choisissez une photo.',
            'photo.image' => 'Le fichier doit être une image.',
            'photo.mimes' => 'Formats acceptés : JPG, PNG ou WEBP.',
            'photo.max' => 'La photo ne doit pas dépasser 4 Mo.',
        ]);

        // On supprime l'ancienne photo
        if ($animal->photo) {
            Storage::disk('public')->delete($animal->photo);
        }

        $chemin = $request->file('photo')->store('animaux', 'public');
        $animal->forceFill(['photo' => $chemin])->save();

        return response()->json([
            'message' => 'Photo enregistrée.',
            'photo' => $chemin,
        ]);
    }

    // DELETE /api/animals/{animal}/photo
    public function destroy(Request $request, Animal $animal)
    {
        $this->verifierProprietaire($request, $animal);

        if ($animal->photo) {
            Storage::disk('public')->delete($animal->photo);
            $animal->forceFill(['photo' => null])->save();
        }

        return response()->json(['message' => 'Photo supprimée.']);
    }

    // Un éleveur ne peut toucher qu'à ses propres animaux (l'admin à tous)
    private function verifierProprietaire(Request $request, Animal $animal): void
    {
        $user = $request->user();
        if (! $user->isAdmin() && $animal->elevage?->user_id !== $user->id) {
            abort(403, 'Cet animal ne vous appartient pas.');
        }
    }
}