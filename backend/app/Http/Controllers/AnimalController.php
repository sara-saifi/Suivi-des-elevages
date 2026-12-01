<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Elevage;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AnimalController extends Controller
{
    // GET /api/animals
    public function index(Request $request)
    {
        $query = Animal::visiblesPar($request->user())
            ->with('elevage:id,nom,type')
            ->latest('id');

        foreach (['elevage_id', 'espece', 'sexe', 'etat_sante', 'statut'] as $champ) {
            if ($request->filled($champ)) {
                $query->where($champ, $request->input($champ));
            }
        }
        if ($request->filled('recherche')) {
            $query->where('numero_identification', 'like', '%' . $request->input('recherche') . '%');
        }

        $parPage = min(max((int) $request->input('per_page', 15), 1), 100);

        return response()->json($query->paginate($parPage));
    }

    // POST /api/animals
    public function store(Request $request)
    {
        $donnees = $request->validate($this->reglesAnimal());
        $elevage = $this->controlerElevage($request, $donnees['elevage_id']);

        // Le type de l'animal = le type de son élevage
        $donnees['espece'] = $elevage->type;
        $donnees['etat_sante'] = $donnees['etat_sante'] ?? 'sain';
        $donnees['statut'] = $donnees['statut'] ?? 'actif';

        $animal = Animal::create($donnees);

        return response()->json($animal->load('elevage:id,nom,type'), 201);
    }

    // GET /api/animals/{animal}
    public function show(Request $request, Animal $animal)
    {
        $this->controlerAnimal($request, $animal);

        return response()->json($animal->load('elevage:id,nom,type'));
    }

    // PUT /api/animals/{animal}
    public function update(Request $request, Animal $animal)
    {
        $this->controlerAnimal($request, $animal);

        $donnees = $request->validate($this->reglesAnimal($animal));

        // Changement d'élevage -> le type suit le nouvel élevage
        if (isset($donnees['elevage_id'])) {
            $elevage = $this->controlerElevage($request, $donnees['elevage_id']);
            $donnees['espece'] = $elevage->type;
        }

        $animal->update($donnees);

        return response()->json($animal->load('elevage:id,nom,type'));
    }

    // DELETE /api/animals/{animal}
    public function destroy(Request $request, Animal $animal)
    {
        $this->controlerAnimal($request, $animal);
        $animal->delete();

        return response()->json(['message' => 'Animal supprimé.']);
    }

    /* ---------- Validation (pas de "nom", pas d'"espece") ---------- */
    private function reglesAnimal(?Animal $animal = null): array
    {
        $obligatoire = $animal ? 'sometimes' : 'required';

        return [
            'elevage_id' => [$obligatoire, 'integer', 'exists:elevages,id'],
            'numero_identification' => [
                $obligatoire, 'string', 'max:50',
                Rule::unique('animals', 'numero_identification')->ignore($animal?->id),
            ],
            'race' => ['nullable', 'string', 'max:100'],
            'sexe' => [$obligatoire, Rule::in(['male', 'femelle'])],
            'date_naissance' => ['nullable', 'date', 'before_or_equal:today'],
            'poids' => ['nullable', 'numeric', 'min:0', 'max:3000'],
            'etat_sante' => ['sometimes', Rule::in(['sain', 'malade', 'en_traitement'])],
            'statut' => ['sometimes', Rule::in(['actif', 'vendu', 'mort'])],
        ];
    }

    /* ---------- Sécurité : chacun ne touche qu'à ses données ---------- */
    private function controlerElevage(Request $request, int $elevageId): Elevage
    {
        $user = $request->user();
        $elevage = Elevage::findOrFail($elevageId);

        if (! $user->isAdmin() && $elevage->user_id !== $user->id) {
            abort(403, 'Cet élevage ne vous appartient pas.');
        }

        return $elevage;
    }

    private function controlerAnimal(Request $request, Animal $animal): void
    {
        $user = $request->user();

        if (! $user->isAdmin() && $animal->elevage?->user_id !== $user->id) {
            abort(403, 'Cet animal ne vous appartient pas.');
        }
    }
}