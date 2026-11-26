<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Production extends Model
{
    use HasFactory;

    public const TYPES = ['lait', 'oeufs', 'laine', 'viande', 'autre'];
    public const UNITES = ['L', 'kg', 'unite'];

    protected $fillable = [
        'elevage_id',
        'animal_id',
        'type',
        'quantite',
        'unite',
        'date_production',
        'observations',
    ];

    protected function casts(): array
    {
        return [
            'date_production' => 'date:Y-m-d',
            'quantite' => 'float',
        ];
    }

    public function elevage()
    {
        return $this->belongsTo(Elevage::class);
    }

    public function animal()
    {
        return $this->belongsTo(Animal::class);
    }

    public function scopeVisiblesPar(Builder $query, User $user): Builder
    {
        return $user->isAdmin()
            ? $query
            : $query->whereHas('elevage', fn ($q) => $q->where('user_id', $user->id));
    }
}