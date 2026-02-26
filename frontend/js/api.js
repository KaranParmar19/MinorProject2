// API Handler
const API = {
  // Auth endpoints
  register: async (name, email, password) => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ name, email, password }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Registration failed');
      }
      return await response.json();
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  },

  login: async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }
      return await response.json();
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  },

  checkAuth: async () => {
    try {
      const response = await fetch(`${API_URL}/auth/user`, {
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
        },
      });
      if (response.ok) {
        return await response.json();
      }
      if (response.status === 401) {
        console.log('User not authenticated');
        return null;
      }
      console.error('Auth check failed with status:', response.status);
      return null;
    } catch (error) {
      console.error('Auth check failed:', error);
      console.error('Make sure backend is running at:', API_URL);
      return null;
    }
  },

  logout: async () => {
    try {
      const response = await fetch(`${API_URL}/auth/logout`, {
        credentials: 'include',
      });
      return await response.json();
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  },

  // Confession endpoints
  createConfession: async (text, secretCode) => {
    try {
      const response = await fetch(`${API_URL}/api/confessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ text, secretCode }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
      return await response.json();
    } catch (error) {
      console.error('Create confession failed:', error);
      throw error;
    }
  },

  getConfessions: async () => {
    try {
      const response = await fetch(`${API_URL}/api/confessions`, {
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch confessions');
      }
      return await response.json();
    } catch (error) {
      console.error('Get confessions failed:', error);
      throw error;
    }
  },

  updateConfession: async (id, text, secretCode) => {
    try {
      const response = await fetch(`${API_URL}/api/confessions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ text, secretCode }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
      return await response.json();
    } catch (error) {
      console.error('Update confession failed:', error);
      throw error;
    }
  },

  deleteConfession: async (id, secretCode) => {
    try {
      const response = await fetch(`${API_URL}/api/confessions/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ secretCode }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
      return await response.json();
    } catch (error) {
      console.error('Delete confession failed:', error);
      throw error;
    }
  },

  addReaction: async (id, reactionType) => {
    try {
      const response = await fetch(`${API_URL}/api/confessions/${id}/react`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ reactionType }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
      return await response.json();
    } catch (error) {
      console.error('Add reaction failed:', error);
      throw error;
    }
  },
};

// UI Helper Functions
function showMessage(message, type = 'info') {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;
  messageDiv.textContent = message;

  const container = document.querySelector('.container');
  container.insertBefore(messageDiv, container.firstChild);

  setTimeout(() => {
    messageDiv.remove();
  }, 5000);
}

function showModal(title, placeholderText) {
  return new Promise((resolve) => {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <h3>${title}</h3>
        <input type="password" placeholder="${placeholderText}" id="modal-input" />
        <div class="modal-buttons">
          <button class="btn btn-secondary" id="modal-cancel">Cancel</button>
          <button class="btn btn-primary" id="modal-submit">Confirm</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const input = modal.querySelector('#modal-input');
    const submitBtn = modal.querySelector('#modal-submit');
    const cancelBtn = modal.querySelector('#modal-cancel');

    const cleanup = () => modal.remove();

    submitBtn.addEventListener('click', () => {
      resolve(input.value);
      cleanup();
    });

    cancelBtn.addEventListener('click', () => {
      resolve(null);
      cleanup();
    });

    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        resolve(input.value);
        cleanup();
      }
    });

    input.focus();
  });
}
