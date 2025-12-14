const USERS_KEY = 'sneaker_store_users';
const CURRENT_USER_KEY = 'sneaker_store_current_user';

// Switch between login and signup forms
function switchToSignup(event) {
  event.preventDefault();
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('signup-form').classList.remove('hidden');
}

function switchToLogin(event) {
  event.preventDefault();
  document.getElementById('signup-form').classList.add('hidden');
  document.getElementById('login-form').classList.remove('hidden');
}

// Get all users from localStorage
function getUsers() {
  try {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
  } catch {
    return [];
  }
}

// Save users to localStorage
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Save current user session
function saveCurrentUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

// Get current logged-in user
function getCurrentUser() {
  try {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

// Handle login
function handleLogin(event) {
  event.preventDefault();
  
  const form = event.target;
  const email = form.email.value.trim();
  const password = form.password.value;
  const remember = form.remember.checked;

  // Validate inputs
  if (!email || !password) {
    showMessage('Please fill in all fields', 'error');
    return;
  }

  // Get users from storage
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    // Login successful
    const currentUser = {
      name: user.name,
      email: user.email,
      loginTime: new Date().toISOString()
    };

    if (remember) {
      saveCurrentUser(currentUser);
    }

    showMessage('Login successful! Redirecting...', 'success');
    
    // Redirect to home page after 1 second
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1000);
  } else {
    showMessage('Invalid email or password', 'error');
  }
}

// Handle signup
function handleSignup(event) {
  event.preventDefault();
  
  const form = event.target;
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const password = form.password.value;
  const confirmPassword = form['confirm-password'].value;

  // Validate inputs
  if (!name || !email || !password || !confirmPassword) {
    showMessage('Please fill in all fields', 'error');
    return;
  }

  if (password.length < 6) {
    showMessage('Password must be at least 6 characters', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showMessage('Passwords do not match', 'error');
    return;
  }

  // Check if email already exists
  const users = getUsers();
  const existingUser = users.find(u => u.email === email);

  if (existingUser) {
    showMessage('Email already registered', 'error');
    return;
  }

  // Create new user
  const newUser = {
    name,
    email,
    password, // In production, this should be hashed
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveUsers(users);

  showMessage('Account created successfully! Please login.', 'success');
  
  // Switch to login form after 1.5 seconds
  setTimeout(() => {
    form.reset();
    switchToLogin(new Event('click'));
  }, 1500);
}

// Show message notification
function showMessage(text, type = 'info') {
  let messageEl = document.getElementById('auth-message');
  
  if (!messageEl) {
    messageEl = document.createElement('div');
    messageEl.id = 'auth-message';
    document.body.appendChild(messageEl);
  }

  // Set message styles
  Object.assign(messageEl.style, {
    position: 'fixed',
    top: '24px',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '14px 24px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '600',
    zIndex: '10000',
    opacity: '0',
    transition: 'opacity 0.3s ease',
    boxShadow: '0 6px 20px rgba(0, 0, 0, 0.15)',
    minWidth: '300px',
    textAlign: 'center'
  });

  // Set colors based on type
  if (type === 'success') {
    messageEl.style.background = '#4caf50';
    messageEl.style.color = '#fff';
  } else if (type === 'error') {
    messageEl.style.background = '#ff6b6b';
    messageEl.style.color = '#fff';
  } else {
    messageEl.style.background = '#333';
    messageEl.style.color = '#fff';
  }

  messageEl.textContent = text;
  messageEl.style.opacity = '1';

  // Hide after 3 seconds
  setTimeout(() => {
    messageEl.style.opacity = '0';
  }, 3000);
}

// Check if user is already logged in on page load
document.addEventListener('DOMContentLoaded', () => {
  const currentUser = getCurrentUser();
  if (currentUser && window.location.pathname.includes('auth.html')) {
    // User is already logged in
    console.log('User already logged in:', currentUser.name);
  }
});

// Expose functions globally
window.switchToSignup = switchToSignup;
window.switchToLogin = switchToLogin;
window.handleLogin = handleLogin;
window.handleSignup = handleSignup;
