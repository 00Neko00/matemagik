# Sambung app Android + laman web ke SATU pangkalan data (Firebase)

## Cara app berfungsi
| Pilihan di skrin mula | Di mana kemajuan disimpan |
|---|---|
| **Daftar / Log Masuk** (e-mel + kata laluan) | Di **awan**. Kemajuan mengikut akaun ke app Android, laman web, tab lain dan telefon lain. Satu akaun boleh ada **beberapa orang anak**. |
| **Tetamu** (nama + tarikh lahir) | Dalam **peranti itu sahaja**. Boleh tekan *Profil → Daftar / Log masuk* kemudian. Kemajuan tetamu akan dipindahkan ke akaun. |

Tahun murid dikesan secara automatik daripada tarikh lahir (Tahun 1 = tahun murid berumur 7), dan boleh diubah sendiri.

**Kos: PERCUMA.** Pelan Spark Firebase merangkumi log masuk e-mel tanpa had biasa, storan 1 GB, 50 000 bacaan/hari dan 20 000 tulisan/hari. App menyimpan data secara berkelompok (setiap beberapa saat, bukan setiap klik), jadi had ini cukup untuk ratusan murid aktif setiap hari.

## Langkah 1: Hidupkan log masuk e-mel
1. https://console.firebase.google.com → buka projek **MateMagic**.
2. Menu kiri: **Security → Authentication → Get started**.
3. Tab **Sign-in method** → **Email/Password** → **Enable** (suis pertama sahaja) → **Save**.

## Langkah 2: Cipta pangkalan data Firestore
1. Menu kiri: **Databases & Storage → Firestore Database → Create database**.
2. Lokasi: **asia-southeast1 (Singapore)** → **Next** → **Start in production mode** → **Create**.
3. Tab **Rules**, padam semua, tampal peraturan ini, kemudian klik **Publish**:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // each account can only read/write its own children's progress
    match /users/{uid}/profiles/{pid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

## Langkah 3: Dapatkan konfigurasi (credential)
1. **Project Overview → + Add app → Web `</>`**.
2. Nama: `MateMagik Web` → **Register app** (jangan tick Hosting).
3. Salin 4 nilai daripada `firebaseConfig`: **apiKey, authDomain, projectId, appId**.
4. Tampal ke dalam **config.js**:
```js
firebase: {
  apiKey: '...',
  authDomain: '...',
  projectId: '...',
  appId: '...',
},
```
> `apiKey` Firebase **bukan rahsia**. Ia memang ada dalam app. Data dilindungi oleh **Rules** di Langkah 2: setiap akaun hanya boleh membuka data sendiri.

## Langkah 4: Benarkan domain laman web
**Authentication → Settings → Authorized domains → Add domain**, kemudian masukkan domain laman web anda (contoh `matemagik-xxxx.netlify.app`).

## Langkah 5: Kemas kini laman web & APK
- **Laman web:** muat naik semula folder MateMagik (dengan config.js baharu).
- **APK:** perlu dibina semula dengan config.js baharu (hantar 4 nilai kepada pembina app, atau ikut PANDUAN-APK.md).

## Untuk ibu bapa
1. Buka app → **Daftar** → e-mel + kata laluan.
2. **Tambah anak** (nama + tarikh lahir). Boleh tambah lebih daripada seorang.
3. Di telefon / komputer lain: **Log Masuk** dengan e-mel yang sama, kemudian pilih nama anak. Semua kemajuan, ujian, rekod permainan dan pelekat ada di situ.
4. Lupa kata laluan? Tekan **"Lupa kata laluan?"**. Pautan set semula akan dihantar ke e-mel.
