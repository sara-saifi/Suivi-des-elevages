<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('productions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('elevage_id')->constrained()->cascadeOnDelete();
            $table->foreignId('animal_id')->nullable()->constrained('animals')->nullOnDelete();
            // Produit : lait, lait_fermente, beurre, fromage, viande, laine, oeufs
            // (la liste autorisée dépend du type de l'élevage)
            $table->string('type', 30);
            $table->decimal('quantite', 10, 2);
            // Unité ajoutée automatiquement : L, kg ou pièces
            $table->string('unite', 20);
            $table->date('date_production');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('productions');
    }
};