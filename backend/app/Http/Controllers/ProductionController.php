<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Elevage;
use App\Models\Production;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ProductionController extends Controller
{
    // Produits possibles selon le type d'élevage => unité
    public const PRODUITS = [
        'bovin'   => ['lait' => 'L', 'lait_fermente' => 'L', 'beurre' => 'kg', 'fromage' => 'kg', 'viande' => 'kg'],
        'ovin'    => ['viande' => 'kg', 'laine' => 'kg', 'lait' => 'L'],
        'caprin'  => ['lait' => 'L', 'fromage' => 'kg', 'viande' => 'kg'],
        'avicole' => ['oeufs' => 'pièces', 'viande' => 'kg'],
    ];

    // GET /api/productions
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Production::with(['elevage:id,nom,type', 'animal:id,numero_identification,espece'])
            ->latest('date_production')
            ->latest('id');

        // Un éleveur voit seulement la production de SES élevages
        if (! $user->isAdmin()) {
            $query->whereHas('elevage', fn ($q) => $q->where('user_id', $user->id));
        }
        foreach (['elevage_id', 'animal_id', 'type'] as $champ) {
            if ($request->filled($champ)) {
                $query->where($champ, $request->input($champ));
            }
        }

        $parPage = min(max((int) $request->input('per_page', 15), 1), 100);

        return response()->json($query->paginate($parPage));
    }

    // POST /api/productions
    public function store(Request $request)
    {
        $donnees = $request->validate($this->reglesProduction());

        $elevage = $this->controlerElevage($request, $donnees['elevage_id']);
        $this->verifierAnimal($donnees['animal_id'] ?? null, $elevage);
        $donnees['unite'] = $this->uniteDuProduit($elevage, $donnees['type']);

        $production = Production::create($donnees);

        return response()->json($production->load(['elevage:id,nom,type', 'animal:id,numero_identification,espece']), 201);
    }

    // GET /api/productions/{production}
    public function show(Request $request, Production $production)
    {
        $this->controlerElevage($request, $production->elevage_id);

        return response()->json($production->load(['elevage:id,nom,type', 'animal:id,numero_identification,espece']));
    }

    // PUT /api/productions/{production}
    public function update(Request $request, Production $production)
    {
        $this->controlerElevage($request, $production->elevage_id);

        $donnees = $request->validate($this->reglesProduction(true));

        $elevage = $this->controlerElevage($request, $donnees['elevage_id'] ?? $production->elevage_id);
        $type = $donnees['type'] ?? $production->type;

        if (array_key_exists('animal_id', $donnees)) {
            $this->verifierAnimal($donnees['animal_id'], $elevage);
        }
        $donnees['unite'] = $this->uniteDuProduit($elevage, $type);

        $production->update($donnees);

        return response()->json($production->load(['elevage:id,nom,type', 'animal:id,numero_identification,espece']));
    }

    // DELETE /api/productions/{production}
    public function destroy(Request $request, Production $production)
    {
        $this->controlerElevage($request, $production->elevage_id);
        $production->delete();

        return response()->json(['message' => 'Production supprimée.']);
    }

    /* ---------- Le produit doit correspondre au type d'élevage ---------- */
    private function uniteDuProduit(Elevage $elevage, string $type): string
    {
        $produits = self::PRODUITS[$elevage->type] ?? [];

        if (! isset($produits[$type])) {
            throw ValidationException::withMessages([
                'type' => "Ce produit n'est pas possible pour un élevage {$elevage->type}.",
            ]);
        }

        return $produits[$type];
    }

    /* ---------- L'animal (facultatif) doit appartenir à l'élevage ---------- */
    private function verifierAnimal(?int $animalId, Elevage $elevage): void
    {
        if ($animalId && ! Animal::where('id', $animalId)->where('elevage_id', $elevage->id)->exists()) {
            throw ValidationException::withMessages([
                'animal_id' => "Cet animal n'appartient pas à l'élevage choisi.",
            ]);
        }
    }

    /* ---------- Validation ---------- */
    private function reglesProduction(bool $modification = false): array
    {
        $obligatoire = $modification ? 'sometimes' : 'required';

        return [
            'elevage_id' => [$obligatoire, 'integer', 'exists:elevages,id'],
            'animal_id' => ['nullable', 'integer', 'exists:animals,id'],
            'type' => [$obligatoire, 'string', 'max:30'],
            'quantite' => [$obligatoire, 'numeric', 'gt:0'],
            'date_production' => [$obligatoire, 'date', 'before_or_equal:today'],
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