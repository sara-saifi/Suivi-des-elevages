<?php

namespace App\Http\Controllers;

use App\Models\Elevage;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ElevageController extends Controller
{
    // Règles de validation (ajout et modification)
    private function regles(Request $request): array
    {
        $req = $this->obligatoire($request);

        return [
            'nom' => [$req, 'string', 'max:255'],
            'type' => [$req, Rule::in(Elevage::TYPES)],
            'localisation' => ['nullable', 'string', 'max:255'],
            'capacite' => ['nullable', 'integer', 'min:1'],
            'description' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /** GET /api/elevages?type=&search= */
    public function index(Request $request)
    {
        return Elevage::visiblesPar($request->user())
            ->with('user:id,name')
            ->withCount('animals')
            ->when($request->filled('type'), fn ($q) => $q->where('type', $request->type))
            ->when($request->filled('search'), fn ($q) => $q->where('nom', 'like', '%'.$request->search.'%'))
            ->latest()
            ->paginate($this->parPage($request));
    }

    /** POST /api/elevages */
    public function store(Request $request)
    {
        $data = $request->validate($this->regles($request));
        $elevage = $request->user()->elevages()->create($data);

        return response()->json($elevage, 201);
    }

    /** GET /api/elevages/{id} */
    public function show(Request $request, Elevage $elevage)
    {
        $this->autoriser($request, $elevage->user_id);

        return $elevage->load('user:id,name')->loadCount('animals');
    }

    /** PUT /api/elevages/{id} */
    public function update(Request $request, Elevage $elevage)
    {
        $this->autoriser($request, $elevage->user_id);
        $data = $request->validate($this->regles($request));
        $elevage->update($data);

        return $elevage;
    }

    /** DELETE /api/elevages/{id} */
    public function destroy(Request $request, Elevage $elevage)
    {
        $this->autoriser($request, $elevage->user_id);
        $elevage->delete();

        return response()->json(['message' => 'Élevage supprimé.']);
    }
}