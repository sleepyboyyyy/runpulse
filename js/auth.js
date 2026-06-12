/**
 * RunPulse — Authentication Module
 * Handles sign up, sign in, sign out, session management,
 * and renders the premium dark-themed auth UI.
 */

import { supabase } from './supabase.js';

// ═══════════════════════════════════════════════════════════════════════
// AUTH FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Register a new user and create their profile.
 * @param {string} email - User email.
 * @param {string} password - User password (min 6 characters).
 * @param {string} name - User display name.
 * @returns {Promise<{ data: Object|null, error: Error|null }>}
 */
export async function signUp(email, password, name) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name },
      },
    });

    if (error) return { data: null, error };

    // Create user profile in profiles table
    if (data.user) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: data.user.id,
        email: data.user.email,
        display_name: name,
        unit_system: 'metric',
        week_start: 'monday',
        max_hr: 190,
        weight_kg: 70,
        created_at: new Date().toISOString(),
      });

      if (profileError) {
        console.warn('[RunPulse] Profile creation warning:', profileError.message);
      }
    }

    return { data, error: null };
  } catch (error) {
    console.error('[RunPulse] signUp error:', error);
    return { data: null, error };
  }
}

/**
 * Sign in with email and password.
 * @param {string} email - User email.
 * @param {string} password - User password.
 * @returns {Promise<{ data: Object|null, error: Error|null }>}
 */
export async function signIn(email, password) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return { data, error };
  } catch (error) {
    console.error('[RunPulse] signIn error:', error);
    return { data: null, error };
  }
}

/**
 * Sign out the current user.
 * @returns {Promise<{ error: Error|null }>}
 */
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    return { error };
  } catch (error) {
    console.error('[RunPulse] signOut error:', error);
    return { error };
  }
}

/**
 * Get the current auth session.
 * @returns {Promise<{ data: { session: Object|null }, error: Error|null }>}
 */
export async function getSession() {
  try {
    const { data, error } = await supabase.auth.getSession();
    return { data, error };
  } catch (error) {
    console.error('[RunPulse] getSession error:', error);
    return { data: { session: null }, error };
  }
}

/**
 * Listen to auth state changes (sign in, sign out, token refresh).
 * @param {function(string, Object): void} callback - Receives (event, session).
 * @returns {{ data: { subscription: Object } }}
 */
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
}

// ═══════════════════════════════════════════════════════════════════════
// AUTH UI RENDERER
// ═══════════════════════════════════════════════════════════════════════

/**
 * Render the login/register page inside #auth-container.
 * Premium dark-themed tabbed interface with glassmorphism card.
 */
export function renderAuthPage() {
  const container = document.getElementById('auth-container');
  if (!container) return;

  container.innerHTML = `
    <div class="auth-page">
      <!-- Background Effects -->
      <div class="auth-page__bg">
        <div class="auth-page__orb auth-page__orb--1"></div>
        <div class="auth-page__orb auth-page__orb--2"></div>
        <div class="auth-page__orb auth-page__orb--3"></div>
      </div>

      <div class="auth-card">
        <!-- Logo -->
        <div class="auth-card__header">
          <div class="auth-card__logo">
            <svg width="48" height="48" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" stroke="url(#auth-logo-grad)" stroke-width="2.5" fill="none"/>
              <path d="M10 20 L14 12 L18 17 L22 10" stroke="url(#auth-logo-grad)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
              <defs>
                <linearGradient id="auth-logo-grad" x1="0" y1="0" x2="32" y2="32">
                  <stop offset="0%" stop-color="#06D6A0"/>
                  <stop offset="100%" stop-color="#118AB2"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1 class="auth-card__title">RunPulse</h1>
          <p class="auth-card__subtitle">Your premium running dashboard</p>
        </div>

        <!-- Tabs -->
        <div class="auth-tabs">
          <button id="auth-tab-login" class="auth-tabs__tab active" type="button" data-tab="login">Login</button>
          <button id="auth-tab-register" class="auth-tabs__tab" type="button" data-tab="register">Register</button>
          <div class="auth-tabs__indicator"></div>
        </div>

        <!-- Error Message -->
        <div id="auth-error" class="auth-error" style="display:none;"></div>

        <!-- Login Form -->
        <form id="auth-login-form" class="auth-form" autocomplete="on">
          <div class="auth-form__group">
            <label for="login-email" class="auth-form__label">Email</label>
            <input
              type="email"
              id="login-email"
              class="auth-form__input"
              placeholder="runner@example.com"
              autocomplete="email"
              required
            />
          </div>
          <div class="auth-form__group">
            <label for="login-password" class="auth-form__label">Password</label>
            <input
              type="password"
              id="login-password"
              class="auth-form__input"
              placeholder="••••••••"
              autocomplete="current-password"
              required
            />
          </div>
          <button id="login-submit-btn" type="submit" class="auth-form__submit">
            <span class="auth-form__submit-text">Sign In</span>
            <span class="auth-form__submit-loader" style="display:none;">
              <svg class="spinner" viewBox="0 0 24 24" width="20" height="20">
                <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="31.4" stroke-linecap="round">
                  <animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="0.8s" repeatCount="indefinite"/>
                </circle>
              </svg>
            </span>
          </button>
        </form>

        <!-- Register Form -->
        <form id="auth-register-form" class="auth-form" style="display:none;" autocomplete="on">
          <div class="auth-form__group">
            <label for="register-name" class="auth-form__label">Display Name</label>
            <input
              type="text"
              id="register-name"
              class="auth-form__input"
              placeholder="Your name"
              autocomplete="name"
              required
            />
          </div>
          <div class="auth-form__group">
            <label for="register-email" class="auth-form__label">Email</label>
            <input
              type="email"
              id="register-email"
              class="auth-form__input"
              placeholder="runner@example.com"
              autocomplete="email"
              required
            />
          </div>
          <div class="auth-form__group">
            <label for="register-password" class="auth-form__label">Password</label>
            <input
              type="password"
              id="register-password"
              class="auth-form__input"
              placeholder="Min. 6 characters"
              autocomplete="new-password"
              minlength="6"
              required
            />
          </div>
          <button id="register-submit-btn" type="submit" class="auth-form__submit">
            <span class="auth-form__submit-text">Create Account</span>
            <span class="auth-form__submit-loader" style="display:none;">
              <svg class="spinner" viewBox="0 0 24 24" width="20" height="20">
                <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="31.4" stroke-linecap="round">
                  <animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="0.8s" repeatCount="indefinite"/>
                </circle>
              </svg>
            </span>
          </button>
        </form>
      </div>
    </div>
  `;

  bindAuthEvents();
}

/**
 * Bind all event listeners for the auth UI.
 * @private
 */
function bindAuthEvents() {
  // Tab switching
  const loginTab = document.getElementById('auth-tab-login');
  const registerTab = document.getElementById('auth-tab-register');
  const loginForm = document.getElementById('auth-login-form');
  const registerForm = document.getElementById('auth-register-form');
  const indicator = document.querySelector('.auth-tabs__indicator');

  if (loginTab && registerTab) {
    loginTab.addEventListener('click', () => {
      loginTab.classList.add('active');
      registerTab.classList.remove('active');
      if (loginForm) loginForm.style.display = '';
      if (registerForm) registerForm.style.display = 'none';
      if (indicator) indicator.style.transform = 'translateX(0)';
      hideAuthError();
    });

    registerTab.addEventListener('click', () => {
      registerTab.classList.add('active');
      loginTab.classList.remove('active');
      if (registerForm) registerForm.style.display = '';
      if (loginForm) loginForm.style.display = 'none';
      if (indicator) indicator.style.transform = 'translateX(100%)';
      hideAuthError();
    });
  }

  // Login form submission
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email')?.value.trim();
      const password = document.getElementById('login-password')?.value;

      if (!email || !password) {
        showAuthError('Please fill in all fields.');
        return;
      }

      setSubmitLoading('login-submit-btn', true);
      hideAuthError();

      const { error } = await signIn(email, password);

      setSubmitLoading('login-submit-btn', false);

      if (error) {
        showAuthError(error.message || 'Invalid email or password.');
      }
      // On success, the auth state change listener in main.js handles the transition
    });
  }

  // Register form submission
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('register-name')?.value.trim();
      const email = document.getElementById('register-email')?.value.trim();
      const password = document.getElementById('register-password')?.value;

      if (!name || !email || !password) {
        showAuthError('Please fill in all fields.');
        return;
      }

      if (password.length < 6) {
        showAuthError('Password must be at least 6 characters.');
        return;
      }

      setSubmitLoading('register-submit-btn', true);
      hideAuthError();

      const { error } = await signUp(email, password, name);

      setSubmitLoading('register-submit-btn', false);

      if (error) {
        showAuthError(error.message || 'Registration failed. Please try again.');
      }
      // On success, the auth state change listener in main.js handles the transition
    });
  }
}

/**
 * Display an error message on the auth form.
 * @param {string} message - Error message text.
 * @private
 */
function showAuthError(message) {
  const errorEl = document.getElementById('auth-error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }
}

/**
 * Hide the auth error message.
 * @private
 */
function hideAuthError() {
  const errorEl = document.getElementById('auth-error');
  if (errorEl) {
    errorEl.style.display = 'none';
    errorEl.textContent = '';
  }
}

/**
 * Toggle loading state on a submit button.
 * @param {string} buttonId - Button element ID.
 * @param {boolean} loading - Whether loading is active.
 * @private
 */
function setSubmitLoading(buttonId, loading) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;

  const textEl = btn.querySelector('.auth-form__submit-text');
  const loaderEl = btn.querySelector('.auth-form__submit-loader');

  btn.disabled = loading;

  if (textEl) textEl.style.display = loading ? 'none' : '';
  if (loaderEl) loaderEl.style.display = loading ? 'inline-flex' : 'none';
}
