# Update Off Duty: tema waktu dan catatan pop-up

Paket ini adalah source lengkap terbaru, digabung dari `On-Duty-Off-Topic-Catatan-Pribadi.zip` dan tema waktu. **Jangan hapus database lama.** Akun dan data lama tetap dipakai.

## Fitur

- Semua anggota aktif dapat mengirim catatan kepada anggota lain lewat **People → ✳ Kirim catatan**. Pengirim memasukkan tautan panggilan suara WhatsApp yang dibuat di WhatsApp.
- Catatan tampil otomatis sebagai pop-up sekali pada akun penerima ketika aplikasi terhubung. Pengirim tidak melihat pop-up kirimannya sendiri. Penerima bisa memilih jawaban dan tombol akhir membuka tautan panggilan suara.
- Tampilan catatan memakai oranye hangat, siluet bulan dan bintang, tetap sama pada semua waktu.
- Tema aplikasi mengikuti sapaan WIB: Ohayou 05.00–10.59, Konnichiwa 11.00–17.59, Konbanwa 18.00–04.59. Ikon dan kartu sapaan ikut berubah. Waktu memakai offset server Firebase yang sudah ada.

## Pemasangan

1. Cadangkan repository saat ini, lalu ekspor JSON database dan salin Rules aktif dari Firebase Console.
2. Ekstrak ZIP ini **di atas** folder `off-duty` repository. Ganti file dengan nama sama. Jangan menghapus file lain. Pertahankan `assets/config.js` yang sudah berisi konfigurasi Firebase Anda; file itu tidak ada dalam ZIP.
3. Di Firebase Console → Realtime Database → Rules, terbitkan isi `database.rules.json` dari paket ini. Mengunggah file Rules ke GitHub saja tidak mengubah aturan database yang aktif. Jika Rules produksi sudah memiliki penyesuaian lain setelah source paket ini dibuat, gabungkan penyesuaian itu dahulu sebelum publish.
4. Commit dan push seluruh isi folder repository seperti biasa. Tunggu GitHub Pages selesai memperbarui, lalu buka ulang aplikasi di kedua ponsel.

## Uji bersama dua akun

1. Akun A: People → ✳ Kirim catatan → tempel tautan `https://call.whatsapp.com/voice/...` → Kirim catatan. Akun B: saat aplikasi terhubung, pop-up muncul tanpa refresh.
2. Tutup dan buka ulang akun B: catatan yang sudah dibuka tidak muncul lagi. Akun B juga dapat mengirim catatan balik ke A.
3. Buka game, chat, notifikasi, dan statistik pada kedua akun. Pastikan data lama masih ada. Ikon dan sapaan harus sesuai WIB.

Firebase Spark tetap dipakai tanpa Cloud Functions. Tidak ada migrasi atau penghapusan database. Paket ini tidak memuat kredensial atau tautan panggilan pribadi. Tautan harus diisikan saat mengirim catatan.
