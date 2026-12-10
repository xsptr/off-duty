# Migrasi dan publikasi — edisi game berdua

## Pertahankan database dan akun

Database lama **tidak perlu dihapus atau diimpor ulang**. Gunakan project Firebase, akun Authentication, URL Realtime Database, dan `assets/config.js` yang sedang dipakai. Empat game yang ditarik dari menu tetap ada di hasil dan statistik lama; data lama tidak dihapus oleh pembaruan ini. Enam game baru memakai sesi, jawaban, notifikasi, statistik, dan riwayat pertanyaan yang sama. Statistik permanen tidak direset.

## Persiapan

1. Ekspor seluruh Realtime Database sebagai JSON dari Firebase Console. Simpan juga salinan Rules yang aktif. Arsip cadangan ini bersifat privat.
2. Simpan salinan `assets/config.js` dari repository Anda saat ini. File itu sengaja tidak ada di ZIP terlampir. Jangan menggantinya dengan contoh atau menghapusnya saat menyalin ZIP.
3. Buka isi folder `off-duty/` dari ZIP dan salin ke root repository `xsptr/off-duty`. Pulihkan atau pertahankan `assets/config.js` aktif di folder `assets/`.
4. Jalankan `node tools/test-core.mjs` bila Node.js tersedia. Ini memeriksa logika dan bank pertanyaan, bukan izin Firebase.
5. Sebelum produksi, uji `database.rules.json` pada Firebase Emulator atau project Spark uji dengan dua akun. Uji undangan, jawaban dua pemain, teks Sambung Cerita, hasil, statistik sekali saja, akses pemain ketiga ditolak, Rules untuk data lama, serta clear chat/notifikasi. Uji layout pada iPhone 11 Safari. Rules belum dikompilasi atau diuji terhadap Firebase aktif di lingkungan pembuatan ZIP.

## Urutan rilis

1. Publikasikan **Realtime Database Rules** dari `database.rules.json` ke project Firebase yang sama. Ini adalah Rules, **bukan JSON data**; jangan gunakan menu Import JSON database.
2. Periksa Rules berhasil terbit; login dengan dua akun lama, buka sesi lama, dan coba satu permainan baru.
3. Commit semua berkas aplikasi yang diubah, termasuk `assets/new-games.js`. Contoh pada terminal di root repository:

   ```bash
   git add -A
   git status
   git commit -m "Add six casual two-player games and retire four games"
   git push origin main
   ```

4. Pastikan Pages memakai branch `main`, folder `/ (root)`, dan buka <https://xsptr.github.io/off-duty/>. Muat ulang di kedua perangkat agar modul baru dan Rules selaras.
5. Jika ada `PERMISSION_DENIED`, kembalikan Rules cadangan dan commit aplikasi sebelumnya sebagai satu pasangan. Jangan menghapus database.

## Batasan operasional

Tetap menggunakan Firebase Spark tanpa Cloud Functions. Pembersihan sesi dan pesan lama dijalankan saat klien yang berwenang online, sehingga tidak ada jaminan penghapusan tepat pada detik kedaluwarsa. Game lama tetap dapat dibuka selama sesi belum kedaluwarsa, tetapi tidak dapat dibuat atau di-rematch. `assets/config.js` serta kode undangan privat tidak disertakan dalam ZIP.
