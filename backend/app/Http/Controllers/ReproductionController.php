<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Reproduction;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ReproductionController extends Controller
{
    private function regles(Request $request): array
    {
        $req = $this->obligatoire($request);

        return [
            'animal_id' => [$req, 'integer', 'exists:animals,id'],
            'male_id' => ['nullable', 'integer', 'exists:animals,id', 'different:animal_id'],
            'type' => ['sometimes', Rule::in(Reproduction::TYPES)],
            'date_saillie' => [$req, 'date', 'before_or_equal:today'],
            'date_mise_bas_prevue' => ['nullable', 'date', 'after:date_saillie'],
            'date_mise_bas' => ['nullable', 'date', 'after:date_saillie', 'before_or_equal:today'],
            'nombre_petits' => ['nullable', 'integer', 'min:0', 'max:30'],
            'statut' => ['sometimes', Rule::in(Reproduction::STATUTS)],
            'observations' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /** GET /api/reproductions */
    public function index(Request $request)
    {
        return Reproduction::visiblesPar($request->user())
            ->with(['animal:id,numero_identification,espece,espece', 'male:id,numero_identification,espece'])
            ->when($request->filled('animal_id'), fn ($q) => $q->where('animal_id', $request->animal_id))
            ->when($request->filled('statut'), fn ($q) => $q->where('statut', $request->statut))
            ->latest('date_saillie')
            ->paginate($this->parPage($request));
    }

    /** POST /api/reproductions */
    public function store(Request $request)
    {
        $data = $request->validate($this->regles($request));
        $femelle = $this->animalAutorise($request, $data['animal_id']);
        $this->verifierCouple($request, $femelle, $data['male_id'] ?? null);

        if (empty($data['date_mise_bas_prevue'])) {
            $data['date_mise_bas_prevue'] = $this->calculerMiseBasPrevue($femelle, $data['date_saillie']);
        }

        $reproduction = Reproduction::create($data);

        return response()->json($reproduction->load(['animal:id,numero_identification,espece', 'male:id,numero_identification,espece']), 201);
    }

    /** GET /api/reproductions/{id} */
    public function show(Request $request, Reproduction $reproduction)
    {
        $this->animalAutorise($request, $reproduction->animal_id);

        return $reproduction->load(['animal:id,numero_identification,espece,espece', 'male:id,numero_identification,espece']);
    }

    /** PUT /api/reproductions/{id} */
    public function update(Request $request, Reproduction $reproduction)
    {
        $this->animalAutorise($request, $reproduction->animal_id);
        $data = $request->validate($this->regles($request));

        $femelle = $this->animalAutorise($request, $data['animal_id'] ?? $reproduction->animal_id);
        $maleId = array_key_exists('male_id', $data) ? $data['male_id'] : $reproduction->male_id;
        $this->verifierCouple($request, $femelle, $maleId);

        if (! empty($data['date_mise_bas']) && ! isset($data['statut'])) {
            $data['statut'] = 'mise_bas';
        }

        $reproduction->update($data);

        return $reproduction->load(['animal:id,numero_identification,espece', 'male:id,numero_identification,espece']);
    }

    /** DELETE /api/reproductions/{id} */
    public function destroy(Request $request, Reproduction $reproduction)
    {
        $this->animalAutorise($request, $reproduction->animal_id);
        $reproduction->delete();

        return response()->json(['message' => 'Reproduction supprimée.']);
    }

    private function verifierCouple(Request $request, Animal $femelle, ?int $maleId): void
    {
        if ($femelle->sexe !== 'femelle') {
            throw ValidationException::withMessages(['animal_id' => "L'animal sélectionné doit être une femelle."]);
        }

        if ($maleId) {
            $male = $this->animalAutorise($request, $maleId);

            if ($male->sexe !== 'male' || $male->espece !== $femelle->espece) {
                throw ValidationException::withMessages(['male_id' => 'Le reproducteur doit être un mâle de la même espèce.']);
            }
        }
    }

    private function calculerMiseBasPrevue(Animal $femelle, string $dateSaillie): ?string
    {
        $jours = Reproduction::GESTATION_JOURS[$femelle->espece] ?? null;

        return $jours ? Carbon::parse($dateSaillie)->addDays($jours)->toDateString() : null;
    }
}