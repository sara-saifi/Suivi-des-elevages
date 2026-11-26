<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reproductions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animal_id')->constrained()->cascadeOnDelete();
            $table->foreignId('male_id')->nullable()->constrained('animals')->nullOnDelete();
            $table->enum('type', ['naturelle', 'insemination'])->default('naturelle');
            $table->date('date_saillie');
            $table->date('date_mise_bas_prevue')->nullable();
            $table->date('date_mise_bas')->nullable();
            $table->unsignedTinyInteger('nombre_petits')->nullable();
            $table->enum('statut', ['en_attente', 'gestante', 'mise_bas', 'echec'])->default('en_attente');
            $table->text('observations')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reproductions');
    }
};