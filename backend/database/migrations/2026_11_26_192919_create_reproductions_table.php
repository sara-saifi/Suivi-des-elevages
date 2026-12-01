<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Reproduction = les NAISSANCES.
     * Chaque naissance est liée au nouvel animal créé dans la table animals.
     */
    public function up(): void
    {
        Schema::create('reproductions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('elevage_id')->constrained()->cascadeOnDelete();
            // Le nouveau-né (un animal = une naissance)
            $table->foreignId('animal_id')->unique()->constrained('animals')->cascadeOnDelete();
            $table->date('date_naissance');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reproductions');
    }
};