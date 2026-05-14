/* ========================================================
   Notes App — script.js
   Logika CRUD catatan menggunakan localStorage
   Key data  : "notes_data"
   Key tema  : "notes_theme"
   Format    : [{ id, title, content, createdAt, updatedAt }]
   ======================================================== */

// ========== DOM ELEMENTS ==========
const noteList       = document.getElementById('note-list');
const emptyState     = document.getElementById('empty-state');
const inputSearch    = document.getElementById('input-search');
const btnAddNote     = document.getElementById('btn-add-note');
const noteCount      = document.getElementById('note-count');

// Content area
const contentPlaceholder = document.getElementById('content-placeholder');
const noteDetail         = document.getElementById('note-detail');
const detailTitle        = document.getElementById('detail-title');
const detailCreatedText  = document.getElementById('detail-created-text');
const detailUpdatedText  = document.getElementById('detail-updated-text');
const detailContent      = document.getElementById('detail-content');
const btnEditNote        = document.getElementById('btn-edit-note');
const btnDeleteNote      = document.getElementById('btn-delete-note');

// Modal
const modalOverlay   = document.getElementById('modal-overlay');
const modalTitle     = document.getElementById('modal-title');
const noteForm       = document.getElementById('note-form');
const inputTitle     = document.getElementById('input-title');
const inputContent   = document.getElementById('input-content');
const inputNoteId    = document.getElementById('input-note-id');
const btnCloseModal  = document.getElementById('btn-close-modal');
const btnCancelModal = document.getElementById('btn-cancel-modal');

// Header
const btnToggleTheme   = document.getElementById('btn-toggle-theme');
const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');

// Sidebar & overlay (mobile)
const sidebar        = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');

// ========== STATE ==========
var notes = [];          // Array catatan
var activeNoteId = null; // ID catatan yang sedang ditampilkan


// ========== LOCALSTORAGE: LOAD & SAVE ==========

/**
 * Memuat data catatan dari localStorage.
 * Jika belum ada data, kembalikan array kosong.
 */
function loadNotes() {
    try {
        var raw = localStorage.getItem('notes_data');
        notes = raw ? JSON.parse(raw) : [];
    } catch (e) {
        console.error('Gagal memuat catatan:', e);
        notes = [];
    }
}

/**
 * Menyimpan data catatan ke localStorage.
 */
function saveNotes() {
    try {
        localStorage.setItem('notes_data', JSON.stringify(notes));
    } catch (e) {
        console.error('Gagal menyimpan catatan:', e);
    }
}


// ========== RENDER ==========

/**
 * Menampilkan daftar catatan di sidebar.
 * Menerima array opsional (untuk hasil pencarian).
 */
function renderNoteList(filteredNotes) {
    var list = filteredNotes || notes;

    // Kosongkan daftar
    noteList.innerHTML = '';

    // Tampilkan / sembunyikan empty state
    if (list.length === 0) {
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
    }

    // Update badge jumlah catatan (selalu total, bukan hasil filter)
    noteCount.textContent = notes.length + ' catatan';

    // Render setiap catatan
    list.forEach(function (note) {
        var li = document.createElement('li');
        li.className = 'note-card' + (note.id === activeNoteId ? ' active' : '');
        li.setAttribute('data-id', note.id);

        // Format tanggal
        var dateStr = formatDate(note.createdAt);

        li.innerHTML =
            '<div class="note-card-title">' + escapeHtml(note.title) + '</div>' +
            '<div class="note-card-preview">' + escapeHtml(note.content) + '</div>' +
            '<div class="note-card-date">' +
                '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                    '<circle cx="12" cy="12" r="10"></circle>' +
                    '<polyline points="12 6 12 12 16 14"></polyline>' +
                '</svg>' +
                dateStr +
            '</div>';

        // Klik card => buka catatan
        li.addEventListener('click', function () {
            openNote(note.id);
            // Tutup sidebar di mobile
            closeSidebar();
        });

        noteList.appendChild(li);
    });
}


// ========== CRUD OPERATIONS ==========

/**
 * Membuka / menampilkan isi catatan di panel kanan berdasarkan ID.
 */
function openNote(id) {
    var note = notes.find(function (n) { return n.id === id; });
    if (!note) return;

    activeNoteId = id;

    // Tampilkan detail, sembunyikan placeholder
    contentPlaceholder.style.display = 'none';
    noteDetail.style.display = 'block';

    // Isi data
    detailTitle.textContent = note.title;
    detailContent.textContent = note.content;
    detailCreatedText.textContent = 'Dibuat: ' + formatDate(note.createdAt);
    detailUpdatedText.textContent = 'Diubah: ' + formatDate(note.updatedAt);

    // Update active card styling
    renderNoteList(getCurrentFilteredNotes());
}

/**
 * Menambahkan catatan baru. Dipanggil saat form modal disubmit (mode tambah).
 */
function addNote(title, content) {
    var now = new Date().toISOString();
    var newNote = {
        id: generateId(),
        title: title.trim(),
        content: content.trim(),
        createdAt: now,
        updatedAt: now
    };

    notes.unshift(newNote); // Tambah di awal array
    saveNotes();
    renderNoteList();
    openNote(newNote.id);
}

/**
 * Mengedit catatan yang sudah ada berdasarkan ID.
 */
function editNote(id, newTitle, newContent) {
    var note = notes.find(function (n) { return n.id === id; });
    if (!note) return;

    note.title = newTitle.trim();
    note.content = newContent.trim();
    note.updatedAt = new Date().toISOString();

    saveNotes();
    renderNoteList(getCurrentFilteredNotes());
    openNote(id);
}

/**
 * Menghapus catatan berdasarkan ID, dengan konfirmasi terlebih dahulu.
 */
function deleteNote(id) {
    var note = notes.find(function (n) { return n.id === id; });
    if (!note) return;

    var confirmed = confirm('Apakah Anda yakin ingin menghapus catatan "' + note.title + '"?');
    if (!confirmed) return;

    notes = notes.filter(function (n) { return n.id !== id; });
    saveNotes();

    // Reset tampilan jika catatan yang dihapus sedang aktif
    if (activeNoteId === id) {
        activeNoteId = null;
        contentPlaceholder.style.display = 'flex';
        noteDetail.style.display = 'none';
    }

    renderNoteList(getCurrentFilteredNotes());
}


// ========== PENCARIAN ==========

/**
 * Filter catatan berdasarkan query (judul atau isi), secara realtime.
 */
function searchNotes(query) {
    var q = query.toLowerCase().trim();
    if (q === '') {
        renderNoteList();
        return;
    }

    var filtered = notes.filter(function (note) {
        return note.title.toLowerCase().includes(q) ||
               note.content.toLowerCase().includes(q);
    });

    renderNoteList(filtered);
}


// ========== DARK / LIGHT MODE ==========

/**
 * Toggle tema dark/light dan simpan preferensi ke localStorage.
 */
function toggleTheme() {
    var html = document.documentElement;
    var currentTheme = html.getAttribute('data-theme');
    var newTheme = currentTheme === 'light' ? 'dark' : 'light';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('notes_theme', newTheme);
}

/**
 * Memuat preferensi tema dari localStorage saat halaman dimuat.
 */
function loadTheme() {
    var savedTheme = localStorage.getItem('notes_theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
        // Default: dark mode
        document.documentElement.setAttribute('data-theme', 'dark');
    }
}


// ========== MODAL HANDLERS ==========

/**
 * Membuka modal untuk tambah catatan baru.
 */
function openModalAdd() {
    modalTitle.textContent = 'Tambah Catatan Baru';
    inputTitle.value = '';
    inputContent.value = '';
    inputNoteId.value = '';
    modalOverlay.classList.add('open');
    inputTitle.focus();
}

/**
 * Membuka modal untuk edit catatan yang sedang aktif.
 */
function openModalEdit(id) {
    var note = notes.find(function (n) { return n.id === id; });
    if (!note) return;

    modalTitle.textContent = 'Edit Catatan';
    inputTitle.value = note.title;
    inputContent.value = note.content;
    inputNoteId.value = id;
    modalOverlay.classList.add('open');
    inputTitle.focus();
}

/**
 * Menutup modal.
 */
function closeModal() {
    modalOverlay.classList.remove('open');
}


// ========== SIDEBAR MOBILE ==========

/**
 * Membuka sidebar di mobile.
 */
function openSidebar() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('active');
}

/**
 * Menutup sidebar di mobile.
 */
function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
}


// ========== UTILITY FUNCTIONS ==========

/**
 * Generate unique ID berdasarkan timestamp + random string.
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

/**
 * Format tanggal ISO ke string yang mudah dibaca.
 */
function formatDate(isoString) {
    var date = new Date(isoString);
    var options = {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('id-ID', options);
}

/**
 * Escape HTML entities untuk mencegah XSS.
 */
function escapeHtml(text) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

/**
 * Mendapatkan daftar catatan yang sedang ditampilkan (sesuai filter pencarian).
 */
function getCurrentFilteredNotes() {
    var q = inputSearch.value.toLowerCase().trim();
    if (q === '') return null; // null = tampilkan semua

    return notes.filter(function (note) {
        return note.title.toLowerCase().includes(q) ||
               note.content.toLowerCase().includes(q);
    });
}


// ========== EVENT LISTENERS ==========

// Tombol tambah catatan
btnAddNote.addEventListener('click', openModalAdd);

// Submit form (tambah / edit)
noteForm.addEventListener('submit', function (e) {
    e.preventDefault();

    var title = inputTitle.value;
    var content = inputContent.value;
    var editId = inputNoteId.value;

    if (!title.trim() || !content.trim()) return;

    if (editId) {
        // Mode edit
        editNote(editId, title, content);
    } else {
        // Mode tambah
        addNote(title, content);
    }

    closeModal();
});

// Tutup modal
btnCloseModal.addEventListener('click', closeModal);
btnCancelModal.addEventListener('click', closeModal);

// Klik overlay modal => tutup
modalOverlay.addEventListener('click', function (e) {
    if (e.target === modalOverlay) {
        closeModal();
    }
});

// Tombol edit di panel detail
btnEditNote.addEventListener('click', function () {
    if (activeNoteId) {
        openModalEdit(activeNoteId);
    }
});

// Tombol hapus di panel detail
btnDeleteNote.addEventListener('click', function () {
    if (activeNoteId) {
        deleteNote(activeNoteId);
    }
});

// Pencarian realtime
inputSearch.addEventListener('input', function () {
    searchNotes(this.value);
});

// Toggle tema
btnToggleTheme.addEventListener('click', toggleTheme);

// Toggle sidebar (mobile)
btnToggleSidebar.addEventListener('click', function () {
    if (sidebar.classList.contains('open')) {
        closeSidebar();
    } else {
        openSidebar();
    }
});

// Klik overlay sidebar => tutup sidebar
sidebarOverlay.addEventListener('click', closeSidebar);

// Keyboard shortcut: Escape => tutup modal
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeModal();
        closeSidebar();
    }
});


// ========== INISIALISASI ==========

/**
 * Fungsi utama yang dijalankan saat halaman dimuat.
 */
function init() {
    loadTheme();
    loadNotes();
    renderNoteList();
}

// Jalankan saat DOM siap
init();
