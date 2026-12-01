<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Elevage;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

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

        $donnees['espece'] = $elevage->type;                 // type = type de l'élevage
        $donnees['etat_sante'] = $donnees['etat_sante'] ?? 'sain';
        $donnees['statut'] = $donnees['statut'] ?? 'actif';

        // Un animal actif prend une place dans l'élevage
        if ($donnees['statut'] === 'actif') {
            $this->verifierCapacite($elevage);
        }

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

        // Élevage final de l'animal (nouveau ou actuel)
        $elevage = isset($donnees['elevage_id'])
            ? $this->controlerElevage($request, $donnees['elevage_id'])
            : $animal->elevage;
        $donnees['espece'] = $elevage->type;

        // Statut final de l'animal
        $statut = $donnees['statut'] ?? $animal->statut;

        // S'il reste (ou devient) actif, il doit y avoir de la place
        if ($statut === 'actif') {
            $this->verifierCapacite($elevage, $animal);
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

    /* ---------- Capacité de l'élevage ---------- */
    private function verifierCapacite(Elevage $elevage, ?Animal $animal = null): void
    {
        // Pas de capacité indiquée = pas de limite
        if (! $elevage->capacite) {
            return;
        }

        // Animaux actifs déjà dans l'élevage (sans compter l'animal qu'on modifie)
        $occupes = Animal::where('elevage_id', $elevage->id)
            ->where('statut', 'actif')
            ->when($animal, fn ($q) => $q->where('id', '!=', $animal->id))
            ->count();

        if ($occupes >= $elevage->capacite) {
            throw ValidationException::withMessages([
                'elevage_id' => "L'élevage « {$elevage->nom} » est plein ({$occupes} / {$elevage->capacite} animaux).",
            ]);
        }
    }

    /* ---------- Validation ---------- */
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