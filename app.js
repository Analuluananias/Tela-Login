import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";



class AuthService {
  constructor(firebaseApp) {
    this.auth = getAuth(firebaseApp);
  }

  async register(email, password) {
    // Retorna userCredential ou lança erro
    return createUserWithEmailAndPassword(this.auth, email, password);
  }

  async login(email, password) {
    return signInWithEmailAndPassword(this.auth, email, password);
  }

  onAuthChange(callback) {
    return onAuthStateChanged(this.auth, callback);
  }
}

class UI {
  constructor(authService) {
    this.auth = authService;
    this.cacheElements();
    this.addListeners();
    // Redirecionar se já estiver logado
    this.auth.onAuthChange(user => {
      if (user) {
        // Se já logado, vai para perfil
        window.location.replace('profile.html');
      }
    });
  }

  cacheElements() {
    this.btnShowLogin = document.getElementById('btn-show-login');
    this.btnShowRegister = document.getElementById('btn-show-register');
    this.formLogin = document.getElementById('form-login');
    this.formRegister = document.getElementById('form-register');
    this.msg = document.getElementById('message');
  }

  addListeners() {
    this.btnShowLogin.addEventListener('click', () => this.showLogin());
    this.btnShowRegister.addEventListener('click', () => this.showRegister());

    this.formRegister.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('register-email').value.trim();
      const password = document.getElementById('register-password').value;
      try {
        await this.auth.register(email, password);
        this.showMessage('Cadastro realizado com sucesso! Redirecionando...', 'success');
        // redirecionamento será feito pelo observer onAuthChange
      } catch (err) {
        this.showMessage(`Erro no cadastro: ${err.message}`, 'error');
      }
    });

    this.formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      try {
        await this.auth.login(email, password);
        this.showMessage('Login bem-sucedido! Redirecionando...', 'success');
        // Redirecionando
      } catch (err) {
        this.showMessage(`Erro no login: ${err.message}`, 'error');
      }
    });
  }

  showLogin() {
    this.btnShowLogin.classList.add('active');
    this.btnShowRegister.classList.remove('active');
    this.formLogin.classList.remove('hidden');
    this.formRegister.classList.add('hidden');
    this.clearMessage();
  }

  showRegister() {
    this.btnShowRegister.classList.add('active');
    this.btnShowLogin.classList.remove('active');
    this.formRegister.classList.remove('hidden');
    this.formLogin.classList.add('hidden');
    this.clearMessage();
  }

  showMessage(text, type='info') {
    this.msg.textContent = text;
    this.msg.className = `message ${type}`;
  }

  clearMessage() {
    this.msg.textContent = '';
    this.msg.className = 'message';
  }
}

// Inicialização 
const authService = new AuthService(window.firebaseApp);
const ui = new UI(authService);
