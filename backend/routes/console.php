<?php

use App\Models\User;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('librarian:create {email} {name}', function (string $email, string $name) {
    $password = $this->secret('Kata sandi pustakawan (minimal 12 karakter)');
    $confirmation = $this->secret('Ulangi kata sandi');

    if (strlen($password) < 12 || $password !== $confirmation) {
        $this->error('Kata sandi harus minimal 12 karakter dan kedua isian harus sama.');

        return 1;
    }

    User::query()->updateOrCreate(
        ['email' => strtolower($email)],
        ['name' => $name, 'password' => Hash::make($password), 'role' => 'pustakawan'],
    );

    $this->info('Akun pustakawan siap digunakan.');

    return 0;
})->purpose('Membuat atau memperbarui akun pustakawan');
