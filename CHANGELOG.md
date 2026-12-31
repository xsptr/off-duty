# 2026-12-31-2 — Stiker mengikuti kode mockup interaktif

- Tiga stiker contoh pada masing-masing paket memakai fungsi SVG dari mockup yang diberikan pengguna, termasuk Marmut **Salting!**, **Ngumpet**, dan **Hai~**. Sembilan stiker lain dirender dengan fungsi yang sama dan adegan tambahan agar 18 ID tetap didukung.
- Ukuran pratinjau stiker pada picker mengikuti lebar sel seperti mockup. Versi aplikasi, CSS, dan penanda rilis dinaikkan ke `2026-12-31-2`. Firebase Rules tidak berubah.

# 2026-12-31 — Banner pembaruan dan stiker ekspresif

- Banner versi baru di bagian atas aplikasi, terpisah dari notifikasi Firebase. Pemeriksaan memakai `version.json` tanpa cache saat dibuka, saat tab aktif kembali, dan tiap lima menit. Tombol **Nanti** menunda; tombol **Perbarui** meminta konfirmasi bila ada foto yang belum dikirim, menyimpan draf teks, lalu memuat URL HTML dengan versi baru. Toast tampil di bawah banner.
- Mendesain ulang 18 stiker inline SVG dengan adegan dan pose berbeda untuk Kucing, Panda, dan Marmut. Label **Oyasumi** dan **Ohayoo** diterapkan. Marmut berbadan bulat, bertelinga kecil, tanpa garis putih menyerupai gigi. ID stiker tetap, sehingga pesan lama dan aturan Firebase yang membatasi ID tetap kompatibel.
- Mengubah `index.html`, `assets/app.js`, `assets/style.css`, `assets/stickers.js`; menambah `assets/release-update.js`, `version.json`, dan tes banner. Firebase Rules serta skema data tidak berubah.

# Menu aktif, pesan baru, dan jam chat malam — 2026-12-21
- Menu bawah menampilkan garis kecil dan teks tebal pada halaman aktif; chat dan halaman People terkait tetap menunjuk People, sedangkan undangan dan room permainan menunjuk Games. Bar tetap menyatu.
- Lencana kecil pada People menunjukkan pesan chat belum dibaca, dan pada Inbox menunjukkan nudge atau catatan belum dibaca. Jumlah diperbarui secara real-time; pesan dianggap terbaca saat chat dibuka, sedangkan nudge/catatan saat Inbox dilihat. Notifikasi lain tetap berada di halaman Notifications.
- Warna jam pada bubble pesan sendiri dibuat gelap saat tema malam agar terbaca di atas bubble oranye. Versi aset dinaikkan untuk pembaruan cache ponsel. Firebase Rules dan struktur data tidak berubah.

# Pratinjau foto chat — 2026-12-17
- Foto yang dikirim di chat penuh maupun chat ruang game kini dapat diketuk untuk melihat pratinjau layar penuh.
- Pratinjau ditutup lewat tombol ✕, area luar foto, atau Escape. Tampilan ditutup saat pesan asal hilang dan tidak mengubah isi Firebase maupun aturan delapan jam.
- Perubahan hanya pada tampilan dan logika klien; Firebase Rules tidak berubah dari paket reaksi chat sebelumnya.

# Reaksi cepat di chat — 2026-12-17
- Tombol ☺ pada setiap bubble membuka pilihan ❤️ 😂 🤭 👀. Satu akun memiliki paling banyak satu reaksi per pesan; memilih reaksi yang sama menghapusnya.
- Reaksi tersinkron di chat penuh dan panel chat ruang game. Tidak membuat notifikasi baru. Reaksi disimpan sebagai anak pesan sehingga clear chat dan pembersihan pesan setelah delapan jam ikut menghapusnya.
- Firebase Rules membatasi reaksi pada akun pemiliknya, pesan yang masih aktif, dan empat emoji yang tersedia. Pesan lama, foto, dan balasan tetap kompatibel.

# Ular Tangga Mini: bank soal bergilir — 2026-12-16
- Sesi baru memakai 10 petak pertanyaan dengan bank 20 soal (tujuh soal lama ditambah 13 baru). ID soal disimpan pada status papan agar kedua pemain melihat soal yang sama. Seluruh 20 soal dipakai sekali sebelum urutannya berulang.
- Bidak dan kartu pemain memakai avatar profil masing-masing akun, konsisten di kedua layar.
- Sesi lama tanpa versi papan baru mempertahankan tujuh petak dan pertanyaan sebelumnya. Perubahan Rules papan diperlukan sebelum source baru diterbitkan.

# Bottom bar menyatu — 2026-12-16
- Latar kotak pada tombol menu, termasuk menu aktif, dihilangkan. Lima ikon dan label kini berada di satu bar dengan penanda aktif berupa warna.
- Versi CSS dinaikkan agar perubahan langsung dimuat di ponsel setelah deploy.

# Tampilan chat minimalis — 2026-12-16
- Chat penuh dan panel chat ruang game kini menggunakan satu desain: header beravatar dan status, latar percakapan, bubble pesan, indikator tiga titik, serta kolom penulisan dalam satu panel.
- Menu bawah menyatu dengan latar halaman tanpa bayangan mengambang. Ukuran tombol dan ruang aman di bagian bawah tetap sesuai layar ponsel.
- Tombol hapus chat, balasan, foto, masa berlaku 8 jam, dan mekanisme typing tetap tersedia. Versi aset dinaikkan agar perubahan CSS dan JS langsung dimuat di perangkat mobile.

# 2026-12-16 — Indikator sedang mengetik

- Chat penuh dan panel chat ruang game menampilkan gelembung tiga titik bergerak saat lawan bicara mengetik, tanpa teks yang terlihat.
- Penanda waktu sementara ditulis paling sering tiap dua detik, hilang setelah tiga detik tanpa ketikan, dan dihapus saat kirim/tutup/tab tersembunyi. Data lintas perangkat memakai sesi terpisah.
- Firebase Rules menambah node `typing` privat per pasangan pemain; data akun, pesan, dan statistik lama tidak dimigrasi.

# 2026-12-15 — Tata letak After Hours

- Menetapkan navigasi lima menu di dasar layar dengan safe area ponsel.
- Beranda menampilkan chat langsung ke teman, sesi pending/aktif, dan game pilihan yang membuka pengaturan undangan.
- Inbox menampilkan nudge dan catatan pribadi, terbaru di atas dengan waktu relatif. Notifikasi chat, game, giliran, dan hasil tetap di halaman Notifications. Daftar game dan ringkasan statistik memakai gaya mockup.
- Database Rules, akun, dan data game tidak berubah dari paket gabungan tema serta undangan sebelumnya.

# 2026-12-15 — Tema waktu dan catatan pribadi

- Menggabungkan undangan pop-up sekali lihat untuk penerima dengan tema otomatis pagi, siang, dan malam WIB.
- Ikon header serta siluet kartu sapaan mengikuti waktu; pop-up catatan memakai warna oranye dan siluet bulan serta bintang.
- Berkas `database.rules.json` mencakup akses catatan antaranggota. Data dan akun lama tetap digunakan.

# Catatan pribadi satu kali — 2026-12-15

- Menambahkan tombol **Kirim catatan** pada profil lawan bicara di People. Pengirim memasukkan tautan panggilan suara WhatsApp saat mengirim.
- Hanya akun penerima yang membaca undangan tersebut. Ia melihat catatan interaktif satu kali ketika membuka aplikasi atau saat pesan tiba; pengirim tidak melihat pop-up.
- Status dibuka dikunci dengan transaksi agar dua perangkat penerima tidak menampilkan pop-up yang sama, lalu undangan dihapus dari database.
- Alur catatan memakai redaksi santai dari mockup, dengan tombol akhir **Lanjut cerita sebentar** yang membuka tautan panggilan suara WhatsApp.
- Rules membatasi siapa yang dapat mengirim, membaca, menandai dibuka, dan menghapus undangan. Akun, game, chat, statistik, serta data lama tetap dipertahankan.
- Entry JS/CSS menggunakan `v=20261215-1` untuk menyegarkan cache ponsel.

# Foto dan tombol kirim chat — 2026-12-11

- Chat penuh dan chat mengambang menerima satu foto per pesan, dengan teks keterangan opsional dan pratinjau sebelum dikirim.
- Browser mengecilkan foto menjadi JPEG maksimal 140 KB (data JPEG maksimal 200.000 karakter) sebelum disimpan bersama pesan di Realtime Database.
- Clear chat dan pembersihan pesan lebih dari 8 jam menghapus gambar bersama pesan. Jika semua pemain offline, pembersihan database menunggu pemain terhubung kembali; pesan lama tetap tersembunyi dari tampilan.
- Enter membuat baris baru di pesan; hanya tombol Kirim/Send yang mengirim. Perubahan ini berlaku di kedua tampilan chat.
- Rules memvalidasi data JPEG dan ukuran; tidak perlu Cloud Storage, Cloud Functions, Blaze, migrasi akun, atau penghapusan data lama.
- Versi aset utama dinaikkan ke `v=20261211-2` untuk cache ponsel.

# Indikator kehadiran — 2026-12-11

- Lingkaran putih menandakan offline, titik hitam menandakan koneksi di latar, dan titik hijau menandakan tab aplikasi terlihat.
- Status dihitung dari semua tab dan perangkat pada akun yang sama; akun aktif jika ada setidaknya satu tab aplikasi yang terlihat.
- Simbol yang sama ditampilkan di samping nama lawan bicara pada chat penuh dan chat mengambang di room.
- Rules menerima nilai latar tanpa mengubah data kehadiran lama; pembaruan aplikasi dan Firebase Rules perlu diterbitkan bersama.
- Versi aset utama dinaikkan ke `v=20261211-1` untuk menyegarkan cache pada ponsel.

# Expanded game prompts and anti-repeat — 2026-12-10

- Expanded the six casual two-player games to 62 Sambung Cerita openings, 72 Satu Frekuensi topics, 72 Radar Kebiasaan prompts, 70 Rencana Dadakan situations, 68 Rayu atau Mengelak conversations, and 72 Isi Titik-Titik sentences. Existing prompt indices remain intact for legacy sessions.
- A pair now consumes every unused prompt in a selected game/category before the cycle resets. If only a few prompts remain, that session uses the remainder and is shorter than requested. The next session starts a fresh cycle.
- Sambung Cerita now reserves only one opening per session while preserving the configured number of writing turns. Previously it consumed ten openings while showing only one.
- Kotoba Kissa keeps its 1,126-entry bank. Its smaller source categories also use the improved end-of-cycle rule.
- No Firebase Rules or database reset is required. This complete ZIP preserves your `assets/config.js` by excluding it; copy the ZIP contents over the existing repository files and push. The entry and local module URLs now use `v=20261210-9`.

# Synchronized module fix — 2026-12-10

- Bumped entry and local module URLs to `v=20261210-8` so the Kotoba Kissa app and word bank load from the same release on mobile.
- Packaged the complete matching source set to resolve the missing `kotobaCategories` export caused by mixed deployed versions.

# In-room chat and notification order — 2026-12-10

- Added a floating live-chat panel in two-player game rooms using the existing private conversation.
- Preserved composer text during live game updates and added unread badge, reply action and full-chat link.
- Sorted notifications by newest server timestamp and displayed their time.

# Kotoba Kissa update — 2026-12-10

- Added the two-player, two-direction Kotoba Kissa quiz with 1,126 kana vocabulary items from four PDFs and real-time answer reveal.
- Added a shared word bank with owner-controlled removal and session snapshots for added words.
- Added kotoba to per-pair anti-repeat selection, competitive results, statistics and the random game wheel.
- Extended Firebase Realtime Database rules for the new game, answer type and editable vocabulary bank.

# Changelog

## V1.2 Competitive Edition — 29 November 2026

- Extended V1.1 with nine distinct result flows, rematch, game instructions, point/rival stats and WIB leaderboards.
- Added 1,050 question and mission entries, categories, non-flirty mixed selection, custom questions and pair rotation history.
- Added in-app realtime notifications, preferences, unread markers and reconnect cleanup.
- Preserved the corrected registration root reference, existing authentication format and legacy session data.
- Release review fixes: retained permanent receipt IDs for duplicate prevention; populated all-time head-to-head recent results; kept unqueued finished sessions visible; added fallback expiration of V1.1 inactive sessions; enabled tappable notifications and compact result styling; added achievement notification records; added logic and bank tests.
- Rules JSON structure and expressions were inspected locally; Firebase Rules compiler, end-to-end concurrency, live project and physical Safari tests were unavailable. Follow migration gates before publishing Rules or application to production.
- Question Lab now awards the Author achievement for saved personal/community questions and keeps its notification in the in-app center.

## Pembaruan game berdua — 10 Desember 2026

- Menambah Sambung Cerita, Satu Frekuensi, Radar Kebiasaan, Rencana Dadakan, Rayu atau Mengelak, dan Isi Titik-Titik. Semuanya memerlukan tepat dua pemain, tanpa pemenang atau poin kompetitif.
- Mengeluarkan PJTU Bingo, Connect Four, Tic Tac Toe, dan Side Quest dari menu pembuatan sesi. Sesi, hasil, dan statistik yang sudah ada tetap dibaca.
- Menambah bank prompt terpisah, pemilihan tanpa pengulangan untuk pasangan, izin jawaban teks yang dibatasi panjangnya, dan ringkasan hasil.
- Mempertahankan bank 1.050 entri beserta indeks lama, Auth, Rules untuk sesi lama, obrolan, notifikasi, dan statistik permanen.
- Memperluas pengujian inti menjadi 15 tipe game termasuk tipe warisan. Pengujian Rules Firebase langsung dan Safari fisik tetap perlu dilakukan sebelum rilis produksi.

## Ular Tangga Mini — 10 Desember 2026

- Menambah game papan dua pemain 30 petak. Lemparan dadu terlihat di kedua layar sebelum tombol Jalan memindahkan pion.
- Menampilkan arah dan tujuan setiap ular/tangga; petak obrolan muncul pada kedua pemain, hanya pemilik giliran yang menjawab atau melewati.
- Menambah validasi pergantian giliran dan perpindahan petak dalam Realtime Database Rules; hasil kemenangan masuk statistik permanen dan head-to-head.
- Menjaga game lama, bank 1.050 entri, akun serta data Firebase lama. Pengacakan dadu tetap dilakukan di browser dan tidak dapat dijamin anti-manipulasi tanpa server tepercaya.

## Putar Game Acak dan Balas Pesan — 10 Desember 2026

- Menambah roda di halaman Games yang memilih dari semua 12 game aktif, termasuk Rayu atau Mengelak. Empat game yang sudah ditarik tidak masuk putaran. Hasil putaran baru diarahkan ke pengaturan undangan, tanpa membuat sesi sebelum pengguna mengonfirmasi.
- Menambah tombol Balas pada pesan chat, pratinjau pesan yang dibalas, tautan lompat ke pesan asal, dan pemberitahuan jika pesan asal sudah tidak tersedia.
- Balasan hanya menyimpan ID pesan asal (`replyTo`) dalam pesan baru, tanpa menyalin isi pesan. Clear chat dan pembersihan 8 jam tetap menghapus seluruh data pesan dan rujukannya.
- Menambah Firebase Rules untuk memvalidasi referensi pesan di percakapan yang sama dan belum kedaluwarsa. Akun, database lama, game, hasil dan statistik yang sudah ada tetap dipertahankan.

## 2026-12-22 — Fitur roadmap terpilih

- Menambah bank reaksi chat (empat pilihan cepat dan 32 pilihan pada tombol +), dengan validasi emoji pada Realtime Database Rules.
- Menambah draf teks lokal per akun dan lawan bicara; draf pulih saat kembali ke chat, lalu dihapus sesudah pengiriman berhasil, logout, atau clear chat yang terdeteksi.
- Menambah satu sematan sementara per percakapan, tersinkron ke dua pemain melalui node `chatPins`, hanya berisi ID pesan dan hilang saat pesan asal dihapus atau kedaluwarsa.
- Menambah 18 stiker bawaan dalam paket Kucing, Panda, dan Marmut Merah Jambu. Pesan menyimpan ID stiker, dapat dibalas atau direaksi, dan tampil juga di chat ruang game.
- Ronde terakhir menampilkan pertanyaan, jawaban kedua pemain, serta kunci jawaban bila ada sebelum tombol Final Results; sesi yang sudah selesai tetap menampilkan ringkasan soal terakhir.
- Kartu langkah terakhir Ular Tangga menampilkan pertanyaan dan jawaban atau pilihan lewati pada kedua layar.
- Mengganti tujuh label game menjadi Oopsinerary, Coincidence Club, Winkognito, Chapter Maybe, Pekaboo, Chatters & Ladders, dan You Know the Rest… tanpa mengubah ID, bank pertanyaan, statistik, atau sesi lama.
- Memperbarui cache version pada `index.html` dan import modul yang berubah. Memperbaiki harness lokal `test-chat-reply.mjs` agar meneruskan snapshot `data` ke ekspresi Rules.

## 2026-12-22 — Kontrol chat lebih ringkas

- Ikon stiker pada kolom chat disederhanakan menjadi satu wajah persegi bergaris tanpa lipatan atau latar tombol, sesuai mockup terbaru.
- Tombol sematkan memakai ikon pin SVG kecil di sebelah reaksi dan Balas. Ikon berwarna aksen saat pesan tersemat; penanda pin ganda di bubble dihapus.
- Bar sematan memakai ikon garis kecil. Aturan gaya tombol umum dikecualikan untuk kontrol chat agar tidak berubah menjadi tombol bulat berwarna pada tema siang ataupun malam.
- Menyesuaikan ukuran tombol foto, stiker, kolom teks, dan tombol Kirim pada layar sempit serta chat di ruang game. Versi cache HTML diperbarui.
- Perubahan ini hanya pada `assets/app.js`, `assets/style.css`, `index.html`, dan dokumentasi. `database.rules.json` tidak berubah dari rilis roadmap sebelumnya.
# Presence dengan masa berlaku (28 Desember 2026)

- Setiap koneksi kini menyimpan `state` dan `updatedAt` menggunakan waktu server. Pembaruan dikirim setiap 60 detik, serta segera saat tab masuk atau keluar dari latar belakang.
- Indikator hijau/hitam hanya memakai catatan yang diperbarui dalam 3 menit terakhir. Catatan `true`/`background` lama yang tidak memiliki waktu tidak lagi menyebabkan indikator hijau selamanya pada klien baru.
- Saat logout, aplikasi mencoba menghapus koneksi miliknya sebelum keluar. `onDisconnect` tetap menjadi cadangan ketika koneksi terputus.
- Realtime Database Rules tetap menerima format presence lama selama penerapan bertahap. Cabang rules selain presence tidak diubah; data akun, chat, dan game tetap digunakan.
- Versi cache `index.html` dinaikkan agar ponsel mengambil aplikasi yang baru.

# Kontras indikator pada tema malam (28 Desember 2026)

- Kartu "The usual suspects" menggunakan latar slate saat tema malam. Lingkaran putih (offline), titik gelap (latar belakang), dan titik hijau (aktif) sekarang terlihat di kartu tersebut.
- Hanya `assets/style.css` dan versi cache CSS pada `index.html` yang berubah dari paket Presence Heartbeat. Data dan Firebase Rules tidak berubah.

# Kartu Home senada dan status custom (28 Desember 2026)

- Kartu pemain pada "The usual suspects" kini memakai `--surface`, sama dengan "Masih ada giliran" dan kartu game di "Pilih suasananya" pada tema pagi, siang, dan malam.
- Banner sapaan Home mempertahankan gradasi dan ilustrasi waktu asli. Kartu pemain, giliran, dan game memakai warna permukaan yang sama; aksen oranye tambahan dipusatkan pada tombol dan navigasi bawah. Indikator offline, di latar, dan aktif tetap dibedakan pada kartu malam.
- Di Profile, pemain dapat memilih status bawaan atau menulis status sendiri hingga 40 karakter. Status disimpan ke field `profiles/{uid}/status` yang sudah digunakan, sehingga akun dan data lama tetap kompatibel.
- Tidak ada perubahan Firebase Rules. Cache `app.js` memakai `20261228-3` dan CSS memakai `20261228-4`.
