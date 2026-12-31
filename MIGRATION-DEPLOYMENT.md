# Migrasi dan publikasi — edisi game berdua

## Koreksi stiker memakai kode mockup interaktif — versi 2026-12-31-2

Jika versi `2026-12-31-1` sudah terbit, unggah `index.html`, `assets/app.js`, `assets/style.css`, `assets/stickers.js`, dan modul baru `assets/mockup-stickers.js`. Tunggu GitHub Pages selesai menerbitkan, kemudian unggah `version.json` **terakhir**. Aplikasi yang sudah memuat pemeriksa versi `-1` akan menampilkan banner **Perbarui** setelah penanda berubah ke `-2`. Jangan mengganti `assets/config.js`; tidak ada perubahan Firebase Rules atau database.

Tiga contoh tiap paket memakai fungsi SVG dari mockup interaktif yang dikirim pengguna. Sembilan stiker lama lainnya tetap tersedia dengan ID yang sama dan adegan tambahan dalam gaya yang seragam. Riwayat stiker lama akan tampil menggunakan desain baru ketika klien memuat versi ini. Uji pada dua akun, terutama picker Marmut pada ponsel dan stiker di gelembung chat.

## Rilis banner pembaruan dan stiker ekspresif — 31 Desember 2026

Jika rilis **Home Senada dan Status Custom** 28 Desember sudah aktif, **Firebase Rules tidak berubah** pada rilis ini. Database dan akun lama tetap digunakan. Jangan hapus node chat, stiker, atau presence. `assets/config.js` tidak ada dalam ZIP; pertahankan file yang sudah aktif di repository.

1. Cadangkan isi repository. Salin seluruh isi folder `off-duty/` dari ZIP ke root repository `xsptr/off-duty`, tanpa menghapus `assets/config.js` aktif. Jika menyalin lewat Git, commit semua file baru kecuali `version.json`, lalu push dan tunggu GitHub Pages selesai terbit. Pastikan `index.html`, `assets/app.js`, `assets/style.css`, `assets/stickers.js`, dan `assets/release-update.js` sudah dapat dimuat.
2. Terbitkan `version.json` **terakhir** dengan isi versi yang sama seperti `BUILD_VERSION` di `assets/release-update.js` (`2026-12-31-1`). Pada rilis berikutnya, naikkan kedua nilai itu, versi URL `app.js` dan `style.css` di `index.html`, serta versi impor modul yang diubah. Unggah aplikasi lebih dulu, baru penanda versi setelah Pages selesai menerbitkan. Dengan begitu klien lama tidak ditawari reload sebelum aset rilis tersedia.
3. Karena versi lama belum memiliki pemeriksa versi, **kedua pemain perlu refresh manual sekali pada rilis ini**. Rilis berikutnya akan menampilkan banner di atas ketika aplikasi dibuka, tab kembali terlihat, atau sekitar tiap lima menit selama tab aktif. Tombol **Nanti** menutupnya untuk kunjungan saat itu; **Perbarui** memuat ulang melalui URL yang memintas cache HTML. Jika ada foto yang belum dikirim, pemain mendapat konfirmasi sebelum reload; draf teks chat disimpan lokal.
4. Uji pada dua akun: stiker 18 jenis tampil di chat pribadi dan chat ruang game, balas/reaksi/sematkan stiker, stiker lama dengan ID yang sama, serta clear chat. Periksa tema pagi/siang/malam dan lebar iPhone 11. Uji banner dengan menaikkan versi di `version.json` pada lingkungan uji, lalu kembalikan sebelum rilis produksi. Banner terpisah dari Firebase Notifications dan tidak mengubah badge.

Tes lokal: `node tools/test-core.mjs`, `node tools/test-chat-sticker-pin.mjs`, dan `node tools/test-release-update.mjs`. Tidak ada migrasi Firebase atau perubahan Rules untuk pembaruan ini. Bila rilis presence sebelumnya belum pernah dipasang, baca bagian migrasi presence di bawah dan terbitkan Rules yang menyertainya terlebih dahulu.

## Pertahankan database dan akun

Database lama **tidak perlu dihapus atau diimpor ulang**. Gunakan project Firebase, akun Authentication, URL Realtime Database, dan `assets/config.js` yang sedang dipakai. Empat game yang ditarik dari menu tetap ada di hasil dan statistik lama; data lama tidak dihapus oleh pembaruan ini. Enam game baru memakai sesi, jawaban, notifikasi, statistik, dan riwayat pertanyaan yang sama. Statistik permanen tidak direset.

## Persiapan

1. Ekspor seluruh Realtime Database sebagai JSON dari Firebase Console. Simpan juga salinan Rules yang aktif. Arsip cadangan ini bersifat privat.
2. Simpan salinan `assets/config.js` dari repository Anda saat ini. File itu sengaja tidak ada di ZIP terlampir. Jangan menggantinya dengan contoh atau menghapusnya saat menyalin ZIP.
3. Buka isi folder `off-duty/` dari ZIP dan salin ke root repository `xsptr/off-duty`. Pulihkan atau pertahankan `assets/config.js` aktif di folder `assets/`.
4. Jalankan `node tools/test-core.mjs` dan `node tools/test-snake-rules.mjs` bila Node.js tersedia. Yang kedua memeriksa ekspresi Rules secara lokal, bukan menggantikan compiler atau Emulator Firebase.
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

## Penambahan Ular Tangga Mini

Pembaruan ini menambah `assets/snake.js` serta mengubah `assets/app.js`, `assets/content.js`, `assets/new-games.js`, `assets/results.js`, `assets/style.css`, `database.rules.json`, dan `tools/test-core.mjs`. Publikasikan Rules yang baru sebelum mendorong kode situs. Aturan `board` membatasi giliran, rentang dadu, perpindahan ular/tangga, dan panjang jawaban. **Dadu dihasilkan klien**; pemilik browser dapat memanipulasi hasil acaknya. Ini adalah permainan kasual, bukan hasil undian tepercaya.

Sebelum produksi, uji dengan dua akun pada Emulator atau project uji: kedua layar melihat lemparan yang sama, klik Jalan memindahkan pion sekali, pemain lain ditolak saat bukan gilirannya, ular/tangga berakhir di tujuan yang benar, pertanyaan dapat dijawab/dilewati, dan petak 30 mengarsipkan hasil serta menambah statistik satu kali. Uji juga sesi lama dan layar iPhone 11 Safari. Pemeriksaan lokal belum menjalankan compiler Firebase Rules atau dua akun aktif.

## Putar Game Acak dan Balas Pesan

Rilis ini mengubah `assets/app.js`, `assets/style.css`, `database.rules.json`, `tools/test-core.mjs`, dan menambah `assets/game-wheel.js` serta `tools/test-chat-reply.mjs`. Tidak ada migrasi data. Pesan lama tanpa `replyTo` tetap terbaca. Putar game acak menggunakan daftar game yang masih aktif; roda tidak menulis data hingga sesi dibuat lewat alur undangan biasa. Rayu atau Mengelak ikut putaran, tetapi undangan tetap meminta persetujuan pemain kedua.

Sebelum push aplikasi, publikasikan Rules baru dari `database.rules.json`. Rules ini mengizinkan field `replyTo` hanya jika ID pesan asal ada dalam percakapan yang sama dan belum berumur 8 jam. Jalankan `node tools/test-core.mjs`, `node tools/test-snake-rules.mjs`, dan `node tools/test-chat-reply.mjs` untuk pemeriksaan lokal. Uji pada Firebase Emulator atau project Spark uji dengan dua akun: chat lama dan baru, balasan, klik kutipan, pesan asal yang sudah kedaluwarsa, clear chat dari salah satu akun, game acak termasuk Rayu atau Mengelak, undangan diterima/ditolak, serta permainan lama. Pemeriksaan lokal tidak menggantikan kompilasi Rules di Firebase dan pengujian dua perangkat nyata.

## Rilis roadmap terpilih — 22 Desember 2026

1. Simpan salinan repository dan Firebase Rules yang sedang aktif. **Jangan hapus Authentication atau Realtime Database lama.** ID game, sesi, akun, statistik, serta bentuk pesan teks/foto lama tetap digunakan.
2. Publikasikan `database.rules.json` ke **Realtime Database Rules** pada project Firebase yang sama terlebih dahulu. Perubahan menambah `chatPins`, mengizinkan `stickerId` dari daftar 18 ID, dan memperluas daftar reaksi yang valid. Rules baru tetap menerima pesan dan reaksi lama. Firebase Spark cukup; tidak perlu Cloud Functions atau Firebase Storage.
3. Ganti file aplikasi dari ZIP ini di repository GitHub Pages. ZIP tidak berisi `assets/config.js` milik Anda; pertahankan file konfigurasi aktif itu di repository. Jangan mengganti atau menghapusnya. Import `assets/app.js` dan CSS sudah memakai versi cache baru.
4. Setelah GitHub Pages selesai membangun, **kedua pemain** perlu membuka ulang atau refresh halaman satu kali untuk memuat kode baru. Setelah itu, stiker, balasan, sematan, dan reaksi tersinkron real-time tanpa refresh setiap pesan. Halaman versi lama mungkin hanya menampilkan teks fallback `🎨 Stiker` sampai di-refresh.
5. Jalankan `node tools/test-core.mjs`, `node tools/test-chat-reactions.mjs`, `node tools/test-chat-sticker-pin.mjs`, dan seluruh `tools/test-*.mjs`. Validasi juga dengan dua akun pada Firebase Emulator atau project uji: Rules, chat lama, stiker dari kedua sisi, balas stiker, pin/unpin, reaksi tambahan, clear chat, batas delapan jam, draf, jawaban soal terakhir, sesi lama, dan tampilan iPhone 11 Safari. Tes lokal dalam ZIP memeriksa logika dan struktur Rules; belum menggantikan pengujian Firebase aktif dan perangkat nyata.

Tidak ada migrasi database atau penghapusan data. Sematan hanya menyimpan ID pesan dan draf tersimpan lokal di browser, bukan di Firebase. Jika deploy tertunda di salah satu perangkat, refresh perangkat tersebut setelah build GitHub Pages selesai.

## Penyempurnaan kontrol chat — 22 Desember 2026

Jika rilis roadmap sebelumnya sudah terpasang, pembaruan ini cukup mengganti `assets/app.js`, `assets/style.css`, dan `index.html`. Firebase Rules tidak berubah. Setelah GitHub Pages selesai membangun, refresh kedua perangkat satu kali untuk memastikan CSS dan JavaScript versi baru dimuat. ZIP lengkap juga berisi seluruh source dan dokumentasi, tetapi tetap tidak berisi `assets/config.js`; pertahankan konfigurasi aktif Anda di repository.
# Pembaruan presence (28 Desember 2026)

1. Cadangkan Rules yang saat ini aktif di Firebase Console. Bandingkan dengan `database.rules.json` dalam paket ini jika Anda pernah mengubah Rules langsung di Console setelah rilis sebelumnya.
2. Terbitkan seluruh isi `database.rules.json` pada **Realtime Database → Rules** terlebih dahulu. Bagian presence menerima nilai lama `true`/`"background"` dan format baru `{state, updatedAt}`; cabang lain sama dengan rilis sumber. Mengunggah JSON ini ke GitHub saja tidak mengubah Rules aktif.
3. Unggah seluruh isi ZIP ke repository `xsptr/off-duty`, **pertahankan `assets/config.js` milik Anda**. Paket tidak memuat file itu. Tunggu GitHub Pages selesai menerbitkan, lalu refresh Off Duty pada kedua perangkat. `index.html` memanggil `app.js?v=20261228-1` dan aplikasi memanggil `presence.mjs?v=20261228-1`.
4. Periksa indikator pada dua perangkat: tab terlihat → hijau; pindah tab → hitam bila pembaruan berhasil; tutup tab atau putus jaringan → putih setelah koneksi diputus oleh Firebase atau paling lambat sekitar 3 menit sejak pembaruan terakhir. Browser ponsel dapat menunda pengiriman saat ditangguhkan, sehingga transisi hitam tidak dijamin.

Saat hanya satu perangkat yang sudah refresh, chat dan game tetap memakai jalur/rules yang sama, tetapi kedua versi dapat menampilkan indikator yang berbeda. Klien baru mengabaikan catatan presence lama tanpa waktu; klien lama tidak memahami objek baru. Jangan hapus seluruh node `presence` ketika ada pemain lain terhubung. Catatan lama dapat dibiarkan: aplikasi baru mengabaikannya, dan bila koneksi lama benar-benar masih hidup, `onDisconnect` lama akan menghapusnya ketika terputus. Tidak perlu menghapus akun atau database.

Pemeriksaan lokal: `node tools/test-presence.mjs`, `node tools/test-core.mjs`, `node tools/test-chat-sticker-pin.mjs`, dan `node tools/test-typing-rules.mjs`. Pemeriksaan ini tidak menggantikan uji langsung Firebase Rules serta dua perangkat nyata.

# Koreksi kartu malam (28 Desember 2026)

Jika paket Presence Heartbeat sebelumnya sudah terbit, cukup ganti `assets/style.css` dan `index.html` dari paket ini. Tidak perlu menerbitkan Firebase Rules lagi. Versi stylesheet `20261228-2` pada `index.html` membuat ponsel mengambil CSS baru setelah GitHub Pages selesai terbit. Jika belum memasang paket Presence Heartbeat, ikuti langkah pembaruan presence di bawah menggunakan ZIP lengkap ini.

# Kartu Home dan status custom (28 Desember 2026)

Jika rilis Presence Kontras Malam sudah terpasang, ganti `index.html`, `assets/app.js`, dan `assets/style.css` dari ZIP ini di repository. Pertahankan `assets/config.js`. Banner sapaan mempertahankan gradasi asli. Tunggu GitHub Pages terbit dan refresh kedua perangkat; URL aplikasi memakai `app.js?v=20261228-3` dan stylesheet memakai `style.css?v=20261228-4`. Firebase Rules tidak perlu diterbitkan lagi: `profiles/{uid}/status` sebelumnya sudah menerima teks hingga 40 karakter. Jika rilis Presence Heartbeat belum dipasang, terbitkan `database.rules.json` dari ZIP lengkap ini di Realtime Database Rules **sebelum** file aplikasi.

Uji singkat: pada satu akun buka Profile, pilih **Tulis status sendiri…**, isi teks, simpan, lalu lihat status itu pada "The usual suspects" di akun lain tanpa refresh. Pilih kembali status bawaan dan simpan. Periksa kartu Home dan indikator pada tema pagi, siang, dan malam. Pemain yang belum refresh tetap dapat membaca teks status baru, tetapi tampilan pilihan status custom hanya tersedia setelah refresh.

