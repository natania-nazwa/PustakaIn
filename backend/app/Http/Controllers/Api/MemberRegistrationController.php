<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\MemberRegistrationResultMail;
use App\Models\MemberRegistration;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Throwable;

class MemberRegistrationController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'identity_number' => [
                'required',
                'string',
                'max:32',
                Rule::unique('member_registrations', 'identity_number')
                    ->where(fn (Builder $query) => $query->where('status', '!=', 'rejected')),
            ],
            'gender' => ['required', Rule::in(['Laki-laki', 'Perempuan'])],
            'date_of_birth' => ['required', 'date', 'before:today'],
            'user_type' => ['required', Rule::in(['Siswa', 'Guru', 'Staf', 'Mahasiswa', 'Umum'])],
            'institution' => ['nullable', 'string', 'max:180'],
            'class_or_job' => ['nullable', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:24', 'regex:/^[0-9+().\\s-]{8,24}$/'],
            'email' => ['nullable', 'email', 'max:254'],
            'address' => ['required', 'string', 'max:2000'],
        ]);
        $registration = DB::transaction(function () use ($validated): MemberRegistration {
            $rejectedRegistration = MemberRegistration::query()
                ->where('identity_number', $validated['identity_number'])
                ->where('status', 'rejected')
                ->lockForUpdate()
                ->first();

            if ($rejectedRegistration) {
                $rejectedRegistration->fill([
                    ...$validated,
                    'status' => 'pending',
                    'member_number' => null,
                    'rejection_reason' => null,
                    'decided_at' => null,
                ]);
                $rejectedRegistration->save();

                return $rejectedRegistration;
            }

            return MemberRegistration::create([...$validated, 'status' => 'pending']);
        });

        return response()->json([
            'data' => [
                'reference' => 'REG-'.str_pad((string) $registration->id, 6, '0', STR_PAD_LEFT),
                'status' => $registration->status,
            ],
        ], 201);
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => MemberRegistration::query()->latest()->get()->map(
                fn (MemberRegistration $registration): array => $this->present($registration)
            ),
        ]);
    }

    public function decide(Request $request, MemberRegistration $memberRegistration): JsonResponse
    {
        $decision = $request->validate([
            'status' => ['required', Rule::in(['approved', 'rejected'])],
            'rejection_reason' => ['nullable', 'required_if:status,rejected', 'string', 'max:1000'],
        ]);

        $registration = DB::transaction(function () use ($decision, $memberRegistration): MemberRegistration {
            $registration = MemberRegistration::query()->lockForUpdate()->findOrFail($memberRegistration->id);
            abort_unless($registration->status === 'pending', 409, 'Pendaftaran ini sudah diproses.');

            $registration->status = $decision['status'];
            $registration->rejection_reason = $decision['status'] === 'rejected'
                ? trim($decision['rejection_reason'])
                : null;
            $registration->member_number = $decision['status'] === 'approved'
                ? 'AG-'.str_pad((string) $registration->id, 6, '0', STR_PAD_LEFT)
                : null;
            $registration->decided_at = now();
            $registration->save();

            return $registration;
        });

        $notificationSent = false;
        $message = $registration->email
            ? 'Status pendaftaran berhasil diperbarui.'
            : 'Status diperbarui. Pendaftar tidak mencantumkan email untuk menerima pemberitahuan.';

        if ($registration->email) {
            try {
                Mail::to($registration->email)->send(new MemberRegistrationResultMail(
                    $registration->name,
                    $registration->status,
                    $registration->member_number,
                    $registration->rejection_reason,
                ));
                $notificationSent = true;
            } catch (Throwable $exception) {
                Log::error('Email hasil verifikasi anggota gagal dikirim.', [
                    'registration_id' => $registration->id,
                    'exception' => $exception->getMessage(),
                ]);
                $message = 'Status tersimpan, tetapi email pemberitahuan gagal dikirim. Periksa konfigurasi email.';
            }
        }

        return response()->json([
            'data' => $this->present($registration),
            'notification_sent' => $notificationSent,
            'message' => $message,
        ]);
    }

    public function destroy(MemberRegistration $memberRegistration): JsonResponse
    {
        $memberRegistration->delete();

        return response()->json(['message' => 'Data pendaftaran dihapus.']);
    }

    private function present(MemberRegistration $registration): array
    {
        return [
            'id' => $registration->id,
            'name' => $registration->name,
            'identity_number' => $registration->identity_number,
            'gender' => $registration->gender,
            'date_of_birth' => $registration->date_of_birth->toDateString(),
            'user_type' => $registration->user_type,
            'institution' => $registration->institution,
            'class_or_job' => $registration->class_or_job,
            'phone' => $registration->phone,
            'email' => $registration->email,
            'address' => $registration->address,
            'status' => $registration->status,
            'member_number' => $registration->member_number,
            'rejection_reason' => $registration->rejection_reason,
            'created_at' => $registration->created_at->toISOString(),
        ];
    }
}
