# Update Off Duty: tema waktu dan catatan pop-up

Paket ini adalah source lengkap terbaru, digabung dari `On-Duty-Off-Topic-Catatan-Pribadi.zip` dan tema waktu. **Jangan hapus database lama.** Akun dan data lama tetap dipakai.

## Fitur

- Semua anggota aktif dapat mengirim catatan kepada anggota lain lewat **People → ✳ Kirim catatan**. Pengirim memasukkan tautan panggilan suara WhatsApp yang dibuat di WhatsApp.
- Catatan tampil otomatis sebagai pop-up sekali pada akun penerima ketika aplikasi terhubung. Pengirim tidak melihat pop-up kirimannya sendiri. Penerima bisa memilih jawaban dan tombol akhir membuka tautan panggilan suara.
- Tampilan catatan memakai oranye hangat, siluet bulan dan bintang, tetap sama pada semua waktu.
- Tema aplikasi mengikuti sapaan WIB: Ohayou 05.00–10.59, Konnichiwa 11.00–17.59, Konbanwa 18.00–04.59. Ikon dan kartu sapaan ikut berubah. Waktu memakai offset server Firebase yang sudah ada.
- Navigasi lima menu selalu terlihat di bawah layar. Beranda menampilkan tombol chat langsung pada teman, sesi pending/aktif, dan empat game pilihan. Daftar game ditampilkan sebagai baris.
- Inbox hanya menampilkan nudge dan catatan pribadi yang benar-benar dikirim teman, terbaru di atas dengan waktu relatif. Notifikasi chat, undangan game, giliran, dan hasil tetap berada di halaman **Notifications** lewat ikon lonceng. Undangan game juga terlihat sebagai sesi di Home dan Games. Tidak ada pesan contoh yang disisipkan ke database. Kartu statistik atas mengikuti gaya mockup.
- Di chat penuh dan chat mengambang dalam ruang game, tampil gelembung berisi tiga titik bergerak saat lawan bicara menulis, tanpa teks status yang terlihat. Hanya penanda waktu sementara yang disimpan; teks draf tidak dikirim. Indikator berhenti saat mengetik berhenti, pesan dikirim, chat ditutup, atau aplikasi masuk latar.
- Tampilan chat mengikuti mockup minimalis: header beravatar dan indikator kehadiran, bubble dua warna, kolom pesan dan indikator mengetik dalam satu panel. Menu bawah kini rata dengan halaman, tanpa bayangan mengambang.
- Ular Tangga Mini pada sesi baru memakai 10 petak obrolan dan bank 20 pertanyaan. Saat mendarat, satu ID pertanyaan tersimpan bersama papan sehingga tampil sama di kedua akun dan tidak berulang sebelum 20 soal dipakai. Bidak memakai avatar profil setiap pemain. Sesi lama tetap pada tujuh petak sebelumnya.
- Chat penuh dan panel chat ruang game mendukung reaksi cepat: ketuk ☺ pada bubble, pilih ❤️ 😂 🤭 atau 👀. Tiap akun dapat mengganti atau menghapus reaksinya sendiri. Reaksi ikut terhapus bersama pesan atau saat clear chat.
- Foto yang sudah dikirim dapat diketuk untuk melihat pratinjau layar penuh, ditutup lewat ✕, area luar foto, atau Escape. Pratinjau memakai foto yang sudah tersimpan pada pesan dan ikut tertutup saat pesan dihapus atau kedaluwarsa.

## Pemasangan

1. Cadangkan repository saat ini, lalu ekspor JSON database dan salin Rules aktif dari Firebase Console.
2. Ekstrak ZIP ini **di atas** folder `off-duty` repository. Ganti file dengan nama sama. Jangan menghapus file lain. Pertahankan `assets/config.js` yang sudah berisi konfigurasi Firebase Anda; file itu tidak ada dalam ZIP.
3. Di Firebase Console → Realtime Database → Rules, terbitkan isi `database.rules.json` dari paket ini **sebelum** mendorong source aplikasi. Rules mencakup node `typing`, format papan Ular Tangga baru, dan reaksi pada pesan chat. Mengunggah file Rules ke GitHub saja tidak mengubah aturan database yang aktif. Jika Rules produksi sudah memiliki penyesuaian lain setelah source paket ini dibuat, gabungkan penyesuaian itu dahulu sebelum publish.
4. Commit dan push seluruh isi folder repository seperti biasa. Tunggu GitHub Pages selesai memperbarui, lalu buka ulang aplikasi di kedua ponsel.

## Uji bersama dua akun

1. Akun A: People → ✳ Kirim catatan → tempel tautan `https://call.whatsapp.com/voice/...` → Kirim catatan. Akun B: saat aplikasi terhubung, pop-up muncul tanpa refresh.
2. Tutup dan buka ulang akun B: catatan yang sudah dibuka tidak muncul lagi. Akun B juga dapat mengirim catatan balik ke A.
3. Buka Home, Games, Inbox, Notifications, Report, chat, dan ruang game pada kedua akun. Pastikan menu bawah tetap terlihat, tombol chat berfungsi, data lama masih ada, dan ikon serta sapaan sesuai WIB. Kirim nudge untuk memeriksa Inbox dan buat undangan game untuk memeriksa Notifications. Waktu relatif pada kedua halaman berubah tanpa refresh.
4. Buka chat penuh pada kedua akun. Ketik di akun A; akun B melihat gelembung tiga titik bergerak. Ulangi lewat chat mengambang di ruang game. Berhenti mengetik sekitar tiga detik, kirim pesan, pindah tab, dan tutup chat; indikator harus hilang. Uji dua tab pada akun A untuk memastikan menutup satu tab tidak menghilangkan indikator dari tab A yang masih mengetik.
5. Buat sesi Ular Tangga baru. Kedua akun melihat avatar profil yang sama untuk masing-masing bidak. Lempar dadu, klik Jalan, lalu cek bahwa kedua layar menampilkan soal yang sama. Mendarat lagi di petak soal seharusnya memunculkan soal berbeda. Buka juga satu sesi lama yang belum selesai untuk memeriksa kompatibilitasnya.
6. Kirim pesan teks dan foto, lalu beri reaksi dari masing-masing akun. Pastikan memilih emoji yang sama menghapus reaksi sendiri, memilih emoji lain menggantinya, dan reaksi lawan tidak berubah. Ulangi di chat ruang game, lalu uji clear chat dari salah satu akun.
7. Ketuk foto dari chat penuh dan chat ruang game. Tutup melalui ✕ dan area luar foto; di desktop coba Escape. Hapus chat saat pratinjau terbuka dari akun lain dan pastikan pratinjau ikut tertutup.

Firebase Spark tetap dipakai tanpa Cloud Functions. Tidak ada migrasi atau penghapusan database. Paket ini tidak memuat kredensial atau tautan panggilan pribadi. Tautan harus diisikan saat mengirim catatan.
