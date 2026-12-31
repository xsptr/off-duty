# Catatan update berikutnya — On Duty, Off Topic

Status dokumen: fitur yang dipilih dan tujuh label game di bawah telah diterapkan pada source rilis 2026-12-22 dan 2026-12-31. Tiga ide yang belum dipilih tetap menjadi rencana. Aplikasi tetap untuk dua pemain, Firebase Spark, GitHub Pages, dan tanpa Cloud Functions.

Pembaruan 2026-12-22: perluasan emoji, draf chat lokal, sematan pesan sementara, tampilan jawaban terakhir, kartu pertanyaan Ular Tangga, paket stiker dengan Balas, dan tujuh label game telah masuk ke source. Publikasikan Firebase Rules yang menyertainya sebelum mengganti file GitHub Pages; uji dua akun pada project Firebase aktif sebelum rilis produksi.

Pembaruan 2026-12-31: banner pembaruan aplikasi dan desain ulang 18 stiker ekspresif telah masuk ke source. Rilis ini tidak mengubah Firebase Rules. Penanda `version.json` harus diunggah terakhir; aplikasi yang sudah berjalan di versi sebelum mekanisme banner ini tetap perlu dimuat ulang sekali.

## Sudah diimplementasikan

### Reaksi cepat pada pesan chat

- Ketuk tombol ☺ di bubble untuk memilih ❤️ 😂 🤭 atau 👀. Ketuk emoji yang sama untuk menghapus reaksi, atau pilih emoji lain untuk menggantinya.
- Setiap akun dapat memberi atau mengganti satu reaksi pada satu pesan. Reaksi tampil pada chat penuh dan chat di ruang game.
- Reaksi melekat pada pesan asal. Clear chat oleh salah satu pemain dan pembersihan pesan setelah delapan jam turut menghapusnya.
- Tidak membuat notifikasi terpisah untuk setiap reaksi agar halaman Notifications tetap ringkas.
- Source dan Rules diperbarui. Uji lokal mencakup pilihan emoji dan struktur Rules; pengujian dengan dua akun Firebase aktif perlu dilakukan sebelum publish.

### Fitur roadmap terpilih — source 2026-12-22

- **Sematkan satu pesan sementara.** Satu ID pesan disimpan untuk percakapan, terlihat pada dua akun, dan sematan dilepas saat pesan asal hilang atau chat dihapus. Isi pesan tidak diduplikasi permanen.
- **Perluasan emoji reaksi.** Empat pilihan cepat tetap ada; tombol + membuka bank 32 emoji tambahan. Satu reaksi per pemain per pesan; Firebase Rules membatasi emoji yang diterima.
- **Draf chat lokal.** Teks tersimpan per akun dan lawan bicara di browser, pulih saat chat dibuka, terhapus setelah berhasil dikirim, logout, atau clear chat yang terdeteksi pada browser tersebut.
- **Jawaban terakhir sebelum hasil akhir.** Setelah semua jawaban masuk, ringkasan soal, jawaban, dan kunci bila ada ditampilkan sebelum tombol Final Results; pemain lain juga dapat melihat ringkasan saat sesi sudah selesai.
- **Ular Tangga Mini.** Langkah terakhir di papan menunjukkan pertanyaan dan jawaban atau keterangan lewati pada kedua layar, termasuk sesi lama.
- **Stiker chat.** Enam stiker tiap paket Kucing, Panda, dan Marmut Merah Jambu; tersedia di chat pribadi dan chat ruang game. Stiker dapat dibalas dengan teks maupun stiker lain, serta ikut dihapus bersama chat setelah delapan jam atau clear chat. Hanya ID stiker yang ditulis ke database.

## Pembaruan terpilih yang sudah diimplementasikan — source 2026-12-31

### Banner pembaruan aplikasi — diterapkan (31 Desember 2026)

- Tambahkan penanda versi rilis kecil di GitHub Pages. Aplikasi memeriksa versi saat dibuka, ketika tab kembali terlihat, dan berkala selama tab aktif; pemeriksaan melewati cache browser. Setiap rilis berikutnya memperbarui penanda dan versi URL aset agar file HTML, JavaScript, dan CSS tidak tercampur antarversi.
- Bila versi baru tersedia, tampilkan banner ringkas **di bagian atas**, bukan dekat kolom chat atau bottom bar. Tombol **Perbarui** memuat ulang aplikasi hanya setelah pemain mengetuknya; tombol **Nanti** menunda, lalu penawaran muncul kembali pada kunjungan berikutnya. Jangan memuat ulang otomatis saat mengetik atau bermain.
- Atur satu area notifikasi atas: banner pembaruan menetap, toast pesan/game sementara tampil tepat di bawahnya. Ketika banner ditutup, toast kembali ke posisi atas biasa. Pop-up undangan tetap berada di depan keduanya.
- Banner pembaruan terpisah dari Firebase Notifications: tidak masuk daftar notifikasi, tidak menambah badge atau suara, dan tidak ikut terhapus oleh **Clear all notifications**. Tidak perlu Firebase Rules baru, Cloud Functions, atau paket berbayar.
- Sebelum reload yang diminta pemain, tangani isian yang belum dikirim, khususnya lampiran foto yang hanya ada di memori. Draf teks chat yang tersimpan lokal perlu diuji pulih setelah reload; permainan yang sudah tersimpan di database harus dapat dilanjutkan.
- Saat mekanisme ini pertama kali diterbitkan, pemain yang masih menjalankan kode lama perlu memuat ulang sekali untuk memasang pemeriksa versi. Pada rilis selanjutnya banner muncul otomatis ketika aplikasi aktif atau tab dibuka kembali; versi lama tetap berjalan sampai tombol **Perbarui** ditekan.
- Uji pada dua akun dan iPhone 11: banner saat chat dibuka dan keyboard aktif, toast bersamaan, undangan pop-up, tab latar, jaringan putus, rilis campuran lama/baru, dan cache GitHub Pages.

### Desain ulang stiker ekspresif — diterapkan (31 Desember 2026)

- Pertahankan tiga paket Kucing, Panda, dan Marmut Merah Jambu, masing-masing enam stiker. Buat gerak tubuh, mata, mulut, properti, dan siluet jauh lebih ekspresif; hindari ekspresi atau pesan yang terasa berulang di dalam maupun antarpaket. Kucing cenderung usil, Panda hangat, dan Marmut sedikit malu sekaligus menggoda.
- Tampilkan kata-kata pendek di dalam ilustrasi stiker seperti desain saat ini. Ganti stiker bertuliskan **Ssst...** menjadi **Oyasumi** (kucing terjaga melambaikan selamat malam dengan bulan), dan **Pelan ya** menjadi **Ohayoo** (panda bangun serta meregangkan badan saat pagi). Bedakan **Oyasumi** dari stiker tidur **Zzz...**.
- Marmut harus tampak seperti marmut berbadan bulat dengan telinga kecil membulat, kaki pendek, dan tanpa ekor; hilangkan dua garis putih di bawah mulut yang tampak seperti gigi. Variasikan adegan agar tidak sekadar mengganti teks pada wajah dasar yang sama.
- Gunakan alur pemilih tiga tab dan pratinjau stiker di chat seperti mockup interaktif yang telah disetujui. Pertahankan kemampuan membalas, bereaksi, dan menyematkan pesan stiker. Saat implementasi, pertahankan ID stiker yang sudah tersimpan agar riwayat chat lama tetap terbaca, lalu uji tampilan di kedua akun dan ukuran ponsel.

## Ide lain untuk dipilih kemudian

1. **Kartu obrolan spontan di Home.** Satu tombol membuka satu topik acak bertema ringan, absurd, atau sedikit teasing. Kedua pemain melihat kartu yang sama dan dapat langsung lanjut chat tanpa membuat sesi game atau skor.
2. **Lanjut game dari chat.** Jika sedang ada sesi aktif, tampilkan pintasan menuju giliran di ruang game langsung dari header chat. Tidak membuat sesi baru.
3. **Ringkasan permainan terakhir berdua.** Daftar singkat hasil beberapa sesi terakhir dari data hasil yang sudah ada, tanpa menyimpan isi percakapan atau jawaban pribadi secara permanen.

## Nama permainan yang diterapkan

- **Rencana Dadakan → Oopsinerary — diterapkan sebagai label.** Gabungan *oops* dan *itinerary* untuk rencana spontan berdua. Sudah diterapkan di source; ID game `plan`, sesi lama, dan statistik tetap dipertahankan setelah penggantian label tampilan.
- **Satu Frekuensi → Coincidence Club — diterapkan sebagai label.** Kedua pemain mencoba memberi jawaban yang sama; nama ini sudah diterapkan di source. ID game `sync`, sesi lama, dan statistik tetap dipertahankan setelah penggantian label tampilan.
- **Rayu atau Mengelak → Winkognito — diterapkan sebagai label.** Nama bernuansa menggoda secara tersirat; nama ini sudah diterapkan di source. ID game `reply`, sesi lama, dan statistik tetap dipertahankan setelah penggantian label tampilan.
- **Sambung Cerita → Chapter Maybe — diterapkan sebagai label.** Cerita bergiliran dapat berubah arah di setiap bagian; nama ini sudah diterapkan di source. ID game `story`, sesi lama, dan statistik tetap dipertahankan setelah penggantian label tampilan.
- **Radar Kebiasaan → Pekaboo — diterapkan sebagai label.** Gabungan *peka* dan *peekaboo* untuk saling menebak kebiasaan kecil; nama ini sudah diterapkan di source. ID game `radar`, sesi lama, dan statistik tetap dipertahankan setelah penggantian label tampilan.
- **Ular Tangga Mini → Chatters & Ladders — diterapkan sebagai label.** Nama menyatukan perjalanan papan ular tangga dengan obrolan pada petak pertanyaan. Sudah diterapkan di source; ID game `snake`, sesi lama, dan statistik tetap dipertahankan setelah penggantian label tampilan.
- **Isi Titik-Titik → You Know the Rest… — diterapkan sebagai label.** Nama mengajak teman melanjutkan kalimat yang sengaja digantung. Sudah diterapkan di source; ID game `fill`, sesi lama, dan statistik tetap dipertahankan setelah penggantian label tampilan.

Ketujuh nama di atas sudah mengganti label tampilan. ID internal game dan data sesi/statistik lama tetap dipertahankan.

Prioritas validasi sebelum publish: Rules di Firebase Emulator atau project uji, dua akun dan layar iPhone 11, chat lama, stiker, reaksi, sematan, clear chat, serta alur soal terakhir dan hasil akhir. Ide yang belum dipilih dapat dibahas setelah rilis stabil.
