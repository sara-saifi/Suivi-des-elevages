<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Alimentation extends Model
{
    use HasFactory;

    protected $fillable = [
        'elevage_id',
        'animal_id',
        'aliment',
        'quantite',
        'unite',
        'date_alimentation',
        'cout',
        'observations',
    ];

    protected function casts(): array
    {
        return [
            'date_alimentation' => 'date:Y-m-d',
            'quantite' => 'float',
            'cout' => 'float',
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