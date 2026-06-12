/**
 * main.js — RunPulse application entry point & auth gate
 */
import { initNavbar } from './components/navbar.js';
import { registerPage, initRouter } from './router.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderTrainingLog } from './pages/trainingLog.js';
import { renderHeartRate } from './pages/heartRate.js';
import { renderProgress } from './pages/progress.js';
import { renderSleep } from './pages/sleep.js';
import { renderStress } from './pages/stress.js';
import { renderGoals } from './pages/goals.js';
import { renderStoryCard } from './pages/storyCard.js';
import { renderSettings } from './pages/settings.js';

import { getSession, onAuthStateChange, renderAuthPage } from './auth.js';
import { showToast } from './components/toast.js';

// Register all pages
registerPage('dashboard', renderDashboard);
registerPage('training', renderTrainingLog);
registerPage('heart-rate', renderHeartRate);
registerPage('progress', renderProgress);
registerPage('sleep', renderSleep);
registerPage('stress', renderStress);
registerPage('goals', renderGoals);
registerPage('story', renderStoryCard);
registerPage('settings', renderSettings);

// Helpers to toggle containers
function showApp() {
  const authContainer = document.getElementById('auth-container');
  const appContainer = document.getElementById('app-container');
  const fabContainer = document.getElementById('fab-container');
  if (authContainer) authContainer.style.display = 'none';
  if (appContainer) appContainer.style.display = 'grid'; // matches sidebar layout grid
  if (fabContainer) fabContainer.style.display = 'block';
}

function showAuth() {
  const authContainer = document.getElementById('auth-container');
  const appContainer = document.getElementById('app-container');
  const fabContainer = document.getElementById('fab-container');
  if (appContainer) appContainer.style.display = 'none';
  if (fabContainer) fabContainer.style.display = 'none';
  if (authContainer) {
    authContainer.style.display = 'block';
    renderAuthPage();
  }
}

// Detect if Supabase is properly configured
const isSupabaseConfigured = import.meta.env.VITE_SUPABASE_URL &&
                             !import.meta.env.VITE_SUPABASE_URL.includes('placeholder') &&
                             import.meta.env.VITE_SUPABASE_ANON_KEY &&
                             import.meta.env.VITE_SUPABASE_ANON_KEY !== 'placeholder-key';

// Boot
document.addEventListener('DOMContentLoaded', async () => {
  if (!isSupabaseConfigured) {
    console.log('[RunPulse] Running in Demo Mode (Supabase not configured).');
    showApp();
    initNavbar();
    initRouter();

    // In demo mode, show notice if user tries to log out
    const logoutBtn = document.getElementById('sidebar-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        showToast({ message: 'Log out is disabled in Demo Mode. Connect Supabase to enable real auth.', type: 'info' });
      });
    }
  } else {
    console.log('[RunPulse] Running in Authenticated Mode.');
    const { data: { session } } = await getSession();
    
    if (session) {
      showApp();
      initNavbar();
      initRouter();
    } else {
      showAuth();
    }

    // Set up logout button handler
    const logoutBtn = document.getElementById('sidebar-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        const { signOut } = await import('./auth.js');
        await signOut();
      });
    }

    // Handle authentication state changes
    onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        showApp();
        initNavbar();
        initRouter();
      } else if (event === 'SIGNED_OUT') {
        window.location.reload();
      }
    });
  }
});
