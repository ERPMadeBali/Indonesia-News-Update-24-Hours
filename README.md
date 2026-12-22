# Indonesia News Update 24 Hours

Starter website portal berita nasional dengan halaman publik dan CMS admin.

## Teknologi
- HTML, CSS, JavaScript ES Modules
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Firebase Hosting (opsional untuk deployment)

## 1. Buat project Firebase
1. Buat project di https://console.firebase.google.com/
2. Tambahkan aplikasi Web dan salin konfigurasi Firebase.
3. Isi `assets/js/firebase-config.js` dengan konfigurasi project Anda.
4. Aktifkan Authentication > Sign-in method > Email/Password.
5. Buat database Cloud Firestore.
6. Aktifkan Firebase Storage.

## 2. Siapkan akun admin
1. Di Firebase Authentication, tambahkan akun admin menggunakan email dan password.
2. Salin UID akun tersebut.
3. Di Firestore buat collection `users`, lalu document ID harus sama dengan UID.
4. Isi field `role` bertipe string dengan nilai `admin`.
5. Jangan membuat halaman pendaftaran admin publik. Penambahan admin dilakukan manual oleh pemilik project.

## 3. Pasang rules
Salin `firestore.rules` ke Firestore > Rules, lalu Publish.
Salin `storage.rules` ke Storage > Rules, lalu Publish.
Rules ini membuat pengunjung hanya dapat membaca berita published; operasi tulis hanya untuk admin.

## 4. Jalankan lokal
Karena menggunakan JavaScript module, jalankan melalui local web server (bukan membuka file HTML langsung). Contoh:
`python -m http.server 8000`
Lalu buka `http://localhost:8000`.

## 5. Deploy
1. Upload project ke repository GitHub.
2. Install Firebase CLI: `npm install -g firebase-tools`
3. Login: `firebase login`
4. Di folder project jalankan `firebase init hosting` (pilih folder publikasi project ini, single-page app: No).
5. Deploy: `firebase deploy --only hosting`
6. Hubungkan domain khusus dari Firebase Hosting jika sudah memilikinya.

## Catatan penting
- Firebase config web boleh berada di frontend; keamanan data ditentukan oleh Authentication dan Security Rules.
- Buat berita dengan status `draft` agar tidak terlihat publik. Pilih `published` untuk menerbitkannya.
- Sebelum produksi, aktifkan billing sesuai kebutuhan Storage/Hosting dan siapkan kebijakan privasi, halaman Tentang Kami, Kontak Redaksi, serta pedoman media.
- Query daftar berita memakai filter status dan urutan publishedAt; buat composite index Firestore jika Firebase menampilkan tautan untuk membuat index.
