<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class MemberRegistrationResultMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $memberName,
        public string $status,
        public ?string $memberNumber,
        public ?string $rejectionReason,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->status === 'approved'
                ? 'Konfirmasi Penerimaan Anggota Perpustakaan PustakaIn'
                : 'Informasi Status Pendaftaran Anggota PustakaIn',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.member-registration-result',
            with: [
                'loginUrl' => rtrim((string) config('app.frontend_url'), '/').'/login',
            ],
        );
    }
}
