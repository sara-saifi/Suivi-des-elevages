<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Elevage extends Model
{
    use HasFactory;

    public const TYPES = ['bovin', 'ovin', 'caprin', 'equin', 'camelin', 'volaille', 'lapin'];

    protected $fillable = [
        'user_id',
        'nom',
        'type',
        'localisation',
        'capacite',
        'description',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function animals()
    {
        return $this->hasMany(Animal::class);
    }

    public function productions()
    {
        return $this->hasMany(Production::class);
    }

    public function alimentations()
    {
        return $this->hasMany(Alimentation::class);
    }

    // Un admin voit tout, un éleveur ne voit que SES élevages
    public function scopeVisiblesPar(Builder $query, User $user): Builder
    {
        return $user->isAdmin() ? $query : $query->where('user_id', $user->id);
    }
}