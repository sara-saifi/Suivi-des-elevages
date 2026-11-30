<?php

namespace Database\Seeders;

use App\Models\Alimentation;
use App\Models\Animal;
use App\Models\Elevage;
use App\Models\Production;
use App\Models\Reproduction;
use App\Models\Traitement;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;

/**
 * Données de test AgriTrack.
 * 4 élevages, chacun spécialisé dans un type d'animal.
 * Les animaux n'ont pas de nom : seulement un code (MA-BOV-001...).
 */
class DatabaseSeeder extends Seeder
{
    // Préfixe des codes selon le type d'élevage
    private const PREFIXES = ['bovin' => 'BOV', 'ovin' => 'OVI', 'caprin' => 'CAP', 'avicole' => 'AVI'];

    private array $compteurs = ['bovin' => 0, 'ovin' => 0, 'caprin' => 0, 'avicole' => 0];

    public function run(): void
    {
        Model::unguard();
        mt_srand(2026);

        $auj = Carbon::today();

        /* ============ 1. Comptes ============ */
        User::updateOrCreate(['email' => 'admin@elevages.ma'], [
            'name' => 'Admin AgriTrack',
            'password' => Hash::make('admin1234'),
            'role' => 'admin',
            'telephone' => '0600000001',
        ]);

        $ahmed = User::updateOrCreate(['email' => 'eleveur@elevages.ma'], [
            'name' => 'Ahmed Eleveur',
            'password' => Hash::make('eleveur1234'),
            'role' => 'eleveur',
            'telephone' => '0661234567',
        ]);

        $fatima = User::updateOrCreate(['email' => 'fatima@elevages.ma'], [
            'name' => 'Fatima Zahra',
            'password' => Hash::make('eleveur1234'),
            'role' => 'eleveur',
            'telephone' => '0677654321',
        ]);

        /* ============ 2. Élevages (un type chacun) ============ */
        $souss = Elevage::create([
            'user_id' => $ahmed->id, 'nom' => 'Ferme laitière Souss', 'type' => 'bovin',
            'localisation' => 'Agadir', 'capacite' => 15,
            'description' => 'Vaches laitières Holstein et Montbéliarde.',
        ]);

        $atlas = Elevage::create([
            'user_id' => $ahmed->id, 'nom' => 'Bergerie Atlas', 'type' => 'ovin',
            'localisation' => 'Azrou', 'capacite' => 30,
            'description' => 'Moutons Sardi et Timahdite : laine et agneaux.',
        ]);

        $argan = Elevage::create([
            'user_id' => $fatima->id, 'nom' => 'Chèvrerie Argan', 'type' => 'caprin',
            'localisation' => 'Essaouira', 'capacite' => 20,
            'description' => 'Chèvres laitières pour la fabrication de fromage.',
        ]);

        $saiss = Elevage::create([
            'user_id' => $fatima->id, 'nom' => 'Poulailler Saïss', 'type' => 'avicole',
            'localisation' => 'Fès', 'capacite' => 50,
            'description' => 'Poules pondeuses Beldi et Leghorn.',
        ]);

        /* ============ 3. Animaux ============ */
        // [race, sexe, âge en mois, poids kg, état de santé, statut]
        $a = $this->troupeau($souss, $auj, [
            ['Holstein',     'femelle', 60, 620, 'sain',          'actif'], // MA-BOV-001
            ['Holstein',     'femelle', 48, 590, 'sain',          'actif'], // MA-BOV-002
            ['Montbéliarde', 'femelle', 72, 640, 'sain',          'actif'], // MA-BOV-003
            ['Holstein',     'femelle', 36, 560, 'en_traitement', 'actif'], // MA-BOV-004
            ['Montbéliarde', 'femelle', 54, 610, 'sain',          'actif'], // MA-BOV-005
            ['Holstein',     'femelle', 40, 575, 'malade',        'actif'], // MA-BOV-006
            ['Holstein',     'male',    66, 950, 'sain',          'actif'], // MA-BOV-007 (taureau)
            ['Holstein',     'femelle',  4, 120, 'sain',          'actif'], // MA-BOV-008 (veau)
            ['Montbéliarde', 'male',     3, 105, 'sain',          'actif'], // MA-BOV-009 (veau)
            ['Holstein',     'femelle', 96, 600, 'sain',          'vendu'], // MA-BOV-010
        ]);

        $a += $this->troupeau($atlas, $auj, [
            ['Sardi',     'femelle', 30, 58,  'sain',          'actif'], // MA-OVI-001
            ['Sardi',     'femelle', 42, 62,  'sain',          'actif'], // MA-OVI-002
            ['Timahdite', 'femelle', 26, 55,  'sain',          'actif'], // MA-OVI-003
            ['Sardi',     'femelle', 38, 60,  'en_traitement', 'actif'], // MA-OVI-004
            ['Timahdite', 'femelle', 50, 57,  'sain',          'actif'], // MA-OVI-005
            ['Sardi',     'femelle', 34, 59,  'sain',          'actif'], // MA-OVI-006
            ['Sardi',     'male',    44, 85,  'sain',          'actif'], // MA-OVI-007 (bélier)
            ['Sardi',     'male',     1, 6,   'sain',          'actif'], // MA-OVI-008 (agneau)
            ['Sardi',     'femelle',  1, 5.5, 'sain',          'actif'], // MA-OVI-009
            ['Timahdite', 'male',     5, 28,  'sain',          'vendu'], // MA-OVI-010
        ]);

        $a += $this->troupeau($argan, $auj, [
            ['Alpine', 'femelle', 36, 55, 'sain',   'actif'], // MA-CAP-001
            ['Draa',   'femelle', 30, 42, 'sain',   'actif'], // MA-CAP-002
            ['Alpine', 'femelle', 48, 58, 'malade', 'actif'], // MA-CAP-003
            ['Saanen', 'femelle', 28, 60, 'sain',   'actif'], // MA-CAP-004
            ['Alpine', 'male',    40, 75, 'sain',   'actif'], // MA-CAP-005 (bouc)
            ['Draa',   'male',     2, 9,  'sain',   'actif'], // MA-CAP-006 (chevreau)
            ['Alpine', 'femelle',  6, 18, 'sain',   'mort'],  // MA-CAP-007
        ]);

        $a += $this->troupeau($saiss, $auj, [
            ['Beldi',   'femelle', 12, 1.8, 'sain',   'actif'], // MA-AVI-001
            ['Beldi',   'femelle', 14, 1.9, 'sain',   'actif'], // MA-AVI-002
            ['Leghorn', 'femelle', 10, 1.7, 'sain',   'actif'], // MA-AVI-003
            ['Leghorn', 'femelle', 11, 1.8, 'malade', 'actif'], // MA-AVI-004
            ['Beldi',   'femelle', 13, 2.0, 'sain',   'actif'], // MA-AVI-005
            ['Beldi',   'male',    15, 2.8, 'sain',   'actif'], // MA-AVI-006 (coq)
        ]);

        /* ============ 4. Production (60 derniers jours) ============ */
        for ($j = 59; $j >= 0; $j--) {
            $jour = $auj->copy()->subDays($j);
            $tendance = (59 - $j) / 59; // de 0 à 1 : la production augmente

            $this->produire($souss, null, 'lait', round(210 + 110 * $tendance + mt_rand(-15, 15)), 'L', $jour, 19);
            $this->produire($argan, null, 'lait', round(18 + 10 * $tendance + mt_rand(-3, 3)), 'L', $jour, 18);
            $this->produire($saiss, null, 'oeufs', mt_rand(3, 5), 'pièces', $jour, 9);
        }

        // Lait d'une vache en particulier, chaque semaine
        for ($j = 56; $j >= 0; $j -= 7) {
            $this->produire($souss, $a['MA-BOV-001'], 'lait', mt_rand(26, 34), 'L', $auj->copy()->subDays($j), 7);
        }

        // Tonte et vente
        $this->produire($atlas, null, 'laine', 135, 'kg', $auj->copy()->subDays(20), 11);
        $this->produire($atlas, $a['MA-OVI-010'], 'viande', 28, 'kg', $auj->copy()->subDays(9), 10);

        /* ============ 5. Alimentation (60 derniers jours) ============ */
        for ($j = 59; $j >= 0; $j--) {
            $jour = $auj->copy()->subDays($j);

            if ($j % 2 === 0) {
                $this->repas($souss, 'Foin', 450, 'kg', 900, $jour, 8);
                $this->repas($saiss, 'Maïs concassé', 12, 'kg', 48, $jour, 7);
            }
            if ($j % 4 === 0) {
                $this->repas($souss, 'Concentré', 120, 'kg', 480, $jour, 9);
            }
            if ($j % 3 === 0) {
                $this->repas($atlas, 'Luzerne', 250, 'kg', 625, $jour, 8);
                $this->repas($atlas, 'Orge', 150, 'kg', 525, $jour, 16);
                $this->repas($argan, 'Foin', 120, 'kg', 240, $jour, 9);
            }
        }
        Alimentation::create([
            'elevage_id' => $souss->id, 'animal_id' => $a['MA-BOV-008']->id,
            'aliment' => 'Lait de démarrage', 'quantite' => 25, 'unite' => 'L', 'cout' => 150,
            'date_alimentation' => $auj->toDateString(),
            'created_at' => $auj->copy()->setTime(9, 40),
        ]);

        /* ============ 6. Santé : traitements ============ */
        // [code, type, produit, dose, il y a X jours, prochaine dans Y jours (ou null), vétérinaire, coût, observations]
        $traitements = [
            ['MA-BOV-001', 'vaccination', 'Vaccin fièvre aphteuse',   '5 ml',  -179,    1, 'Dr Amrani',     150, 'Rappel annuel.'],
            ['MA-BOV-002', 'vaccination', 'Vaccin fièvre aphteuse',   '5 ml',  -150,   30, 'Dr Amrani',     150, null],
            ['MA-BOV-004', 'soin',        'Antibiotique (mammite)',   '20 ml',   -3,    3, 'Dr Amrani',     320, 'Traitement sur 5 jours, lait écarté.'],
            ['MA-BOV-006', 'soin',        'Anti-inflammatoire',       '15 ml',   -1,    6, 'Dr Benali',     180, 'Boiterie patte arrière droite.'],
            ['MA-BOV-007', 'vermifuge',   'Ivermectine',              '10 ml',  -40,   50, 'Dr Benali',      90, null],
            ['MA-OVI-004', 'soin',        'Spray cicatrisant',        '1 application', -2, 12, 'Dr El Idrissi', 60, 'Blessure à l\'oreille.'],
            ['MA-OVI-001', 'vaccination', 'Vaccin entérotoxémie',     '2 ml',   -60,  120, 'Dr El Idrissi',  35, null],
            ['MA-OVI-007', 'vermifuge',   'Albendazole',              '8 ml',   -25,   -2, 'Dr El Idrissi',  40, 'Rappel oublié !'],
            ['MA-OVI-009', 'vaccination', 'Vaccin clavelée',          '1 ml',    -5,   25, 'Dr El Idrissi',  25, null],
            ['MA-CAP-003', 'soin',        'Antibiotique',             '6 ml',    -2,    3, 'Dr Tazi',       140, 'Fièvre et perte d\'appétit.'],
            ['MA-CAP-001', 'vaccination', 'Vaccin brucellose',        '2 ml',   -90,   20, 'Dr Tazi',        60, null],
            ['MA-AVI-004', 'soin',        'Vitamines + antibiotique', '1 ml',    -1,    4, 'Dr Tazi',        30, 'Plumes ébouriffées, mange peu.'],
            ['MA-AVI-001', 'vaccination', 'Vaccin Newcastle',         '0,5 ml', -10,   20, 'Dr Tazi',        10, 'Vaccination de tout le poulailler.'],
        ];

        foreach ($traitements as [$code, $type, $produit, $dose, $il, $prochaine, $veto, $cout, $obs]) {
            $date = $auj->copy()->addDays($il);
            Traitement::create([
                'animal_id' => $a[$code]->id,
                'type' => $type,
                'produit' => $produit,
                'dose' => $dose,
                'date_traitement' => $date->toDateString(),
                'prochaine_date' => $prochaine === null ? null : $auj->copy()->addDays($prochaine)->toDateString(),
                'veterinaire' => $veto,
                'cout' => $cout,
                'observations' => $obs,
                'created_at' => $date->copy()->setTime(mt_rand(8, 17), mt_rand(0, 59)),
            ]);
        }

        /* ============ 7. Reproduction ============ */
        // Gestation : vache 283 j, brebis 150 j, chèvre 150 j
        // [femelle, mâle, type, saillie il y a X jours, gestation, statut, mise bas il y a Y jours, petits]
        $reproductions = [
            ['MA-BOV-001', 'MA-BOV-007', 'naturelle',    270, 283, 'gestante',   null, null],
            ['MA-BOV-002', null,         'insemination', 100, 283, 'gestante',   null, null],
            ['MA-OVI-001', 'MA-OVI-007', 'naturelle',    145, 150, 'gestante',   null, null],
            ['MA-OVI-002', 'MA-OVI-007', 'naturelle',    155, 150, 'mise_bas',      4,    2],
            ['MA-OVI-003', 'MA-OVI-007', 'naturelle',     20, 150, 'en_attente', null, null],
            ['MA-CAP-001', 'MA-CAP-005', 'naturelle',    132, 150, 'gestante',   null, null],
            ['MA-CAP-002', 'MA-CAP-005', 'naturelle',     60, 150, 'echec',      null, null],
        ];

        foreach ($reproductions as [$femelle, $male, $type, $il, $gestation, $statut, $miseBas, $petits]) {
            $saillie = $auj->copy()->subDays($il);
            Reproduction::create([
                'animal_id' => $a[$femelle]->id,
                'male_id' => $male ? $a[$male]->id : null,
                'type' => $type,
                'date_saillie' => $saillie->toDateString(),
                'date_mise_bas_prevue' => $saillie->copy()->addDays($gestation)->toDateString(),
                'date_mise_bas' => $miseBas === null ? null : $auj->copy()->subDays($miseBas)->toDateString(),
                'nombre_petits' => $petits,
                'statut' => $statut,
                'created_at' => $saillie->copy()->setTime(10, 0),
            ]);
        }

        Model::reguard();
    }

    /* ---------- Crée les animaux d'un élevage (type = type de l'élevage) ---------- */
    private function troupeau(Elevage $elevage, Carbon $auj, array $liste): array
    {
        $resultat = [];
        foreach ($liste as [$race, $sexe, $ageMois, $poids, $etat, $statut]) {
            $this->compteurs[$elevage->type]++;
            $code = sprintf('MA-%s-%03d', self::PREFIXES[$elevage->type], $this->compteurs[$elevage->type]);

            $resultat[$code] = Animal::create([
                'elevage_id' => $elevage->id,
                'numero_identification' => $code,
                'espece' => $elevage->type,
                'race' => $race,
                'sexe' => $sexe,
                'date_naissance' => $auj->copy()->subMonths($ageMois)->subDays(mt_rand(0, 25))->toDateString(),
                'poids' => $poids,
                'etat_sante' => $etat,
                'statut' => $statut,
                'created_at' => $auj->copy()->subDays(mt_rand(1, 120))->setTime(mt_rand(8, 18), mt_rand(0, 59)),
            ]);
        }
        return $resultat;
    }

    /* ---------- Ajoute une production ---------- */
    private function produire(Elevage $elevage, ?Animal $animal, string $type, float $quantite, string $unite, Carbon $jour, int $heure): void
    {
        Production::create([
            'elevage_id' => $elevage->id,
            'animal_id' => $animal?->id,
            'type' => $type,
            'quantite' => $quantite,
            'unite' => $unite,
            'date_production' => $jour->toDateString(),
            'created_at' => $jour->copy()->setTime($heure, mt_rand(0, 59)),
        ]);
    }

    /* ---------- Ajoute une distribution d'aliment ---------- */
    private function repas(Elevage $elevage, string $aliment, float $quantite, string $unite, float $cout, Carbon $jour, int $heure): void
    {
        Alimentation::create([
            'elevage_id' => $elevage->id,
            'animal_id' => null,
            'aliment' => $aliment,
            'quantite' => $quantite,
            'unite' => $unite,
            'cout' => $cout,
            'date_alimentation' => $jour->toDateString(),
            'created_at' => $jour->copy()->setTime($heure, mt_rand(0, 59)),
        ]);
    }
}