<p>Halo {{ $memberName }},</p>

@if ($status === 'approved')
    <p>Pendaftaran anggota PustakaIn Anda telah disetujui.</p>
    <p>Nomor anggota Anda: <strong>{{ $memberNumber }}</strong></p>
@else
    <p>Mohon maaf, pendaftaran anggota PustakaIn Anda belum dapat disetujui.</p>
    @if ($rejectionReason)
        <p>Alasan: {{ $rejectionReason }}</p>
    @endif
    <p>Silakan hubungi pustakawan apabila Anda memerlukan informasi lebih lanjut.</p>
@endif

<p>Salam,<br>Tim PustakaIn</p>
