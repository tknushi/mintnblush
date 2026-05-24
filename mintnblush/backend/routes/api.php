<?php

use App\Http\Controllers\Api\TravelPlanController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::get('/health', fn () => response()->json(['ok' => true]));

Route::apiResource('travel-plans', TravelPlanController::class);
Route::post('travel-plans/{travel_plan}/expenses', [TravelPlanController::class, 'storeExpense']);
