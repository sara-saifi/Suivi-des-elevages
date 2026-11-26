<?php

use App\Http\Controllers\Admin\AdminStatsController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ElevageController;
use App\Http\Controllers\ProductionController;
use App\Http\Controllers\TraitementController;
use Illuminate\Support\Facades\Route;

// Routes publiques
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Routes pour tout utilisateur connecté (éleveur ou admin)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::apiResource('elevages', ElevageController::class);
    Route::apiResource('animals', AnimalController::class);
    Route::apiResource('traitements', TraitementController::class);
    Route::apiResource('productions', ProductionController::class);

    // Routes réservées à l'admin
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/stats', [AdminStatsController::class, 'index']);
        Route::apiResource('users', AdminUserController::class)->only(['index', 'update', 'destroy']);
    });
});