<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Traitement extends Model
{
    use HasFactory;

    public const TYPES = ['vaccination', 'soin', 'vermifuge', 'autre'];

    protected $fillable = [
        'animal_id',
        'type',
        'produit',
        'dose',
        'date_traitement',
        'prochaine_date',
        'veterinaire',
        'cout',
        'observations',
    ];

    protected function casts(): array
    {
        return [
            'date_traitement' => 'date:Y-m-d',
            'prochaine_date' => 'date:Y-m-d',
            'cout' => 'float',
        ];
    }

    public function animal()
    {
        return $this->belongsTo(Animal::class);
    }

    // traitement -> animal -> élevage -> user
    public function scopeVisiblesPar(Builder $query, User $user): Builder
    {
        return $user->isAdmin()
            ? $query
            : $query->whereHas('animal.elevage', fn ($q) => $q->where('user_id', $user->id));
    }
}