# Catatan update berikutnya — On Duty, Off Topic

Status dokumen: fitur yang dipilih dan tujuh label game di bawah telah diterapkan pada source rilis 2026-12-22. Tiga ide yang belum dipilih tetap menjadi rencana. Aplikasi tetap untuk dua pemain, Firebase Spark, GitHub Pages, dan tanpa Cloud Functions.

Pembaruan 2026-12-22: perluasan emoji, draf chat lokal, sematan pesan sementara, tampilan jawaban terakhir, kartu pertanyaan Ular Tangga, paket stiker dengan Balas, dan tujuh label game telah masuk ke source. Publikasikan Firebase Rules yang menyertainya sebelum mengganti file GitHub Pages; uji dua akun pada project Firebase aktif sebelum rilis produksi.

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
