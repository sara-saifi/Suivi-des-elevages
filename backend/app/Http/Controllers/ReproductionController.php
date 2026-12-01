<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Elevage;
use App\Models\Reproduction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Reproduction = enregistrement des NAISSANCES.
 * Chaque naissance crée automatiquement un nouvel animal dans l'élevage.
 */
class ReproductionController extends Controller
{
    // GET /api/reproductions
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Reproduction::with(['animal', 'elevage:id,nom,type'])
            ->latest('date_naissance')
            ->latest('id');

        // Un éleveur voit seulement les naissances de SES élevages
        if (! $user->isAdmin()) {
            $query->whereHas('elevage', fn ($q) => $q->where('user_id', $user->id));
        }
        if ($request->filled('elevage_id')) {
            $query->where('elevage_id', $request->input('elevage_id'));
        }

        $parPage = min(max((int) $request->input('per_page', 15), 1), 100);
        $page = $query->paginate($parPage);
        $page->getCollection()->transform(fn ($r) => $this->formater($r));

        return response()->json($page);
    }

    // POST /api/reproductions
    public function store(Request $request)
    {
        $donnees = $request->validate($this->regles());
        $elevage = $this->controlerElevage($request, $donnees['elevage_id']);
        $this->verifierCapacite($elevage);

        $naissance = DB::transaction(function () use ($donnees, $elevage) {
            // 1. Le nouveau-né devient un animal de l'élevage
            $animal = Animal::create([
                'elevage_id' => $elevage->id,
                'numero_identification' => $donnees['numero_identification'],
                'espece' => $elevage->type,            // type = type de l'élevage
                'sexe' => $donnees['sexe'],
                'date_naissance' => $donnees['date_naissance'],
                'poids' => $donnees['poids'] ?? null,
                'etat_sante' => 'sain',
                'statut' => 'actif',
            ]);

            // 2. On enregistre la naissance
            return Reproduction::create([
                'elevage_id' => $elevage->id,
                'animal_id' => $animal->id,
                'date_naissance' => $donnees['date_naissance'],
            ]);
        });

        return response()->json($this->formater($naissance->load(['animal', 'elevage:id,nom,type'])), 201);
    }

    // GET /api/reproductions/{reproduction}
    public function show(Request $request, Reproduction $reproduction)
    {
        $this->controlerElevage($request, $reproduction->elevage_id);

        return response()->json($this->formater($reproduction->load(['animal', 'elevage:id,nom,type'])));
    }

    // PUT /api/reproductions/{reproduction}
    public function update(Request $request, Reproduction $reproduction)
    {
        $this->controlerElevage($request, $reproduction->elevage_id);
        $animal = $reproduction->animal;

        $donnees = $request->validate($this->regles($animal));
        $elevage = $this->controlerElevage($request, $donnees['elevage_id'] ?? $reproduction->elevage_id);

        // Changement d'élevage : il faut de la place dans le nouvel élevage
        if ($elevage->id !== $reproduction->elevage_id) {
            $this->verifierCapacite($elevage);
        }

        DB::transaction(function () use ($donnees, $elevage, $animal, $reproduction) {
            $animal->update([
                'elevage_id' => $elevage->id,
                'espece' => $elevage->type,
                'numero_identification' => $donnees['numero_identification'] ?? $animal->numero_identification,
                'sexe' => $donnees['sexe'] ?? $animal->sexe,
                'date_naissance' => $donnees['date_naissance'] ?? $animal->date_naissance,
                'poids' => array_key_exists('poids', $donnees) ? $donnees['poids'] : $animal->poids,
            ]);

            $reproduction->update([
                'elevage_id' => $elevage->id,
                'date_naissance' => $donnees['date_naissance'] ?? $reproduction->date_naissance,
            ]);
        });

        return response()->json($this->formater($reproduction->fresh(['animal', 'elevage:id,nom,type'])));
    }

    // DELETE /api/reproductions/{reproduction}
    // Supprime la naissance ET l'animal créé (erreur de saisie)
    public function destroy(Request $request, Reproduction $reproduction)
    {
        $this->controlerElevage($request, $reproduction->elevage_id);

        DB::transaction(function () use ($reproduction) {
            $animal = $reproduction->animal;
            $reproduction->delete();
            $animal?->delete();
        });

        return response()->json(['message' => 'Naissance supprimée.']);
    }

    /* ---------- Une ligne envoyée au site (naissance + infos du nouveau-né) ---------- */
    private function formater(Reproduction $r): array
    {
        return [
            'id' => $r->id,
            'elevage_id' => $r->elevage_id,
            'animal_id' => $r->animal_id,
            'date_naissance' => $r->date_naissance?->format('Y-m-d'),
            'numero_identification' => $r->animal?->numero_identification,
            'espece' => $r->animal?->espece,
            'sexe' => $r->animal?->sexe,
            'poids' => $r->animal?->poids,
            'elevage' => $r->elevage,
            'created_at' => $r->created_at,
        ];
    }

    /* ---------- Capacité de l'élevage ---------- */
    private function verifierCapacite(Elevage $elevage): void
    {
        if (! $elevage->capacite) {
            return;
        }

        $occupes = Animal::where('elevage_id', $elevage->id)->where('statut', 'actif')->count();

        if ($occupes >= $elevage->capacite) {
            throw ValidationException::withMessages([
                'elevage_id' => "L'élevage « {$elevage->nom} » est plein ({$occupes} / {$elevage->capacite} animaux).",
            ]);
        }
    }

    /* ---------- Validation ---------- */
    private function regles(?Animal $animal = null): array
    {
        $obligatoire = $animal ? 'sometimes' : 'required';

        return [
            'elevage_id' => [$obligatoire, 'integer', 'exists:elevages,id'],
            'numero_identification' => [
                $obligatoire, 'string', 'max:50',
                Rule::unique('animals', 'numero_identification')->ignore($animal?->id),
            ],
            'sexe' => [$obligatoire, Rule::in(['male', 'femelle'])],
            'date_naissance' => [$obligatoire, 'date', 'before_or_equal:today'],
            'poids' => ['nullable', 'numeric', 'min:0', 'max:3000'],
        ];
    }

    /* ---------- Sécurité ---------- */
    private function controlerElevage(Request $request, int $elevageId): Elevage
    {
        $user = $request->user();
        $elevage = Elevage::findOrFail($elevageId);

        if (! $user->isAdmin() && $elevage->user_id !== $user->id) {
            abort(403, 'Cet élevage ne vous appartient pas.');
        }

        return $elevage;
    }
}