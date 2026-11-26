<?php

namespace App\Http\Controllers;

use App\Models\Alimentation;
use App\Models\Animal;
use App\Models\Elevage;
use App\Models\Production;
use App\Models\Reproduction;
use App\Models\Traitement;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /** GET /api/dashboard */
    public function __invoke(Request $request)
    {
        $user = $request->user();
        $debutMois = now()->startOfMonth()->toDateString();
        $finMois = now()->endOfMonth()->toDateString();
        $aujourdhui = today()->toDateString();

        return response()->json([
            'nb_elevages' => Elevage::visiblesPar($user)->count(),
            'nb_animaux_actifs' => Animal::visiblesPar($user)->where('statut', 'actif')->count(),

            'animaux_par_etat_sante' => Animal::visiblesPar($user)->where('statut', 'actif')
                ->selectRaw('etat_sante, COUNT(*) as total')->groupBy('etat_sante')
                ->pluck('total', 'etat_sante'),

            'animaux_par_espece' => Animal::visiblesPar($user)->where('statut', 'actif')
                ->selectRaw('espece, COUNT(*) as total')->groupBy('espece')
                ->pluck('total', 'espece'),

            'production_du_mois' => Production::visiblesPar($user)
                ->whereBetween('date_production', [$debutMois, $finMois])
                ->selectRaw('type, unite, SUM(quantite) as total')->groupBy('type', 'unite')
                ->get(),

            'production_6_mois' => Production::visiblesPar($user)
                ->where('date_production', '>=', now()->subMonths(5)->startOfMonth()->toDateString())
                ->get(['date_production', 'type', 'quantite'])
                ->groupBy(fn ($p) => $p->date_production->format('Y-m'))
                ->map(fn ($groupe) => $groupe->groupBy('type')->map->sum('quantite'))
                ->sortKeys(),

            'cout_alimentation_mois' => (float) Alimentation::visiblesPar($user)
                ->whereBetween('date_alimentation', [$debutMois, $finMois])->sum('cout'),

            'cout_sante_mois' => (float) Traitement::visiblesPar($user)
                ->whereBetween('date_traitement', [$debutMois, $finMois])->sum('cout'),

            'rappels_traitements_7_jours' => Traitement::visiblesPar($user)
                ->with('animal:id,numero_identification,nom')
                ->whereBetween('prochaine_date', [$aujourdhui, today()->addDays(7)->toDateString()])
                ->orderBy('prochaine_date')->get(),

            'mises_bas_30_jours' => Reproduction::visiblesPar($user)
                ->with('animal:id,numero_identification,nom')
                ->where('statut', 'gestante')
                ->whereBetween('date_mise_bas_prevue', [$aujourdhui, today()->addDays(30)->toDateString()])
                ->orderBy('date_mise_bas_prevue')->get(),

            'animaux_malades' => Animal::visiblesPar($user)
                ->where('statut', 'actif')->whereIn('etat_sante', ['malade', 'en_traitement'])
                ->with('elevage:id,nom')
                ->get(['id', 'numero_identification', 'nom', 'etat_sante', 'elevage_id']),
        ]);
    }
}