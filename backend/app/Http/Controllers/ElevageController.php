<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Elevage;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ElevageController extends Controller
{
    // Chaque élevage est spécialisé dans un type d'animal
    public const TYPES = ['bovin', 'ovin', 'caprin', 'avicole'];

    // GET /api/elevages
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Elevage::query()->latest('id');

        // Un éleveur voit seulement SES élevages ; l'admin voit tout
        if (! $user->isAdmin()) {
            $query->where('user_id', $user->id);
        }
        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        $parPage = min(max((int) $request->input('per_page', 15), 1), 100);

        return response()->json($query->paginate($parPage));
    }

    // POST /api/elevages
    public function store(Request $request)
    {
        $donnees = $request->validate($this->reglesElevage());

        $elevage = new Elevage($donnees);
        $elevage->user_id = $request->user()->id;
        $elevage->save();

        return response()->json($elevage, 201);
    }

    // GET /api/elevages/{elevage}
    public function show(Request $request, Elevage $elevage)
    {
        $this->controlerElevage($request, $elevage);

        return response()->json($elevage);
    }

    // PUT /api/elevages/{elevage}
    public function update(Request $request, Elevage $elevage)
    {
        $this->controlerElevage($request, $elevage);

        $donnees = $request->validate($this->reglesElevage(true));
        $elevage->update($donnees);

        // Si le type change, tous ses animaux changent de type aussi
        if ($elevage->wasChanged('type')) {
            Animal::where('elevage_id', $elevage->id)->update(['espece' => $elevage->type]);
        }

        return response()->json($elevage);
    }

    // DELETE /api/elevages/{elevage}
    public function destroy(Request $request, Elevage $elevage)
    {
        $this->controlerElevage($request, $elevage);
        $elevage->delete();

        return response()->json(['message' => 'Élevage supprimé.']);
    }

    /* ---------- Validation ---------- */
    private function reglesElevage(bool $modification = false): array
    {
        $obligatoire = $modification ? 'sometimes' : 'required';

        return [
            'nom' => [$obligatoire, 'string', 'max:150'],
            'type' => [$obligatoire, Rule::in(self::TYPES)],
            'localisation' => ['nullable', 'string', 'max:150'],
            'capacite' => ['nullable', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /* ---------- Sécurité ---------- */
    private function controlerElevage(Request $request, Elevage $elevage): void
    {
        $user = $request->user();

        if (! $user->isAdmin() && $elevage->user_id !== $user->id) {
            abort(403, 'Cet élevage ne vous appartient pas.');
        }
    }
}