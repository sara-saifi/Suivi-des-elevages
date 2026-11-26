<?php

namespace App\Http\Controllers;

use App\Models\Elevage;
use Illuminate\Http\Request;

class ElevageController extends Controller
{
    public function index(Request $request)
    {
        $query = Elevage::with('user:id,name')->withCount('animals');

        if (! $request->user()->isAdmin()) {
            $query->where('user_id', $request->user()->id);
        }

        return $query->latest()->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => 'required|string|max:255',
            'type' => 'required|string|max:100',
            'localisation' => 'nullable|string|max:255',
            'date_creation' => 'nullable|date',
        ]);

        $data['user_id'] = $request->user()->id;

        return response()->json(Elevage::create($data), 201);
    }

    public function show(Request $request, Elevage $elevage)
    {
        $this->verifierElevage($request, $elevage->id);

        return $elevage->load('animals');
    }

    public function update(Request $request, Elevage $elevage)
    {
        $this->verifierElevage($request, $elevage->id);

        $data = $request->validate([
            'nom' => 'required|string|max:255',
            'type' => 'required|string|max:100',
            'localisation' => 'nullable|string|max:255',
            'date_creation' => 'nullable|date',
        ]);

        $elevage->update($data);

        return $elevage;
    }

    public function destroy(Request $request, Elevage $elevage)
    {
        $this->verifierElevage($request, $elevage->id);

        $elevage->delete();

        return response()->json(['message' => 'Élevage supprimé.']);
    }
}