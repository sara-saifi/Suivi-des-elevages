<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('animals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('elevage_id')->constrained()->cascadeOnDelete();
            $table->string('numero_identification')->unique();
            $table->string('nom')->nullable();
            $table->string('espece');
            $table->string('race')->nullable();
            $table->enum('sexe', ['male', 'femelle']);
            $table->date('date_naissance')->nullable();
            $table->decimal('poids', 8, 2)->nullable();
            $table->enum('etat_sante', ['sain', 'malade', 'en_traitement'])->default('sain');
            $table->enum('statut', ['actif', 'vendu', 'mort'])->default('actif');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('animals');
    }
};