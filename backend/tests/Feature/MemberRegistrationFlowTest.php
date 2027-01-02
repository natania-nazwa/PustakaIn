<?php

namespace Tests\Feature;

use App\Mail\MemberRegistrationResultMail;
use App\Models\MemberRegistration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MemberRegistrationFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_registration_is_saved_as_pending(): void
    {
        $response = $this->postJson('/api/member-registrations', $this->validRegistration());

        $response->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.reference', 'REG-000001');
        $this->assertDatabaseHas('member_registrations', [
            'identity_number' => '3276010101010001',
            'status' => 'pending',
        ]);
    }

    public function test_public_registration_requires_the_requested_identity_fields(): void
    {
        $this->postJson('/api/member-registrations', [
            'name' => 'Ayu Pratiwi',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['identity_number', 'gender', 'date_of_birth', 'user_type', 'phone', 'address']);
    }

    public function test_rejected_applicant_can_resubmit_their_registration(): void
    {
        $registration = MemberRegistration::create([
            ...$this->validRegistration(),
            'status' => 'rejected',
            'rejection_reason' => 'Perbaiki dokumen.',
            'decided_at' => now(),
        ]);

        $this->postJson('/api/member-registrations', $this->validRegistration())
            ->assertCreated()
            ->assertJsonPath('data.reference', 'REG-000001')
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('member_registrations', [
            'id' => $registration->id,
            'status' => 'pending',
            'rejection_reason' => null,
        ]);
    }

    public function test_email_is_optional_and_missing_email_is_reported_to_the_librarian(): void
    {
        Mail::fake();
        $registrationData = $this->validRegistration();
        unset($registrationData['email']);

        $created = $this->postJson('/api/member-registrations', $registrationData)
            ->assertCreated()
            ->json('data.reference');
        $registration = MemberRegistration::query()->whereNull('email')->firstOrFail();
        Sanctum::actingAs(User::factory()->create(['role' => 'pustakawan']));

        $this->patchJson("/api/librarian/member-registrations/{$registration->id}", [
            'status' => 'approved',
        ])->assertOk()
            ->assertJsonPath('notification_sent', false)
            ->assertJsonPath('message', 'Status diperbarui. Pendaftar tidak mencantumkan email untuk menerima pemberitahuan.');

        $this->assertSame('REG-000001', $created);
        Mail::assertNothingSent();
    }

    public function test_only_librarians_can_review_registrations(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'pimpinan']));

        $this->getJson('/api/librarian/member-registrations')->assertForbidden();
    }

    public function test_librarian_can_approve_registration_and_email_the_member_number(): void
    {
        Mail::fake();
        $registration = MemberRegistration::create($this->validRegistration());
        Sanctum::actingAs(User::factory()->create(['role' => 'pustakawan']));

        $this->patchJson("/api/librarian/member-registrations/{$registration->id}", [
            'status' => 'approved',
        ])->assertOk()
            ->assertJsonPath('data.status', 'approved')
            ->assertJsonPath('data.member_number', 'AG-000001')
            ->assertJsonPath('notification_sent', true);

        Mail::assertSent(MemberRegistrationResultMail::class, fn (MemberRegistrationResultMail $mail): bool => $mail->status === 'approved'
            && $mail->memberNumber === 'AG-000001');
    }

    public function test_librarian_can_reject_registration_with_a_reason_and_email_it(): void
    {
        Mail::fake();
        $registration = MemberRegistration::create($this->validRegistration());
        Sanctum::actingAs(User::factory()->create(['role' => 'pustakawan']));

        $this->patchJson("/api/librarian/member-registrations/{$registration->id}", [
            'status' => 'rejected',
            'rejection_reason' => 'Mohon unggah data identitas yang lebih jelas.',
        ])->assertOk()
            ->assertJsonPath('data.status', 'rejected')
            ->assertJsonPath('data.rejection_reason', 'Mohon unggah data identitas yang lebih jelas.')
            ->assertJsonPath('notification_sent', true);

        Mail::assertSent(MemberRegistrationResultMail::class, fn (MemberRegistrationResultMail $mail): bool => $mail->status === 'rejected'
            && $mail->rejectionReason === 'Mohon unggah data identitas yang lebih jelas.');
    }

    public function test_rejection_requires_a_reason(): void
    {
        $registration = MemberRegistration::create($this->validRegistration());
        Sanctum::actingAs(User::factory()->create(['role' => 'pustakawan']));

        $this->patchJson("/api/librarian/member-registrations/{$registration->id}", [
            'status' => 'rejected',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['rejection_reason']);
    }

    public function test_librarian_login_returns_a_sanctum_token(): void
    {
        User::factory()->create([
            'email' => 'librarian@pustakain.test',
            'password' => Hash::make('a-safe-password'),
            'role' => 'pustakawan',
        ]);

        $response = $this->postJson('/api/librarian/login', [
            'email' => 'librarian@pustakain.test',
            'password' => 'a-safe-password',
        ])->assertOk()->assertJsonStructure(['token']);

        $this->withToken($response->json('token'))
            ->getJson('/api/librarian/member-registrations')
            ->assertOk();
    }

    private function validRegistration(): array
    {
        return [
            'name' => 'Ayu Pratiwi',
            'identity_number' => '3276010101010001',
            'gender' => 'Perempuan',
            'date_of_birth' => '2000-05-10',
            'user_type' => 'Mahasiswa',
            'institution' => 'Universitas Contoh',
            'class_or_job' => 'Semester 4',
            'phone' => '+6281234567890',
            'email' => 'ayu@example.test',
            'address' => 'Jl. Contoh No. 10',
        ];
    }
}
