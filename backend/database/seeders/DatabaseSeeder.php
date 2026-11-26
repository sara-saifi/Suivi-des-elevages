<?php

namespace Database\Seeders;

use App\Models\Elevage;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ========== 1. COMPTES DE TEST ==========
        // updateOrCreate : crée le compte, ou le met à jour s'il existe déjà
        // (on peut donc relancer le seeder sans erreur "Duplicate entry")
        User::updateOrCreate(
            ['email' => 'admin@elevages.ma'],
            ['name' => 'Administrateur', 'password' => 'admin1234', 'role' => 'admin']
        );

        $ahmed = User::updateOrCreate(
            ['email' => 'eleveur@elevages.ma'],
            ['name' => 'Ahmed Eleveur', 'password' => 'eleveur1234', 'role' => 'eleveur', 'telephone' => '0612345678']
        );

        $fatima = User::updateOrCreate(
            ['email' => 'fatima@elevages.ma'],
            ['name' => 'Fatima Bergère', 'password' => 'eleveur1234', 'role' => 'eleveur', 'telephone' => '0698765432']
        );

        // Les données de démo ne sont créées qu'une seule fois
        if (Elevage::query()->exists()) {
            return;
        }

        // ========== 2. ÉLEVAGES ==========
        $ferme = $ahmed->elevages()->create([
            'nom' => 'Ferme laitière Souss', 'type' => 'bovin',
            'localisation' => 'Taroudant', 'capacite' => 50,
        ]);

        $bergerie = $ahmed->elevages()->create([
            'nom' => 'Bergerie Atlas', 'type' => 'ovin',
            'localisation' => 'Agadir', 'capacite' => 200,
        ]);

        $chevrerie = $fatima->elevages()->create([
            'nom' => 'Chèvrerie Argan', 'type' => 'caprin',
            'localisation' => 'Tiznit', 'capacite' => 80,
        ]);

        // ========== 3. ANIMAUX ==========
        $vache1 = $ferme->animals()->create([
            'numero_identification' => 'MA-BOV-001', 'nom' => 'Hanna', 'espece' => 'bovin',
            'race' => 'Holstein', 'sexe' => 'femelle', 'date_naissance' => '2021-03-15', 'poids' => 580,
        ]);
        $vache2 = $ferme->animals()->create([
            'numero_identification' => 'MA-BOV-002', 'nom' => 'Zahra', 'espece' => 'bovin',
            'race' => 'Montbéliarde', 'sexe' => 'femelle', 'date_naissance' => '2020-07-02', 'poids' => 620,
            'etat_sante' => 'en_traitement',
        ]);
        $taureau = $ferme->animals()->create([
            'numero_identification' => 'MA-BOV-003', 'nom' => 'Sultan', 'espece' => 'bovin',
            'race' => 'Holstein', 'sexe' => 'male', 'date_naissance' => '2019-11-20', 'poids' => 890,
        ]);

        $brebis = $bergerie->animals()->create([
            'numero_identification' => 'MA-OVI-001', 'espece' => 'ovin',
            'race' => 'Sardi', 'sexe' => 'femelle', 'date_naissance' => '2023-01-10', 'poids' => 55,
        ]);
        $belier = $bergerie->animals()->create([
            'numero_identification' => 'MA-OVI-002', 'espece' => 'ovin',
            'race' => 'Sardi', 'sexe' => 'male', 'date_naissance' => '2022-02-05', 'poids' => 78,
        ]);

        $chevre = $chevrerie->animals()->create([
            'numero_identification' => 'MA-CAP-001', 'nom' => 'Mimi', 'espece' => 'caprin',
            'race' => 'Draa', 'sexe' => 'femelle', 'date_naissance' => '2022-09-12', 'poids' => 42,
            'etat_sante' => 'malade',
        ]);

        // ========== 4. SANTÉ (traitements) ==========
        $vache1->traitements()->create([
            'type' => 'vaccination', 'produit' => 'Vaccin fièvre aphteuse', 'dose' => '5 ml',
            'date_traitement' => now()->subMonths(6)->toDateString(),
            'prochaine_date' => now()->addDays(3)->toDateString(),   // rappel dans 3 jours -> alerte
            'veterinaire' => 'Dr Benali', 'cout' => 120,
        ]);
        $vache2->traitements()->create([
            'type' => 'soin', 'produit' => 'Oxytétracycline', 'dose' => '10 ml',
            'date_traitement' => now()->subDays(2)->toDateString(),
            'veterinaire' => 'Dr Benali', 'cout' => 250, 'observations' => 'Mammite',
        ]);
        $brebis->traitements()->create([
            'type' => 'vermifuge', 'produit' => 'Ivermectine', 'dose' => '2 ml',
            'date_traitement' => now()->subMonth()->toDateString(),
            'prochaine_date' => now()->addMonths(2)->toDateString(), 'cout' => 40,
        ]);
        $chevre->traitements()->create([
            'type' => 'soin', 'produit' => 'Anti-inflammatoire',
            'date_traitement' => now()->toDateString(), 'veterinaire' => 'Dr Amrani', 'cout' => 90,
        ]);

        // ========== 5. PRODUCTION ==========
        for ($i = 0; $i < 30; $i++) {
            $jour = now()->subDays($i * 5)->toDateString();
            $ferme->productions()->create(['animal_id' => $vache1->id, 'type' => 'lait', 'quantite' => rand(18, 28), 'unite' => 'L', 'date_production' => $jour]);
            $ferme->productions()->create(['animal_id' => $vache2->id, 'type' => 'lait', 'quantite' => rand(15, 25), 'unite' => 'L', 'date_production' => $jour]);
        }
        $bergerie->productions()->create(['type' => 'laine', 'quantite' => 35, 'unite' => 'kg', 'date_production' => now()->subMonths(2)->toDateString()]);
        $chevrerie->productions()->create(['animal_id' => $chevre->id, 'type' => 'lait', 'quantite' => 3.5, 'unite' => 'L', 'date_production' => now()->toDateString()]);

        // ========== 6. ALIMENTATION ==========
        for ($i = 0; $i < 10; $i++) {
            $jour = now()->subDays($i * 3)->toDateString();
            $ferme->alimentations()->create(['aliment' => 'Foin de luzerne', 'quantite' => 120, 'unite' => 'kg', 'date_alimentation' => $jour, 'cout' => 360]);
            $bergerie->alimentations()->create(['aliment' => 'Orge', 'quantite' => 80, 'unite' => 'kg', 'date_alimentation' => $jour, 'cout' => 280]);
        }
        $chevrerie->alimentations()->create(['aliment' => 'Concentré', 'quantite' => 25, 'unite' => 'kg', 'date_alimentation' => now()->toDateString(), 'cout' => 110]);

        // ========== 7. REPRODUCTION ==========
        $vache1->reproductions()->create([
            'male_id' => $taureau->id, 'type' => 'naturelle',
            'date_saillie' => now()->subDays(265)->toDateString(),
            'date_mise_bas_prevue' => now()->addDays(18)->toDateString(),   // mise bas dans 18 jours -> alerte
            'statut' => 'gestante',
        ]);
        $brebis->reproductions()->create([
            'male_id' => $belier->id, 'type' => 'naturelle',
            'date_saillie' => now()->subDays(60)->toDateString(),
            'date_mise_bas_prevue' => now()->addDays(90)->toDateString(),
            'statut' => 'gestante',
        ]);
    }
}