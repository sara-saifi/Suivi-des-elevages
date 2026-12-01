<?php

namespace App\Http\Controllers;

use App\Models\Production;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductionController extends Controller
{
    private function regles(Request $request): array
    {
        $req = $this->obligatoire($request);

        return [
            'elevage_id' => [$req, 'integer', 'exists:elevages,id'],
            'animal_id' => ['nullable', 'integer', 'exists:animals,id'],
            'type' => [$req, Rule::in(Production::TYPES)],
            'quantite' => [$req, 'numeric', 'gt:0'],
            'unite' => [$req, Rule::in(Production::UNITES)],
            'date_production' => [$req, 'date', 'before_or_equal:today'],
            'observations' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /** GET /api/productions */
    public function index(Request $request)
    {
        return Production::visiblesPar($request->user())
            ->with(['elevage:id,nom', 'animal:id,numero_identification,espece'])
            ->when($request->filled('elevage_id'), fn ($q) => $q->where('elevage_id', $request->elevage_id))
            ->when($request->filled('animal_id'), fn ($q) => $q->where('animal_id', $request->animal_id))
            ->when($request->filled('type'), fn ($q) => $q->where('type', $request->type))
            ->when($request->filled('date_debut'), fn ($q) => $q->whereDate('date_production', '>=', $request->date_debut))
            ->when($request->filled('date_fin'), fn ($q) => $q->whereDate('date_production', '<=', $request->date_fin))
            ->latest('date_production')
            ->paginate($this->parPage($request));
    }

    /** POST /api/productions */
    public function store(Request $request)
    {
        $data = $request->validate($this->regles($request));
        $this->elevageAutorise($request, $data['elevage_id']);
        $this->verifierAnimalDansElevage($data['animal_id'] ?? null, $data['elevage_id']);

        $production = Production::create($data);

        return response()->json($production->load(['elevage:id,nom', 'animal:id,numero_identification,espece']), 201);
    }

    /** GET /api/productions/{id} */
    public function show(Request $request, Production $production)
    {
        $this->elevageAutorise($request, $production->elevage_id);

        return $production->load(['elevage:id,nom', 'animal:id,numero_identification,espece']);
    }

    /** PUT /api/productions/{id} */
    public function update(Request $request, Production $production)
    {
        $this->elevageAutorise($request, $production->elevage_id);
        $data = $request->validate($this->regles($request));

        $elevageId = $data['elevage_id'] ?? $production->elevage_id;
        $animalId = array_key_exists('animal_id', $data) ? $data['animal_id'] : $production->animal_id;

        $this->elevageAutorise($request, $elevageId);
        $this->verifierAnimalDansElevage($animalId, $elevageId);

        $production->update($data);

        return $production->load(['elevage:id,nom', 'animal:id,numero_identification,espece']);
    }

    /** DELETE /api/productions/{id} */
    public function destroy(Request $request, Production $production)
    {
        $this->elevageAutorise($request, $production->elevage_id);
        $production->delete();

        return response()->json(['message' => 'Production supprimée.']);
    }
}