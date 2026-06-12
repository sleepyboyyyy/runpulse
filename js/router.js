/**
 * RunPulse — SPA Router
 * Hash-based client-side routing with page transition animations.
 */

/** @type {Object<string, function(): Promise<void>>} */
const pageRenderers = {};

/** @type {string} */
let currentPage = 'dashboard';

/** @type {boolean} */
let isTransitioning = false;

/**
 * Valid route-to-page mappings.
 * Hash fragments map to internal page identifiers.
 */
const ROUTES = {
  '#dashboard': 'dashboard',
  '#training': 'training',
  '#heart-rate': 'heart-rate',
  '#progress': 'progress',
  '#sleep': 'sleep',
  '#stress': 'stress',
  '#goals': 'goals',
  '#story': 'story',
  '#settings': 'settings',
};

const DEFAULT_ROUTE = 'dashboard';

/**
 * Register a page renderer function for a route.
 * @param {string} page - Page identifier (e.g., 'dashboard').
 * @param {function(): Promise<void>} renderer - Async function that renders the page.
 */
export function registerPage(page, renderer) {
  pageRenderers[page] = renderer;
}

/**
 * Navigate to a page by updating the hash.
 * @param {string} page - Page identifier or hash (e.g., 'dashboard' or '#dashboard').
 */
export function navigate(page) {
  const clean = page.startsWith('#') ? page : `#${page}`;
  if (window.location.hash !== clean) {
    window.location.hash = clean;
  } else {
    // Same hash — manually trigger render
    handleRouteChange();
  }
}

/**
 * Get the current active page identifier.
 * @returns {string} Current page name.
 */
export function getCurrentPage() {
  return currentPage;
}

/**
 * Apply a fade-in transition animation to the main content area.
 * @param {HTMLElement} container - The container element to animate.
 * @returns {Promise<void>}
 */
function fadeIn(container) {
  return new Promise((resolve) => {
    container.style.opacity = '0';
    container.style.transform = 'translateY(8px)';
    container.style.transition = 'opacity 0.3s ease, transform 0.3s ease';

    // Force reflow to reset animation
    void container.offsetHeight;

    container.style.opacity = '1';
    container.style.transform = 'translateY(0)';

    const onEnd = () => {
      container.removeEventListener('transitionend', onEnd);
      container.style.transition = '';
      container.style.transform = '';
      resolve();
    };

    container.addEventListener('transitionend', onEnd, { once: true });

    // Fallback timeout in case transitionend doesn't fire
    setTimeout(resolve, 350);
  });
}

/**
 * Handle hash route changes and render the corresponding page.
 */
async function handleRouteChange() {
  if (isTransitioning) return;
  isTransitioning = true;

  const hash = window.location.hash || '#dashboard';
  const page = ROUTES[hash] || DEFAULT_ROUTE;

  // Correct hash if unrecognized
  if (!ROUTES[hash] && hash !== `#${DEFAULT_ROUTE}`) {
    window.location.hash = `#${DEFAULT_ROUTE}`;
    isTransitioning = false;
    return;
  }

  currentPage = page;

  // Update active state in sidebar
  const sidebarLinks = document.querySelectorAll('.sidebar__nav-item');
  sidebarLinks.forEach((link) => {
    link.classList.toggle('active', link.dataset.page === page);
  });

  // Update active state in bottom nav
  const bottomNavItems = document.querySelectorAll('.bottom-nav__item');
  bottomNavItems.forEach((item) => {
    // Map 'more' to the settings page
    const itemPage = item.dataset.page === 'more' ? 'settings' : item.dataset.page;
    item.classList.toggle('active', itemPage === page);
  });

  // Render page content
  const mainContent = document.getElementById('main-content');
  if (mainContent && pageRenderers[page]) {
    try {
      // Fade out first (quick)
      mainContent.style.opacity = '0';
      mainContent.style.transform = 'translateY(8px)';

      await new Promise((r) => setTimeout(r, 150));

      // Clear and render new content
      mainContent.innerHTML = '';
      await pageRenderers[page](mainContent);

      // Fade in
      await fadeIn(mainContent);
    } catch (error) {
      console.error(`[RunPulse] Error rendering page "${page}":`, error);
      mainContent.innerHTML = `
        <div class="page-error">
          <h2>Something went wrong</h2>
          <p>Unable to load the ${page} page. Please try again.</p>
          <button onclick="location.reload()" class="btn btn--primary">Reload</button>
        </div>
      `;
      mainContent.style.opacity = '1';
      mainContent.style.transform = '';
    }
  } else if (mainContent) {
    mainContent.innerHTML = `
      <div class="page-error">
        <h2>Page not found</h2>
        <p>The page "${page}" doesn't exist.</p>
        <a href="#dashboard" class="btn btn--primary">Go to Dashboard</a>
      </div>
    `;
    mainContent.style.opacity = '1';
    mainContent.style.transform = '';
  }

  isTransitioning = false;
}

/**
 * Initialize the router: bind hashchange listener and navigate to the current or default route.
 */
export function initRouter() {
  window.addEventListener('hashchange', handleRouteChange);

  // Set default hash if none
  if (!window.location.hash) {
    window.location.hash = '#dashboard';
  } else {
    handleRouteChange();
  }
}
