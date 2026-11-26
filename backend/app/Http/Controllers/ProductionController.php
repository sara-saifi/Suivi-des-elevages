<?php

namespace App\Http\Controllers;

use App\Models\Production;
use Illuminate\Http\Request;

class ProductionController extends Controller
{
    private function regles(): array
    {
        return [
            'animal_id' => 'required|exists:animals,id',
            'type' => 'required|string|max:100',
            'quantite' => 'required|numeric|min:0',
            'unite' => 'required|string|max:50',
            'date_production' => 'required|date',
        ];
    }

    public function index(Request $request)
    {
        $query = Production::with('animal:id,identifiant');

        if (! $request->user()->isAdmin()) {
            $userId = $request->user()->id;
            $query->whereHas('animal.elevage', fn ($q) => $q->where('user_id', $userId));
        }

        return $query->latest('date_production')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->regles());
        $this->verifierAnimal($request, $data['animal_id']);

        return response()->json(Production::create($data), 201);
    }

    public function show(Request $request, Production $production)
    {
        $this->verifierAnimal($request, $production->animal_id);

        return $production->load('animal:id,identifiant');
    }

    public function update(Request $request, Production $production)
    {
        $this->verifierAnimal($request, $production->animal_id);

        $data = $request->validate($this->regles());
        $this->verifierAnimal($request, $data['animal_id']);

        $production->update($data);

        return $production;
    }

    public function destroy(Request $request, Production $production)
    {
        $this->verifierAnimal($request, $production->animal_id);

        $production->delete();

        return response()->json(['message' => 'Production supprimée.']);
    }
}