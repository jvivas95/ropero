<?php

use App\Http\Controllers\CategoriaController;
use App\Http\Controllers\EntregaController;
use App\Http\Controllers\PersonaController;
use App\Http\Controllers\VoluntarioController;
use App\Http\Controllers\PrendaController;
use App\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('login', [AuthController::class, 'login']);

Route::middleware(['auth:sanctum'])->group(function () {

    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('change-password', [AuthController::class, 'changePassword']);

    Route::get('/user', fn (Request $request) => $request->user());

    Route::get('personas/find', [PersonaController::class, 'find']);
    Route::apiResource('personas', PersonaController::class);

    Route::get('voluntarios/find', [VoluntarioController::class, 'find']);
    Route::apiResource('voluntarios', VoluntarioController::class)->except(['destroy']);

    Route::apiResource('categorias', CategoriaController::class)->except(['destroy']);

    Route::get('prendas/find', [PrendaController::class, 'find']);
    Route::apiResource('prendas', PrendaController::class)->except(['destroy']);

    Route::apiResource('entregas', EntregaController::class)->only(['index', 'store', 'show']);
});
