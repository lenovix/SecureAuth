Roadmap:
[Tahap 1: Fondasi Keamanan Backend] Core Security Helper (BE)
Tujuan: Siapkan modul enkripsi dan pembantu JWT sebelum masuk ke endpoint API.
BE: Buat modul enkripsi/dekripsi AES-256-GCM (src/lib/crypto.ts) untuk merahasiakan TOTP secret di database.
BE: Buat modul penanganan JWT (src/lib/jwt.ts) untuk:
    - AccessToken (Sesi penuh setelah login/MFA berhasil).
    - TempToken (Sesi sementara berdurasi pendek saat pengguna berhasil memasukkan password tetapi belum verifikasi TOTP/MFA).

[Tahap 2: Autentikasi Dasar (Register & Login)] Autentikasi Dasar - Register & Login Pertama (BE & FE)
Tujuan: Pengguna bisa mendaftar akun baru dan login biasa.
BE: Endpoint POST /api/auth/register (Hashing password dengan Bcrypt & simpan User).
BE: Endpoint POST /api/auth/login (Cek kredensial email/password).
    - Jika mfaEnabled == false: Kembalikan accessToken.
    - Jika mfaEnabled == true: Kembalikan tempToken dan mfaRequired: true.
FE Integration: Hubungkan halaman src/app/register/page.tsx dan src/app/login/page.tsx ke API Backend.

[Tahap 3: Setup & Aktivasi MFA (TOTP)] Setup & Aktivasi MFA / TOTP (BE & FE)
Tujuan: Pengguna bisa menghubungkan aplikasi Authenticator (Google Auth/Authy) via QR Code.
BE: Endpoint POST /api/mfa/setup (Generate TOTP secret dengan speakeasy, enkripsi dengan AES-256, buat QR Code data URI dengan qrcode).
BE: Endpoint POST /api/mfa/enable (Verifikasi 6-digit kode TOTP pertama kali, simpan secret terenkripsi ke DB, set mfaEnabled = true, & terbitkan 6 buah Backup Codes).
FE Integration: Hubungkan halaman src/app/mfa/setup/page.tsx untuk menampilkan QR Code dan mengirimkan kode verifikasi pertama.

[Tahap 4: Verifikasi MFA saat Login & Backup Codes] Verifikasi MFA saat Login & Backup Codes (BE & FE)
Tujuan: Pengguna yang MFA-nya aktif harus melewati tantangan 6-digit TOTP atau Backup Code saat login.
BE: Endpoint POST /api/mfa/verify-login (Menerima tempToken & 6-digit TOTP code, dekripsi secret dari DB, lalu validasi).
BE: Endpoint POST /api/mfa/verify-backup (Menerima tempToken & 1 buah Backup Code, validasi hash, lalu tandai isUsed = true).
FE Integration: Hubungkan halaman src/app/mfa/verify/page.tsx dengan API verifikasi MFA/Backup code.

[Tahap 5: Dashboard & Proteksi Session] Dashboard, Proteksi Route, & Backup Code Manager (BE & FE)
Tujuan: Halaman terlindungi dan pengelolaan kode cadangan di dashboard.
BE: Middleware Proteksi Auth (src/middlewares/auth.middleware.ts) untuk memvalidasi accessToken.
BE: Endpoint GET /api/user/profile & POST /api/mfa/generate-backup-codes (Regenerate kode cadangan baru).
FE Integration: Connect src/app/dashboard/page.tsx ke API profil, status MFA, serta modal manajemen Backup Codes.