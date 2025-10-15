// Class utama untuk aplikasi To-Do List
class TodoApp {
    constructor() {
        // Ambil data dari localStorage kalo ada 
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.init();
    }

    // Jalankan pas pertama kali halaman dibuka
    init() {
        this.bindEvents();
        this.initTheme();
        this.render();
    }

    //  Tema
    initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.setTheme(savedTheme);
        
        // Event listener untuk tombol toggle tema
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });
    }

    // Toggle light dan dark mode
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }

    // Set tema aplikasi
    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        // Update tombol toggle
        const themeToggle = document.getElementById('themeToggle');
        const themeIcon = themeToggle.querySelector('.theme-icon');
        
        if (theme === 'dark') {
            themeIcon.textContent = '☀️';
        } else {
            themeIcon.textContent = '🌙';
        }
    }

    // Bikin semua event listener
    bindEvents() {
        // Event pas tombol submit di klik
        document.getElementById('todoForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        // Event buat tombol filter
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
    }

    // Fungsi buat nambah tugas baru
    addTodo() {
        const todoInput = document.getElementById('todoInput');
        const todoDate = document.getElementById('todoDate');
        const errorMessage = document.getElementById('errorMessage');

        const text = todoInput.value.trim();
        const date = todoDate.value;

        // Validasi biar ga kosong
        if (!text) {
            this.showError('Isi dulu tugasnya!');
            return;
        }

        if (!date) {
            this.showError('Pilih tanggal deadline!');
            return;
        }

        this.hideError();

        // Bikin object todo baru
        const newTodo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        // Masukkan ke list dan simpan
        this.todos.push(newTodo);
        this.saveToLocalStorage();
        this.render();

        // Kosongin lagi input form setelah ditambah
        todoInput.value = '';
        todoDate.value = '';
        todoInput.focus();
    }

    // Tampilkan pesan error
    showError(message) {
        const errorElement = document.getElementById('errorMessage');
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }

    // Sembunyikan pesan error
    hideError() {
        const errorElement = document.getElementById('errorMessage');
        errorElement.style.display = 'none';
    }

    // Hapus todo berdasarkan ID
    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveToLocalStorage();
        this.render();
    }

    // Ubah status todo (selesai/belum)
    toggleComplete(id) {
        this.todos = this.todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        this.saveToLocalStorage();
        this.render();
    }

    // Ganti filter (semua, selesai, belum, dsb)
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update tampilan tombol aktif
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });

        this.render();
    }

    // Ambil todo sesuai filter yang dipilih
    getFilteredTodos() {
        const today = new Date().toISOString().split('T')[0];
        
        switch (this.currentFilter) {
            case 'pending':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            case 'today':
                return this.todos.filter(todo => todo.date === today && !todo.completed);
            case 'upcoming':
                return this.todos.filter(todo => todo.date > today && !todo.completed);
            default:
                return this.todos;
        }
    }

    // Format tanggal 
    formatDate(dateString) {
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return new Date(dateString).toLocaleDateString('id-ID', options);
    }

    // Cek apakah tugas udah lewat deadline
    isOverdue(todo) {
        return !todo.completed && todo.date < new Date().toISOString().split('T')[0];
    }

    // Tampilkan semua todo ke halaman
    render() {
        const todoItemsContainer = document.getElementById('todoItems');
        const emptyMessage = document.getElementById('emptyMessage');
        const filteredTodos = this.getFilteredTodos();

        // Kalau gaada tugas, tampilkan pesan kosong
        if (filteredTodos.length === 0) {
            todoItemsContainer.innerHTML = '';
            emptyMessage.classList.add('show');
            return;
        }

        emptyMessage.classList.remove('show');

        // Render list todo ke HTML
        todoItemsContainer.innerHTML = filteredTodos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''} ${this.isOverdue(todo) ? 'overdue' : ''}">
                <div class="todo-content">
                    <div class="todo-text">${todo.text}</div>
                    <div class="todo-date">
                        📅 ${this.formatDate(todo.date)}
                        ${this.isOverdue(todo) ? ' - ⚠️ Terlambat!' : ''}
                    </div>
                </div>
                <div class="todo-actions">
                    <button class="complete-btn" onclick="app.toggleComplete(${todo.id})">
                        ${todo.completed ? 'Batal' : 'Selesai'}
                    </button>
                    <button class="delete-btn" onclick="app.deleteTodo(${todo.id})">
                        Hapus
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Simpan data todo ke localStorage
    saveToLocalStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }
}

// Jalankan aplikasi pas halaman dibuka
const app = new TodoApp();

// Biar tanggal gabisa diisi mundur (minimal hari ini) 
const today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
document.getElementById('todoDate').min = today.toISOString().split('T')[0];
