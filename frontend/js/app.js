// Global State
let currentUser = null;
let allConfessions = [];

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
  try {
    await initializeApp();
    setupEventListeners();
  } catch (error) {
    console.error('Initialization failed:', error);
    showMessage('Failed to initialize app', 'error');
  }
});

async function initializeApp() {
  // Check if user is authenticated
  try {
    currentUser = await API.checkAuth();
  } catch (error) {
    console.warn('Auth check failed:', error);
    currentUser = null;
  }

  if (currentUser) {
    showDashboard();
    try {
      await loadConfessions();
    } catch (error) {
      console.error('Failed to load confessions:', error);
    }
  } else {
    showLogin();
    // Wait for Google script to load before initializing
    waitForGoogleAndInitialize();
  }
}

// Wait for Google API to be available
function waitForGoogleAndInitialize() {
  if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
    initializeGoogleLogin();
  } else {
    // Retry after a short delay
    setTimeout(waitForGoogleAndInitialize, 500);
  }
}

function showLogin() {
  document.getElementById('loginPage').classList.remove('hidden');
  document.getElementById('dashboardPage').classList.add('hidden');
  document.getElementById('userInfo').classList.add('hidden');
  document.getElementById('loginContainer').classList.remove('hidden');
}

function showDashboard() {
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('dashboardPage').classList.remove('hidden');
  document.getElementById('userInfo').classList.remove('hidden');
  document.getElementById('loginContainer').classList.add('hidden');
  document.getElementById('userName').textContent = `Hi, ${currentUser.name}!`;
}

function initializeGoogleLogin() {
  try {
    if (typeof google === 'undefined' || !google.accounts || !google.accounts.id) {
      console.error('Google Sign-In not available. Make sure GOOGLE_CLIENT_ID is correct.');
      showMessage('Google Sign-In not available', 'error');
      return;
    }

    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'YOUR_GOOGLE_CLIENT_ID') {
      console.error('GOOGLE_CLIENT_ID not configured. Update frontend/js/config.js');
      showMessage('Google Sign-In not configured', 'error');
      return;
    }

    // Initialize Google Sign-In
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleLogin,
    });

    const loginButton = document.getElementById('googleLoginButton');
    if (loginButton) {
      google.accounts.id.renderButton(
        loginButton,
        {
          theme: 'filled_blue',
          size: 'large',
          text: 'signin_with',
        }
      );
    }
  } catch (error) {
    console.error('Failed to initialize Google Login:', error);
    showMessage('Failed to initialize Google Sign-In', 'error');
  }
}

function handleGoogleLogin(response) {
  // Redirect to Google OAuth endpoint
  window.location.href = `${API_URL}/auth/google`;
}

async function loadConfessions() {
  try {
    allConfessions = await API.getConfessions();
    renderConfessions();
  } catch (error) {
    showMessage('Failed to load confessions', 'error');
  }
}

function renderConfessions() {
  const feed = document.getElementById('confessionsFeed');
  feed.innerHTML = '';

  if (allConfessions.length === 0) {
    feed.innerHTML = `
      <div class="empty-state">
        <p>🤐 No confessions yet. Be the first to share!</p>
      </div>
    `;
    return;
  }

  allConfessions.forEach((confession) => {
    const card = createConfessionCard(confession);
    feed.appendChild(card);
  });
}

function createConfessionCard(confession) {
  const card = document.createElement('div');
  card.className = 'confession-card';
  card.id = `confession-${confession._id}`;

  const isOwner = currentUser && currentUser._id === confession.userId._id;

  card.innerHTML = `
    <div class="confession-header">
      <div class="confession-timestamp">${formatDate(confession.createdAt)}</div>
      <div class="confession-actions">
        ${isOwner
      ? `
          <button class="btn btn-small btn-secondary" onclick="editConfession('${confession._id}')">Edit</button>
          <button class="btn btn-small btn-secondary" onclick="deleteConfession('${confession._id}')">Delete</button>
        `
      : ''
    }
      </div>
    </div>
    <div class="confession-text">${escapeHtml(confession.text)}</div>
    <div class="reactions-container">
      <button class="reaction-btn ${hasUserReacted(confession, 'like')
      ? 'active'
      : ''
    }" onclick="toggleReaction('${confession._id}', 'like')">
        👍 <span class="reaction-count">${confession.reactions.like || 0}</span>
      </button>
      <button class="reaction-btn ${hasUserReacted(confession, 'love')
      ? 'active'
      : ''
    }" onclick="toggleReaction('${confession._id}', 'love')">
        ❤️ <span class="reaction-count">${confession.reactions.love || 0}</span>
      </button>
      <button class="reaction-btn ${hasUserReacted(confession, 'laugh')
      ? 'active'
      : ''
    }" onclick="toggleReaction('${confession._id}', 'laugh')">
        😂 <span class="reaction-count">${confession.reactions.laugh || 0}</span>
      </button>
    </div>
  `;

  return card;
}

function hasUserReacted(confession, reactionType) {
  if (!currentUser) return false;
  return confession.reactionDetails.some(
    (r) =>
      r.userId === currentUser._id && r.reactionType === reactionType
  );
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

async function toggleReaction(confessionId, reactionType) {
  if (!currentUser) {
    showMessage('Please login first', 'error');
    return;
  }

  try {
    await API.addReaction(confessionId, reactionType);
    await loadConfessions();
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

async function editConfession(confessionId) {
  if (!currentUser) {
    showMessage('Please login first', 'error');
    return;
  }

  const confession = allConfessions.find((c) => c._id === confessionId);
  if (!confession) return;

  const newText = prompt('Enter new confession text:', confession.text);
  if (!newText || newText === confession.text) return;

  const secretCode = await showModal('Enter Secret Code', 'Enter your secret code');
  if (!secretCode) {
    showMessage('Operation cancelled', 'info');
    return;
  }

  try {
    await API.updateConfession(confessionId, newText, secretCode);
    showMessage('Confession updated successfully', 'success');
    await loadConfessions();
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

async function deleteConfession(confessionId) {
  if (!currentUser) {
    showMessage('Please login first', 'error');
    return;
  }

  if (!confirm('Are you sure you want to delete this confession?')) return;

  const secretCode = await showModal('Enter Secret Code', 'Enter your secret code to delete');
  if (!secretCode) {
    showMessage('Operation cancelled', 'info');
    return;
  }

  try {
    await API.deleteConfession(confessionId, secretCode);
    showMessage('Confession deleted successfully', 'success');
    await loadConfessions();
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

function setupEventListeners() {
  // Setup Auth Tabs
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const loginFormContainer = document.getElementById('manual-login-form');
  const signupFormContainer = document.getElementById('manual-signup-form');

  if (tabLogin && tabSignup) {
    tabLogin.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabSignup.classList.remove('active');
      loginFormContainer.classList.add('active');
      signupFormContainer.classList.remove('active');
    });

    tabSignup.addEventListener('click', () => {
      tabSignup.classList.add('active');
      tabLogin.classList.remove('active');
      signupFormContainer.classList.add('active');
      loginFormContainer.classList.remove('active');
    });
  }

  // Manual Login Submisison
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;

      try {
        const data = await API.login(email, password);
        currentUser = data.user;
        showDashboard();
        await loadConfessions();
        showMessage(data.message, 'success');
        loginForm.reset();
      } catch (error) {
        showMessage(error.message, 'error');
      }
    });
  }

  // Manual Signup Submission
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('signupName').value;
      const email = document.getElementById('signupEmail').value;
      const password = document.getElementById('signupPassword').value;

      try {
        const data = await API.register(name, email, password);
        currentUser = data.user;
        showDashboard();
        await loadConfessions();
        showMessage(data.message, 'success');
        signupForm.reset();
      } catch (error) {
        showMessage(error.message, 'error');
      }
    });
  }

  // Confession form submission
  const confessionForm = document.getElementById('confessionForm');
  if (confessionForm) {
    confessionForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!currentUser) {
        showMessage('Please login first', 'error');
        return;
      }

      const text = document.getElementById('confessionText').value;
      const secretCode = document.getElementById('secretCode').value;

      if (secretCode.length < 4) {
        showMessage('Secret code must be at least 4 characters', 'error');
        return;
      }

      try {
        await API.createConfession(text, secretCode);
        showMessage('Confession posted successfully!', 'success');
        document.getElementById('confessionForm').reset();
        await loadConfessions();
      } catch (error) {
        showMessage(error.message, 'error');
      }
    });
  }

  // Logout button
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await API.logout();
        currentUser = null;
        allConfessions = [];
        showLogin();
        initializeGoogleLogin();
        showMessage('Logged out successfully', 'success');
      } catch (error) {
        showMessage('Logout failed', 'error');
      }
    });
  }
}


// Auto-refresh confessions every 10 seconds
setInterval(() => {
  if (currentUser) {
    loadConfessions().catch((error) => {
      console.error('Auto-refresh failed:', error);
    });
  }
}, 10000);
