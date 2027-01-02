<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LibrarianAuthController;
use App\Http\Controllers\Api\MemberRegistrationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/login', [AuthController::class, 'store'])->middleware('throttle:5,1');
Route::post('/logout', [AuthController::class, 'destroy'])->middleware('auth:sanctum');
Route::post('/librarian/login', [LibrarianAuthController::class, 'store'])->middleware('throttle:5,1');
Route::post('/member-registrations', [MemberRegistrationController::class, 'store'])->middleware('throttle:5,1');

Route::middleware(['auth:sanctum', 'librarian'])->prefix('librarian')->group(function () {
    Route::post('/logout', [LibrarianAuthController::class, 'destroy']);
    Route::get('/member-registrations', [MemberRegistrationController::class, 'index']);
    Route::patch('/member-registrations/{memberRegistration}', [MemberRegistrationController::class, 'decide']);
    Route::delete('/member-registrations/{memberRegistration}', [MemberRegistrationController::class, 'destroy']);
});
