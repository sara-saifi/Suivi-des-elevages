<?php

use App\Http\Controllers\Admin\AdminStatsController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\AlimentationController;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\AnimalPhotoController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ElevageController;
use App\Http\Controllers\ProductionController;
use App\Http\Controllers\ReproductionController;
use App\Http\Controllers\TableauDeBordController;
use App\Http\Controllers\TraitementController;
use Illuminate\Support\Facades\Route;

// ---------- Routes publiques ----------
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

// ---------- Utilisateur connecté ----------
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'updateProfil']);

    Route::get('/dashboard', DashboardController::class);

    // Toutes les données du tableau de bord en un seul appel
    Route::get('/tableau-de-bord', TableauDeBordController::class);

    // Photo d'un animal (envoi / suppression)
    Route::post('/animals/{animal}/photo', [AnimalPhotoController::class, 'store']);
    Route::delete('/animals/{animal}/photo', [AnimalPhotoController::class, 'destroy']);

    Route::apiResource('elevages', ElevageController::class);
    Route::apiResource('animals', AnimalController::class);
    Route::apiResource('traitements', TraitementController::class);
    Route::apiResource('alimentations', AlimentationController::class);
    Route::apiResource('reproductions', ReproductionController::class);
    Route::apiResource('productions', ProductionController::class);

    // ---------- Administrateur ----------
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/stats', [AdminStatsController::class, 'index']);
        Route::apiResource('users', AdminUserController::class)->only(['index', 'update', 'destroy']);
    });
});