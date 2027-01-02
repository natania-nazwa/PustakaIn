<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('member_registrations', function (Blueprint $table) {
            $table->id();
            $table->string('name', 160);
            $table->string('identity_number', 32)->unique();
            $table->string('gender', 30);
            $table->date('date_of_birth');
            $table->string('user_type', 30);
            $table->string('institution', 180)->nullable();
            $table->string('class_or_job', 120)->nullable();
            $table->string('phone', 24);
            $table->string('email')->nullable();
            $table->text('address');
            $table->string('status', 20)->default('pending')->index();
            $table->string('member_number', 32)->nullable()->unique();
            $table->text('rejection_reason')->nullable();
            $table->timestamp('decided_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('member_registrations');
    }
};
