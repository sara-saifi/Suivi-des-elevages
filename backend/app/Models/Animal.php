<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Animal extends Model
{
    use HasFactory;

    public const ETATS_SANTE = ['sain', 'malade', 'en_traitement'];
    public const STATUTS = ['actif', 'vendu', 'mort'];

    protected $fillable = [
        'elevage_id',
        'numero_identification',
        'nom',
        'espece',
        'race',
        'sexe',
        'date_naissance',
        'poids',
        'etat_sante',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'date_naissance' => 'date:Y-m-d',
            'poids' => 'float',
        ];
    }

    public function elevage()
    {
        return $this->belongsTo(Elevage::class);
    }

    // SANTÉ
    public function traitements()
    {
        return $this->hasMany(Traitement::class);
    }

    // PRODUCTION
    public function productions()
    {
        return $this->hasMany(Production::class);
    }

    // ALIMENTATION
    public function alimentations()
    {
        return $this->hasMany(Alimentation::class);
    }

    // REPRODUCTION (quand l'animal est la femelle)
    public function reproductions()
    {
        return $this->hasMany(Reproduction::class);
    }

    // Les animaux visibles = ceux des élevages de l'utilisateur
    public function scopeVisiblesPar(Builder $query, User $user): Builder
    {
        return $user->isAdmin()
            ? $query
            : $query->whereHas('elevage', fn ($q) => $q->where('user_id', $user->id));
    }
}