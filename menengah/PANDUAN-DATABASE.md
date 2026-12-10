# MateMagik Menengah — Akaun & Pangkalan Data (Firebase)

MateMagik Menengah guna **projek Firebase yang sama** dengan MateMagik Tahun 1–6 (`matemagic-45e80`).
Satu akaun e-mel boleh dipakai dalam kedua-dua app. Data disimpan berasingan:

| App | Laluan Firestore |
|---|---|
| Tahun 1–6 | `users/{uid}/profiles/{pid}` |
| Tingkatan 1–5 | `users/{uid}/menengah/{pid}` |

## Satu langkah sahaja: kemas kini Rules Firestore
> **Kemas kini:** MateMagik (Tahun 1–6) kini menggunakan fail `firestore.rules` di akar repo, yang sudah termasuk peraturan untuk Menengah. Gunakan fail itu, bukan peraturan di bawah.

Firebase Console → **Firestore Database → Rules** → gantikan dengan peraturan ini → **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Tahun 1–6
    match /users/{uid}/profiles/{pid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    // Tingkatan 1–5 (MateMagik Menengah)
    match /users/{uid}/menengah/{pid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

Tanpa langkah ini, log masuk tetap berjaya tetapi simpanan awan akan gagal dengan mesej *"Akses ditolak — semak Rules Firestore."*

## Domain
`00neko00.github.io` sudah ada dalam **Authentication → Settings → Authorized domains** (digunakan oleh app Tahun 1–6), jadi `https://00neko00.github.io/matemagik/menengah/` berfungsi terus.
Jika anda guna domain sendiri nanti, tambah domain itu di senarai yang sama.

## Cara app berfungsi
- **Log Masuk / Daftar** (e-mel + kata laluan): kemajuan di awan, ikut ke telefon, komputer dan app Android. Satu akaun boleh ada beberapa pelajar.
- **Tetamu** (nama + tingkatan): kemajuan dalam peranti itu sahaja. Boleh *Profil → Daftar / Log masuk* kemudian; kemajuan dipindahkan ke akaun.
- Simpanan berkelompok (setiap ~4 saat), jadi kekal dalam had percuma Firebase (pelan Spark).
