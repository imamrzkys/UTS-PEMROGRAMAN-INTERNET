# Notes App - Catatan Harian

Aplikasi **Notes App** adalah aplikasi catatan harian berbasis web yang sederhana namun fungsional. Semua data disimpan di **localStorage** browser, sehingga catatan tetap tersimpan walau browser ditutup atau di-refresh.

---

## Fitur Utama

| Fitur | Deskripsi |
|-------|-----------|
| Tambah Catatan | Buat catatan baru dengan judul + isi + tanggal otomatis |
| Edit Catatan | Edit catatan yang sudah ada melalui modal popup |
| Hapus Catatan | Hapus catatan dengan dialog konfirmasi |
| localStorage | Semua data tersimpan di localStorage (key: `notes_data`) |
| Pencarian | Cari catatan secara realtime berdasarkan judul atau isi |
| Jumlah Catatan | Tampilkan total catatan di header |
| Dark/Light Mode | Toggle tema gelap/terang, preferensi disimpan di localStorage (key: `notes_theme`) |
| Responsive | Tampilan mobile-friendly dengan sidebar toggle |

---

## Struktur File

```
UTS/
├── index.html      # Struktur halaman utama (HTML5)
├── style.css       # Styling & tema (CSS custom + variabel dark/light)
├── script.js       # Logika localStorage (CRUD notes + search + theme)
└── README.md       # Dokumentasi (file ini)
```

---

## Teknologi

- **HTML5** — Struktur semantik
- **CSS3** — Custom styling, CSS Variables untuk dark/light mode, animasi fadeIn
- **JavaScript (Vanilla)** — Logika CRUD, localStorage, pencarian realtime
- **Google Fonts** — [Poppins](https://fonts.google.com/specimen/Poppins)
- **Tidak menggunakan framework atau library apapun**

---

## Format Data localStorage

Data disimpan dengan key `notes_data` dalam format JSON array:

```json
[
  {
    "id": "m3x7k2abc",
    "title": "Judul Catatan",
    "content": "Isi catatan lengkap...",
    "createdAt": "2026-05-14T04:00:00.000Z",
    "updatedAt": "2026-05-14T04:30:00.000Z"
  }
]
```

Preferensi tema disimpan dengan key `notes_theme` (`"dark"` atau `"light"`).

---

## Cara Menjalankan

1. **Clone atau download** repository ini
2. Buka file `index.html` langsung di browser (double-click)
3. Atau gunakan Live Server di VS Code:
   - Install extension **Live Server**
   - Klik kanan pada `index.html` lalu pilih **Open with Live Server**
4. Aplikasi langsung siap digunakan

> **Catatan:** Tidak perlu install dependencies atau menjalankan server apapun.

---

## Fungsi JavaScript Utama

| Fungsi | Deskripsi |
|--------|-----------|
| `loadNotes()` | Memuat catatan dari localStorage |
| `saveNotes()` | Menyimpan catatan ke localStorage |
| `renderNoteList()` | Menampilkan daftar catatan di sidebar |
| `openNote(id)` | Membuka isi catatan di panel kanan |
| `addNote()` | Membuat catatan baru |
| `editNote(id)` | Mengedit catatan aktif |
| `deleteNote(id)` | Menghapus catatan dengan konfirmasi |
| `searchNotes(query)` | Filter catatan secara realtime |
| `toggleTheme()` | Toggle dark/light mode + simpan ke localStorage |

---

## Desain

- **Tema utama:** Biru tua (`#0a1628`) dan putih bersih
- **Layout:** Sidebar kiri (daftar catatan) + Area kanan (isi catatan)
- **Card catatan:** Menampilkan judul, preview 2 baris isi, dan tanggal
- **Animasi:** FadeIn saat card masuk, hover effects pada tombol dan card
- **Tombol:** Tambah (biru), Edit (kuning), Hapus (merah)
- **Footer:** Informasi pengembang, link sosial media, dan credit teknologi

---

## Author

**Imam Rizki Saputra**  
Mahasiswa Teknik Informatika  
Universitas Bale Bandung | 2026  

---

## Lisensi

Proyek ini dibuat untuk keperluan tugas kuliah (UTS Pemrograman Web).
