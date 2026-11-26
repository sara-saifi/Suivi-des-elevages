<?php

namespace App\Http\Controllers;

use App\Models\Traitement;
use Illuminate\Http\Request;

class TraitementController extends Controller
{
    private function regles(): array
    {
        return [
            'animal_id' => 'required|exists:animals,id',
            'type' => 'required|string|max:100',
            'medicament' => 'nullable|string|max:255',
            'date_traitement' => 'required|date',
            'veterinaire' => 'nullable|string|max:255',
            'remarques' => 'nullable|string',
        ];
    }

    public function index(Request $request)
    {
        $query = Traitement::with('animal:id,identifiant');

        if (! $request->user()->isAdmin()) {
            $userId = $request->user()->id;
            $query->whereHas('animal.elevage', fn ($q) => $q->where('user_id', $userId));
        }

        return $query->latest('date_traitement')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->regles());
        $this->verifierAnimal($request, $data['animal_id']);

        return response()->json(Traitement::create($data), 201);
    }

    public function show(Request $request, Traitement $traitement)
    {
        $this->verifierAnimal($request, $traitement->animal_id);

        return $traitement->load('animal:id,identifiant');
    }

    public function update(Request $request, Traitement $traitement)
    {
        $this->verifierAnimal($request, $traitement->animal_id);

        $data = $request->validate($this->regles());
        $this->verifierAnimal($request, $data['animal_id']);

        $traitement->update($data);

        return $traitement;
    }

    public function destroy(Request $request, Traitement $traitement)
    {
        $this->verifierAnimal($request, $traitement->animal_id);

        $traitement->delete();

        return response()->json(['message' => 'Traitement supprimé.']);
    }
}