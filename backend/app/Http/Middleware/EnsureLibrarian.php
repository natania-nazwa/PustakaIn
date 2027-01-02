<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureLibrarian
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless($request->user()?->role === 'pustakawan', 403, 'Akses khusus pustakawan.');

        return $next($request);
    }
}
