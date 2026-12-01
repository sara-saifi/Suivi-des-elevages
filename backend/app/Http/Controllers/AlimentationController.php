<?php

namespace App\Http\Controllers;

use App\Models\Alimentation;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AlimentationController extends Controller
{
    private function regles(Request $request): array
    {
        $req = $this->obligatoire($request);

        return [
            'elevage_id' => [$req, 'integer', 'exists:elevages,id'],
            'animal_id' => ['nullable', 'integer', 'exists:animals,id'],
            'aliment' => [$req, 'string', 'max:255'],
            'quantite' => [$req, 'numeric', 'gt:0'],
            'unite' => ['sometimes', Rule::in(['kg', 'L', 'botte', 'sac'])],
            'date_alimentation' => [$req, 'date', 'before_or_equal:today'],
            'cout' => ['nullable', 'numeric', 'min:0'],
            'observations' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /** GET /api/alimentations */
    public function index(Request $request)
    {
        return Alimentation::visiblesPar($request->user())
            ->with(['elevage:id,nom', 'animal:id,numero_identification,espece'])
            ->when($request->filled('elevage_id'), fn ($q) => $q->where('elevage_id', $request->elevage_id))
            ->when($request->filled('animal_id'), fn ($q) => $q->where('animal_id', $request->animal_id))
            ->when($request->filled('date_debut'), fn ($q) => $q->whereDate('date_alimentation', '>=', $request->date_debut))
            ->when($request->filled('date_fin'), fn ($q) => $q->whereDate('date_alimentation', '<=', $request->date_fin))
            ->latest('date_alimentation')
            ->paginate($this->parPage($request));
    }

    /** POST /api/alimentations */
    public function store(Request $request)
    {
        $data = $request->validate($this->regles($request));
        $this->elevageAutorise($request, $data['elevage_id']);
        $this->verifierAnimalDansElevage($data['animal_id'] ?? null, $data['elevage_id']);

        $alimentation = Alimentation::create($data);

        return response()->json($alimentation->load(['elevage:id,nom', 'animal:id,numero_identification,espece']), 201);
    }

    /** GET /api/alimentations/{id} */
    public function show(Request $request, Alimentation $alimentation)
    {
        $this->elevageAutorise($request, $alimentation->elevage_id);

        return $alimentation->load(['elevage:id,nom', 'animal:id,numero_identification,espece']);
    }

    /** PUT /api/alimentations/{id} */
    public function update(Request $request, Alimentation $alimentation)
    {
        $this->elevageAutorise($request, $alimentation->elevage_id);
        $data = $request->validate($this->regles($request));

        $elevageId = $data['elevage_id'] ?? $alimentation->elevage_id;
        $animalId = array_key_exists('animal_id', $data) ? $data['animal_id'] : $alimentation->animal_id;

        $this->elevageAutorise($request, $elevageId);
        $this->verifierAnimalDansElevage($animalId, $elevageId);

        $alimentation->update($data);

        return $alimentation->load(['elevage:id,nom', 'animal:id,numero_identification,espece']);
    }

    /** DELETE /api/alimentations/{id} */
    public function destroy(Request $request, Alimentation $alimentation)
    {
        $this->elevageAutorise($request, $alimentation->elevage_id);
        $alimentation->delete();

        return response()->json(['message' => 'Alimentation supprimée.']);
    }
}