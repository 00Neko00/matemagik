# Tetapan semula kata laluan ID murid

Program kecil (Cloudflare Worker) yang membolehkan guru atau ibu bapa **menetapkan kata laluan baharu** untuk ID murid yang mereka buat, tanpa MateMagik menyimpan kata laluan itu.

Program ini **belum digunakan** selagi `kataLaluanUrl` dalam `rendah/config.js` dan `menengah/config.js` kosong. Semasa kosong, MateMagik berfungsi seperti biasa.

## Siapa yang boleh menukar kata laluan

Ketiga-tiga syarat mesti dipenuhi, jika tidak permintaan ditolak:

1. Rekod murid sendiri (`users/{murid}`) menyebut guru atau ibu bapa itu sebagai pembuat ID.
2. Murid masih dalam kelas atau keluarga orang itu.
3. Akaun itu ID murid (`…@murid.matemagik.app`), bukan akaun dengan e-mel sebenar.

Rekod `creds` tidak dijadikan bukti kerana pemilik kelas boleh menulis apa-apa di situ. Penjaga kedua boleh melihat kemajuan, tetapi tidak boleh menukar kata laluan. Had: kira-kira 10 kali seminit bagi setiap orang.

## Cara hidupkan

Buat mengikut urutan ini.

1. **Kunci Google** (Google Cloud Console, projek `matemagic-45e80` → IAM & Admin → Service Accounts → Create). Beri dua peranan sahaja: **Firebase Authentication Admin** dan **Cloud Datastore Viewer**. Kemudian Keys → Add key → JSON.
2. **Cloudflare** → Workers & Pages → Create → Import a repository → repo ini. Root directory: `pelayan`.
3. Dalam Worker itu: Settings → Variables and Secrets → Add → jenis **Secret**, nama `SERVICE_ACCOUNT`, tampal seluruh isi fail JSON. Selepas itu padam fail JSON daripada komputer.
4. Jika MateMagik sudah berpindah alamat, tambah alamat baharu dalam `ORIGINS` (`wrangler.jsonc`), dipisahkan dengan jarak.
5. Isi alamat Worker dalam `kataLaluanUrl` pada kedua-dua `config.js` dan naikkan `webVersion`.
6. Uji dengan satu ID murid percubaan sebelum memberitahu guru dan ibu bapa.

**Jangan** simpan kunci itu dalam repo, dalam `config.js` atau dalam mesej. Kunci itu boleh menukar kata laluan mana-mana akaun dan membaca pangkalan data. Jika terdedah, padam kunci itu di Google Cloud dan buat yang baharu.

## Selepas dihidupkan

- ID baharu: kata laluan dipaparkan sekali sahaja dan tidak disimpan.
- ID lama: kata laluan lama masih ada dalam pangkalan data tetapi tidak dipaparkan, dan dibuang apabila kata laluan itu ditetapkan semula. Membuang baki yang lain ialah langkah berasingan dan tidak boleh diundur.
- Untuk kembali ke cara lama, kosongkan `kataLaluanUrl`. ID yang tiada kata laluan tersimpan tidak boleh ditukar dengan cara lama.

## Ujian (salinan tempatan sahaja)

Perlukan Firebase emulator (Auth 9099, Firestore 8089, dengan `firestore.rules` repo ini) dan Wrangler 4.36 atau lebih baharu.

```
cd pelayan
wrangler dev --port 8787 --var EMU_AUTH:127.0.0.1:9099 --var EMU_DB:127.0.0.1:8089
node uji.mjs
```
