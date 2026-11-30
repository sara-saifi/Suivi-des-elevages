<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('elevages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('nom');
            // Chaque élevage est spécialisé dans un type d'animal
            $table->enum('type', ['bovin', 'ovin', 'caprin', 'avicole']);
            $table->string('localisation')->nullable();
            $table->unsignedInteger('capacite')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('elevages');
    }
};