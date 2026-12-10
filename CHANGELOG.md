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
