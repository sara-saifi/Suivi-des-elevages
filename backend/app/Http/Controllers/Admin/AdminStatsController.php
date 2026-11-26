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
    /** GET /api/admin/stats */
    public function index()
    {
        $debutMois = now()->startOfMonth()->toDateString();
        $finMois = now()->endOfMonth()->toDateString();

        return response()->json([
            'nb_utilisateurs' => User::count(),
            'utilisateurs_par_role' => User::selectRaw('role, COUNT(*) as total')->groupBy('role')->pluck('total', 'role'),
            'nb_elevages' => Elevage::count(),
            'elevages_par_type' => Elevage::selectRaw('type, COUNT(*) as total')->groupBy('type')->pluck('total', 'type'),
            'nb_animaux_actifs' => Animal::where('statut', 'actif')->count(),
            'animaux_par_espece' => Animal::where('statut', 'actif')
                ->selectRaw('espece, COUNT(*) as total')->groupBy('espece')->pluck('total', 'espece'),
            'animaux_malades' => Animal::where('statut', 'actif')->whereIn('etat_sante', ['malade', 'en_traitement'])->count(),
            'traitements_du_mois' => Traitement::whereBetween('date_traitement', [$debutMois, $finMois])->count(),
            'production_du_mois' => Production::whereBetween('date_production', [$debutMois, $finMois])
                ->selectRaw('type, unite, SUM(quantite) as total')->groupBy('type', 'unite')->get(),
            'top_eleveurs' => User::where('role', User::ROLE_ELEVEUR)
                ->withCount(['elevages', 'animals'])
                ->orderByDesc('animals_count')->limit(5)->get(),
            'derniers_inscrits' => User::latest()->limit(5)->get(['id', 'name', 'email', 'role', 'created_at']),
        ]);
    }
}