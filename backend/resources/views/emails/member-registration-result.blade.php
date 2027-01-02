<h1>{{ $status === 'approved' ? 'Konfirmasi Penerimaan Anggota Perpustakaan PustakaIn' : 'Informasi Status Pendaftaran Anggota PustakaIn' }}</h1>
<p>Yth. <strong>{{ $memberName }}</strong>,</p>

@if ($status === 'approved')
    <p>Selamat!</p>
    <p>Kami informasikan bahwa pendaftaran Anda sebagai anggota Perpustakaan telah berhasil diterima. Data pendaftaran Anda telah diverifikasi dan kini Anda resmi menjadi anggota Perpustakaan.</p>
    <p>Nomor anggota Anda: <strong>{{ $memberNumber }}</strong></p>
    <p>Untuk melanjutkan proses, silakan login melalui tautan berikut:</p>
    <p><a href="{{ $loginUrl }}">Masuk ke PustakaIn</a></p>
    <p>Setelah berhasil login, Anda dapat mengakses layanan dan informasi keanggotaan melalui sistem PustakaIn.</p>
    <p>Terima kasih telah bergabung menjadi bagian dari anggota Perpustakaan PustakaIn.</p>
@else
    <p>Terima kasih telah melakukan pendaftaran sebagai anggota Perpustakaan PustakaIn.</p>
    <p>Mohon maaf, setelah dilakukan pemeriksaan, pendaftaran Anda belum dapat kami terima karena terdapat data yang belum sesuai atau perlu diperbaiki.</p>
    @if ($rejectionReason)
        <p>Catatan verifikasi: {{ $rejectionReason }}</p>
    @endif
    <p>Silakan periksa kembali data pendaftaran Anda dan lakukan pendaftaran ulang sesuai ketentuan yang berlaku.</p>
    <p>Apabila membutuhkan informasi lebih lanjut, silakan menghubungi petugas perpustakaan.</p>
    <p>Terima kasih atas perhatian dan pengertiannya.</p>
@endif

<p>Salam hangat,<br>Admin PustakaIn<br>Perpustakaan</p>
