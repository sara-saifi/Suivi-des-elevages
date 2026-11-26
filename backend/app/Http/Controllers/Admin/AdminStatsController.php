<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Animal;
use App\Models\Elevage;
use App\Models\Production;
use App\Models\Traitement;
use App\Models\User;

class AdminStatsController extends Controller
{
    public function index()
    {
        return response()->json([
            'utilisateurs' => User::count(),
            'eleveurs' => User::where('role', 'eleveur')->count(),
            'elevages' => Elevage::count(),
            'animaux' => Animal::count(),
            'traitements' => Traitement::count(),
            'productions' => Production::count(),
            'production_totale' => (float) Production::sum('quantite'),
        ]);
    }
}