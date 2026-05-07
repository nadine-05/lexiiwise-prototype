// --- AUTHENTICATION & XP ---
function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('auth-name').value;
    const email = document.getElementById('auth-email').value;
    const pass = document.getElementById('auth-pass').value;

    let users = JSON.parse(localStorage.getItem('lexii_users_db') || '[]');
    if (users.find(u => u.email === email)) {
        showToast("User already exists!", "error");
        return;
    }

    const newUser = { name, email, password: pass, progress: 0 };
    users.push(newUser);
    localStorage.setItem('lexii_users_db', JSON.stringify(users));
    showToast("Account created! Logging you in...", "success");
    
    // Auto login
    localStorage.setItem('lexii_user', JSON.stringify(newUser));
    setTimeout(() => window.location.href = 'welcomepage.html', 1000);
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    const pass = document.getElementById('auth-pass').value;

    const users = JSON.parse(localStorage.getItem('lexii_users_db') || '[]');
    const user = users.find(u => u.email === email && u.password === pass);

    if (user) {
        localStorage.setItem('lexii_user', JSON.stringify(user));
        showToast("Welcome back!", "success");
        setTimeout(() => window.location.href = 'home.html', 800);
    } else {
        showToast("Invalid email or password", "error");
    }
}

function logout() {
    localStorage.removeItem('lexii_user');
    window.location.href = 'index.html';
}

function showToast(msg, type = "info") {
    const toast = document.getElementById('toast');
    if (!toast) return;
    const toastMsg = document.getElementById('toast-msg');
    toastMsg.innerText = msg;
    
    toast.className = `fixed bottom-5 right-5 px-6 py-3 rounded-xl shadow-lg z-50 transition-all duration-300 ${
        type === 'error' ? 'bg-red-600' : type === 'success' ? 'bg-teal-600' : 'bg-slate-800'
    } text-white`;
    
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
    }, 3000);
}

function checkAuth() {
    const user = localStorage.getItem('lexii_user');
    if (!user && !window.location.pathname.endsWith('index.html')) {
        window.location.href = 'index.html';
    }
    return JSON.parse(user);
}

function addXP(amount) {
    let user = checkAuth();
    if (user) {
        user.xp = (user.xp || 0) + amount;
        localStorage.setItem('lexii_user', JSON.stringify(user));
        // Also update the users DB
        let users = JSON.parse(localStorage.getItem('lexii_users_db') || '[]');
        const idx = users.findIndex(u => u.email === user.email);
        if (idx !== -1) {
            users[idx].xp = user.xp;
            localStorage.setItem('lexii_users_db', JSON.stringify(users));
        }
        showToast(`+${amount} XP Earned!`, "success");
        updateUserInfo();
    }
}

function updateUserInfo() {
    const user = checkAuth();
    if (user) {
        document.querySelectorAll('.user-name').forEach(el => el.innerText = user.name);
        document.querySelectorAll('.user-xp').forEach(el => el.innerText = user.xp || 0);
        document.querySelectorAll('.user-avatar').forEach(el => el.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`);
    }
}

// --- VOICE ---
function speak(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        window.speechSynthesis.speak(utterance);
    }
}

// --- UI HELPERS ---
function renderSlang(filter = "") {
    const list = document.getElementById('slang-list');
    if (!list) return;
    
    const filtered = slangData.filter(s => 
        s.word.toLowerCase().includes(filter.toLowerCase()) || 
        s.meaning.toLowerCase().includes(filter.toLowerCase())
    );

    list.innerHTML = filtered.map(item => `
        <div class="bg-white p-6 rounded-3xl shadow-sm border border-teal-50 hover:shadow-xl transition-all group">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <span class="text-teal-600 font-black text-2xl">${item.word}</span>
                    <span class="ml-2 text-xs font-bold text-slate-400 uppercase bg-slate-50 px-2 py-0.5 rounded">${item.type}</span>
                </div>
                <button onclick="speak('${item.word}')" class="w-10 h-10 rounded-full bg-slate-50 text-slate-400 hover:bg-teal-500 hover:text-white transition-all flex items-center justify-center">
                    <i class="fas fa-volume-up"></i>
                </button>
            </div>
            <p class="font-bold text-slate-800 mb-2">${item.meaning}</p>
            <p class="text-sm italic text-slate-500 border-l-2 border-teal-100 pl-3">"${item.example}"</p>
        </div>
    `).join('');
}

function showToast(msg, type = "info") {
    let toast = document.getElementById('toast');
    if (!toast) {
        const div = document.createElement('div');
        div.id = 'toast';
        div.innerHTML = '<span id="toast-msg"></span>';
        document.body.appendChild(div);
        toast = div;
    }
    const toastMsg = document.getElementById('toast-msg');
    toastMsg.innerText = msg;
    toast.className = `fixed bottom-5 right-5 px-6 py-3 rounded-xl shadow-lg z-50 transition-all duration-300 ${
        type === 'error' ? 'bg-red-600' : type === 'success' ? 'bg-teal-600' : 'bg-slate-800'
    } text-white opacity-100 translate-y-0`;
    setTimeout(() => {
        toast.className = 'fixed bottom-5 right-5 px-6 py-3 rounded-xl shadow-lg z-50 transition-all duration-300 opacity-0 translate-y-20';
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    updateUserInfo();
    if (document.getElementById('slang-list')) renderSlang();
});