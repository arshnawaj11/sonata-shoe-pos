<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\ProductVariantController;

Route::post('/login', [AuthController::class, 'login']);


// PRODUCTS
Route::get('/products', [ProductController::class, 'index']);
Route::post('/products', [ProductController::class, 'store']);
Route::put('/products/{id}', [ProductController::class, 'update']);
Route::delete('/products/{id}', [ProductController::class, 'destroy']);


// INVENTORY / STOCK
Route::put('/product-variants/{id}/stock', [ProductVariantController::class, 'updateStock']);


// INVENTORY HISTORY
Route::get('/inventory-movements', [ProductVariantController::class, 'movements']);