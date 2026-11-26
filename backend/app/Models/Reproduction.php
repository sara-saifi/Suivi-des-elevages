<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Reproduction extends Model
{
    use HasFactory;

    public const TYPES = ['naturelle', 'insemination'];
    public const STATUTS = ['en_attente', 'gestante', 'mise_bas', 'echec'];

    // Durée moyenne de gestation (en jours) par espèce
    public const GESTATION_JOURS = [
        'bovin' => 283,
        'ovin' => 150,
        'caprin' => 150,
        'equin' => 340,
        'camelin' => 390,
        'lapin' => 31,
    ];

    protected $fillable = [
        'animal_id',
        'male_id',
        'type',
        'date_saillie',
        'date_mise_bas_prevue',
        'date_mise_bas',
        'nombre_petits',
        'statut',
        'observations',
    ];

    protected function casts(): array
    {
        return [
            'date_saillie' => 'date:Y-m-d',
            'date_mise_bas_prevue' => 'date:Y-m-d',
            'date_mise_bas' => 'date:Y-m-d',
        ];
    }

    // La femelle
    public function animal()
    {
        return $this->belongsTo(Animal::class);
    }

    // Le mâle (colonne male_id -> table animals)
    public function male()
    {
        return $this->belongsTo(Animal::class, 'male_id');
    }

    public function scopeVisiblesPar(Builder $query, User $user): Builder
    {
        return $user->isAdmin()
            ? $query
            : $query->whereHas('animal.elevage', fn ($q) => $q->where('user_id', $user->id));
    }
}