# Catatan update berikutnya — On Duty, Off Topic

Status dokumen: reaksi cepat sudah diimplementasikan pada rilis 2026-12-17. Ide lain di bawah masih berupa rencana. Aplikasi tetap untuk dua pemain, Firebase Spark, GitHub Pages, dan tanpa Cloud Functions.

## Sudah diimplementasikan

### Reaksi cepat pada pesan chat

- Ketuk tombol ☺ di bubble untuk memilih ❤️ 😂 🤭 atau 👀. Ketuk emoji yang sama untuk menghapus reaksi, atau pilih emoji lain untuk menggantinya.
- Setiap akun dapat memberi atau mengganti satu reaksi pada satu pesan. Reaksi tampil pada chat penuh dan chat di ruang game.
- Reaksi melekat pada pesan asal. Clear chat oleh salah satu pemain dan pembersihan pesan setelah delapan jam turut menghapusnya.
- Tidak membuat notifikasi terpisah untuk setiap reaksi agar halaman Notifications tetap ringkas.
- Source dan Rules diperbarui. Uji lokal mencakup pilihan emoji dan struktur Rules; pengujian dengan dua akun Firebase aktif perlu dilakukan sebelum publish.

## Ide lain untuk dipilih kemudian

1. **Kartu obrolan spontan di Home.** Satu tombol membuka satu topik acak bertema ringan, absurd, atau sedikit teasing. Kedua pemain melihat kartu yang sama dan dapat langsung lanjut chat tanpa membuat sesi game atau skor.
2. **Sematkan satu pesan sementara.** Salah satu pesan penting tampil di atas percakapan. Sematan hilang otomatis ketika pesan asal dihapus, chat di-clear, atau melewati batas delapan jam.
3. **Lanjut game dari chat.** Jika sedang ada sesi aktif, tampilkan pintasan menuju giliran di ruang game langsung dari header chat. Tidak membuat sesi baru.
4. **Balasan cepat berbentuk kalimat.** Beberapa frasa santai yang bisa dipilih di samping kolom chat, lalu tetap dapat diedit sebelum dikirim. Menggunakan mekanisme pesan biasa, termasuk masa berlaku delapan jam.
5. **Ringkasan permainan terakhir berdua.** Daftar singkat hasil beberapa sesi terakhir dari data hasil yang sudah ada, tanpa menyimpan isi percakapan atau jawaban pribadi secara permanen.

Prioritas kandidat selanjutnya: pintasan lanjut game dari chat. Evaluasi fitur baru dengan dua akun dan layar ponsel sebelum publish.
