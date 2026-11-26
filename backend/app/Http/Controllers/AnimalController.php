<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Elevage;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AnimalController extends Controller
{
    private function regles(Request $request, ?Animal $animal = null): array
    {
        $req = $this->obligatoire($request);

        return [
            'elevage_id' => [$req, 'integer', 'exists:elevages,id'],
            'numero_identification' => [$req, 'string', 'max:50', Rule::unique('animals')->ignore($animal?->id)],
            'nom' => ['nullable', 'string', 'max:100'],
            'espece' => [$req, Rule::in(Elevage::TYPES)],
            'race' => ['nullable', 'string', 'max:100'],
            'sexe' => [$req, Rule::in(['male', 'femelle'])],
            'date_naissance' => ['nullable', 'date', 'before_or_equal:today'],
            'poids' => ['nullable', 'numeric', 'min:0', 'max:5000'],
            'etat_sante' => ['sometimes', Rule::in(Animal::ETATS_SANTE)],
            'statut' => ['sometimes', Rule::in(Animal::STATUTS)],
        ];
    }

    /** GET /api/animals */
    public function index(Request $request)
    {
        return Animal::visiblesPar($request->user())
            ->with('elevage:id,nom,type')
            ->when($request->filled('elevage_id'), fn ($q) => $q->where('elevage_id', $request->elevage_id))
            ->when($request->filled('espece'), fn ($q) => $q->where('espece', $request->espece))
            ->when($request->filled('sexe'), fn ($q) => $q->where('sexe', $request->sexe))
            ->when($request->filled('etat_sante'), fn ($q) => $q->where('etat_sante', $request->etat_sante))
            ->when($request->filled('statut'), fn ($q) => $q->where('statut', $request->statut))
            ->when($request->filled('search'), function ($q) use ($request) {
                $q->where(fn ($s) => $s
                    ->where('numero_identification', 'like', '%'.$request->search.'%')
                    ->orWhere('nom', 'like', '%'.$request->search.'%'));
            })
            ->latest()
            ->paginate($this->parPage($request));
    }

    /** POST /api/animals */
    public function store(Request $request)
    {
        $data = $request->validate($this->regles($request));
        $this->elevageAutorise($request, $data['elevage_id']);

        $animal = Animal::create($data);

        return response()->json($animal->load('elevage:id,nom,type'), 201);
    }

    /** GET /api/animals/{id} : fiche complète */
    public function show(Request $request, Animal $animal)
    {
        $this->autoriser($request, $animal->elevage->user_id);

        return $animal->load([
            'elevage:id,nom,type',
            'traitements' => fn ($q) => $q->latest('date_traitement'),
            'alimentations' => fn ($q) => $q->latest('date_alimentation')->limit(20),
            'reproductions' => fn ($q) => $q->with('male:id,numero_identification,nom')->latest('date_saillie'),
            'productions' => fn ($q) => $q->latest('date_production')->limit(20),
        ]);
    }

    /** PUT /api/animals/{id} */
    public function update(Request $request, Animal $animal)
    {
        $this->autoriser($request, $animal->elevage->user_id);
        $data = $request->validate($this->regles($request, $animal));

        if (isset($data['elevage_id'])) {
            $this->elevageAutorise($request, $data['elevage_id']);
        }

        $animal->update($data);

        return $animal->load('elevage:id,nom,type');
    }

    /** DELETE /api/animals/{id} */
    public function destroy(Request $request, Animal $animal)
    {
        $this->autoriser($request, $animal->elevage->user_id);
        $animal->delete();

        return response()->json(['message' => 'Animal supprimé.']);
    }
}