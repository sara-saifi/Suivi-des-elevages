<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('traitements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animal_id')->constrained()->cascadeOnDelete();
            $table->enum('type', ['vaccination', 'soin', 'vermifuge', 'autre']);
            $table->string('produit');
            $table->string('dose')->nullable();
            $table->date('date_traitement');
            $table->date('prochaine_date')->nullable();
            $table->string('veterinaire')->nullable();
            $table->decimal('cout', 10, 2)->nullable();
            $table->text('observations')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('traitements');
    }
};