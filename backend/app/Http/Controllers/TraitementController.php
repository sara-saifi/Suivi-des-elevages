<?php

namespace App\Http\Controllers;

use App\Models\Traitement;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TraitementController extends Controller
{
    private function regles(Request $request): array
    {
        $req = $this->obligatoire($request);

        return [
            'animal_id' => [$req, 'integer', 'exists:animals,id'],
            'type' => [$req, Rule::in(Traitement::TYPES)],
            'produit' => [$req, 'string', 'max:255'],
            'dose' => ['nullable', 'string', 'max:100'],
            'date_traitement' => [$req, 'date'],
            'prochaine_date' => ['nullable', 'date', 'after:date_traitement'],
            'veterinaire' => ['nullable', 'string', 'max:255'],
            'cout' => ['nullable', 'numeric', 'min:0'],
            'observations' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /** GET /api/traitements */
    public function index(Request $request)
    {
        return Traitement::visiblesPar($request->user())
            ->with('animal:id,numero_identification,espece,elevage_id')
            ->when($request->filled('animal_id'), fn ($q) => $q->where('animal_id', $request->animal_id))
            ->when($request->filled('type'), fn ($q) => $q->where('type', $request->type))
            ->when($request->boolean('a_venir'), fn ($q) => $q->whereDate('prochaine_date', '>=', today()))
            ->latest('date_traitement')
            ->paginate($this->parPage($request));
    }

    /** POST /api/traitements */
    public function store(Request $request)
    {
        $data = $request->validate($this->regles($request));
        $this->animalAutorise($request, $data['animal_id']);

        $traitement = Traitement::create($data);

        return response()->json($traitement->load('animal:id,numero_identification,espece'), 201);
    }

    /** GET /api/traitements/{id} */
    public function show(Request $request, Traitement $traitement)
    {
        $this->animalAutorise($request, $traitement->animal_id);

        return $traitement->load('animal:id,numero_identification,espece');
    }

    /** PUT /api/traitements/{id} */
    public function update(Request $request, Traitement $traitement)
    {
        $this->animalAutorise($request, $traitement->animal_id);
        $data = $request->validate($this->regles($request));

        if (isset($data['animal_id'])) {
            $this->animalAutorise($request, $data['animal_id']);
        }

        $traitement->update($data);

        return $traitement->load('animal:id,numero_identification,espece');
    }

    /** DELETE /api/traitements/{id} */
    public function destroy(Request $request, Traitement $traitement)
    {
        $this->animalAutorise($request, $traitement->animal_id);
        $traitement->delete();

        return response()->json(['message' => 'Traitement supprimé.']);
    }
}