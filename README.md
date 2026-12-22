# Indonesia News Update 24 Hours

Portal berita nasional dengan halaman publik dan CMS admin.

## Teknologi
- HTML, CSS, JavaScript ES Modules
- Firebase Authentication untuk login admin
- Cloud Firestore untuk data berita dan URL gambar
- Hosting gambar eksternal (admin menempelkan URL gambar)
- GitHub Pages atau Firebase Hosting untuk menerbitkan website

## 1. Konfigurasi Firebase
1. Buat project di https://console.firebase.google.com/
2. Tambahkan aplikasi Web dan isi `assets/js/firebase-config.js` dengan konfigurasi Firebase Web.
3. Aktifkan Authentication > Sign-in method > Email/Password.
4. Buat database Cloud Firestore.
5. Firebase Storage tidak diperlukan untuk alur gambar URL.

## 2. Siapkan akun admin
1. Di Firebase Authentication, tambahkan akun admin menggunakan email dan password.
2. Salin UID akun tersebut.
3. Di Firestore buat collection `users`, lalu document ID harus sama dengan UID.
4. Isi field `role` bertipe string dengan nilai `admin`.
5. Jangan membuat halaman pendaftaran admin publik.

## 3. Pasang Firestore Rules
Salin `firestore.rules` ke Firestore > Rules, lalu Publish. Rules harus mengizinkan pengunjung membaca berita berstatus `published` dan membatasi pembuatan/perubahan/penghapusan berita hanya untuk admin.

File `storage.rules` lama boleh tetap berada di repository, tetapi tidak digunakan oleh aplikasi dengan metode URL gambar ini. Tidak perlu mengaktifkan Firebase Storage.

## 4. Alur gambar berita
1. Admin mengunggah gambar ke layanan hosting gambar eksternal, misalnya Cloudinary atau ImgBB.
2. Salin tautan langsung gambar yang dapat diakses publik (sebaiknya HTTPS).
3. Buka Dashboard Admin > Tulis Berita.
4. Tempel URL pada kolom **URL Gambar Utama**.
5. Pastikan pratinjau gambar muncul, lalu simpan atau terbitkan berita.

Firestore hanya menyimpan string URL pada field `coverUrl`, bukan file gambar. Pastikan tautan gambar tidak memerlukan login dan penyedia hosting mengizinkan penayangan gambar dari website lain.

## 5. Jalankan lokal
Karena menggunakan JavaScript module, jalankan melalui local web server (bukan membuka file HTML langsung). Contoh:
`python -m http.server 8000`
Lalu buka `http://localhost:8000`.

## 6. Deploy
Upload perubahan ke repository GitHub. Jika menggunakan GitHub Pages, pastikan Pages menerbitkan branch dan folder yang benar.

## Catatan
- Firebase config Web boleh berada di frontend; keamanan data ditentukan oleh Authentication dan Firestore Security Rules.
- Buat berita dengan status `draft` agar tidak terlihat publik. Pilih `published` untuk menerbitkannya.
- Query daftar berita memakai filter status dan urutan `publishedAt`; buat composite index Firestore jika Firebase menampilkan tautan untuk membuat index.
