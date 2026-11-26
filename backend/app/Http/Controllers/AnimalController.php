<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use Illuminate\Http\Request;

class AnimalController extends Controller
{
    private function regles(): array
    {
        return [
            'elevage_id' => 'required|exists:elevages,id',
            'identifiant' => 'required|string|max:100',
            'espece' => 'required|string|max:100',
            'race' => 'nullable|string|max:100',
            'sexe' => 'required|in:male,femelle',
            'date_naissance' => 'nullable|date',
            'statut' => 'nullable|string|max:50',
        ];
    }

    public function index(Request $request)
    {
        $query = Animal::with('elevage:id,nom');

        if (! $request->user()->isAdmin()) {
            $userId = $request->user()->id;
            $query->whereHas('elevage', fn ($q) => $q->where('user_id', $userId));
        }

        return $query->latest()->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->regles());
        $this->verifierElevage($request, $data['elevage_id']);

        return response()->json(Animal::create($data), 201);
    }

    public function show(Request $request, Animal $animal)
    {
        $this->verifierElevage($request, $animal->elevage_id);

        return $animal->load(['elevage:id,nom', 'traitements', 'productions']);
    }

    public function update(Request $request, Animal $animal)
    {
        $this->verifierElevage($request, $animal->elevage_id);

        $data = $request->validate($this->regles());
        $this->verifierElevage($request, $data['elevage_id']);

        $animal->update($data);

        return $animal;
    }

    public function destroy(Request $request, Animal $animal)
    {
        $this->verifierElevage($request, $animal->elevage_id);

        $animal->delete();

        return response()->json(['message' => 'Animal supprimé.']);
    }
}