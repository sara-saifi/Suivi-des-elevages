<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Une naissance dans un élevage.
 * Le nouveau-né est un animal (table animals).
 */
class Reproduction extends Model
{
    protected $fillable = [
        'elevage_id',
        'animal_id',
        'date_naissance',
    ];

    protected $casts = [
        'date_naissance' => 'date:Y-m-d',
    ];

    // L'élevage où l'animal est né
    public function elevage(): BelongsTo
    {
        return $this->belongsTo(Elevage::class);
    }

    // Le nouveau-né
    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }
}