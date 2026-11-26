<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    public const ROLE_ADMIN = 'admin';
    public const ROLE_ELEVEUR = 'eleveur';

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'telephone',
    ];

    // Jamais renvoyés dans les réponses JSON
    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',   // le mot de passe est chiffré automatiquement
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    // Un éleveur a plusieurs élevages
    public function elevages()
    {
        return $this->hasMany(Elevage::class);
    }

    // Tous les animaux de l'éleveur, en passant par ses élevages
    public function animals()
    {
        return $this->hasManyThrough(Animal::class, Elevage::class);
    }
}