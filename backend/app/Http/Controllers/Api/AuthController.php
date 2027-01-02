<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::query()->where('email', strtolower($credentials['email']))->first();
        if (
            ! $user
            || ! in_array($user->role, ['anggota', 'pustakawan', 'pimpinan'], true)
            || ! Hash::check($credentials['password'], $user->password)
        ) {
            return response()->json(['message' => 'Email atau kata sandi tidak sesuai.'], 401);
        }

        return response()->json([
            'token' => $user->createToken('pustakain-login', ['*'], now()->addHours(12))->plainTextToken,
            'name' => $user->name,
            'role' => $user->role,
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Anda telah keluar.']);
    }
}
