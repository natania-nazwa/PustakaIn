<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MemberRegistration extends Model
{
    protected $fillable = [
        'name',
        'identity_number',
        'gender',
        'date_of_birth',
        'user_type',
        'institution',
        'class_or_job',
        'phone',
        'email',
        'address',
        'status',
        'member_number',
        'rejection_reason',
        'decided_at',
    ];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'decided_at' => 'datetime',
        ];
    }
}
