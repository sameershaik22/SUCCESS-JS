/* ============================================================
   SUCCESS-JS — Portfolio Filter / Search / Sort
   ============================================================ */

let allProjects = [];
let filteredProjects = [];

export async function initPortfolio() {
  try {
    const res = await fetch('/data/portfolio.json');
    allProjects = await res.json();
    filteredProjects = [...allProjects];
    renderProjects(filteredProjects);
    initFilters();
  } catch (err) {
    console.error('Failed to load portfolio data:', err);
  }
}

/* ── Render Portfolio Grid ── */
function renderProjects(projects) {
  const grid = document.getElementById('portfolio-grid');
  if (!grid) return;

  if (projects.length === 0) {
    grid.innerHTML = `
      <div class="portfolio-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <p>No projects match your search.</p>
      </div>`;
    return;
  }

  grid.innerHTML = projects.map(project => `
    <article class="portfolio-card reveal revealed" tabindex="0" aria-label="${project.name}">
      <div class="portfolio-card__image">
        <img src="/assets/images/portfolio/${project.id}.svg" 
             alt="${project.name} website screenshot"
             loading="lazy"
             onerror="this.src='data:image/svg+xml,${encodeURIComponent(generatePlaceholderSVG(project.name, project.category))}'">
        ${project.isLive ? '<span class="badge badge--live">Live</span>' : ''}
      </div>
      <div class="portfolio-card__body">
        <h3 class="portfolio-card__name">${project.name}</h3>
        <p class="portfolio-card__domain">${project.domain}</p>
        <span class="portfolio-card__category">${project.category}</span>
      </div>
    </article>
  `).join('');
}

/* ── Generate Placeholder SVG ── */
function generatePlaceholderSVG(name, category) {
  const colors = {
    'Restaurant': '#e74c3c',
    'Bar & Grill': '#e67e22',
    'Event Venue': '#9b59b6',
    'Grocery Store': '#27ae60',
    'Hotel': '#2980b9',
    'Inn / Hospitality': '#1abc9c',
    'Hospitality': '#16a085',
    'Butcher Shop': '#c0392b',
    'Food & Beverage': '#d35400',
    'Tourism / Retail': '#2ecc71',
    'Art & Shop': '#8e44ad',
    'Smoke Shop': '#7f8c8d',
    'Retail': '#3498db',
  };
  const bg = colors[category] || '#1a4fd4';
  const initials = name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200">
    <rect fill="${bg}" width="400" height="200" rx="0"/>
    <rect fill="rgba(255,255,255,0.1)" x="20" y="20" width="360" height="160" rx="8"/>
    <text x="200" y="90" text-anchor="middle" fill="rgba(255,255,255,0.9)" font-family="Inter,system-ui,sans-serif" font-size="42" font-weight="700">${initials}</text>
    <text x="200" y="130" text-anchor="middle" fill="rgba(255,255,255,0.6)" font-family="Inter,system-ui,sans-serif" font-size="14">${category}</text>
  </svg>`;
}

/* ── Filters ── */
function initFilters() {
  const categoryFilter = document.getElementById('category-filter');
  const searchInput = document.getElementById('portfolio-search');
  const sortBtn = document.getElementById('sort-toggle');

  if (categoryFilter) {
    // Populate categories
    const categories = [...new Set(allProjects.map(p => p.category))].sort();
    categories.forEach(cat => {
      const option = document.createElement('option');
      option.value = cat;
      option.textContent = cat;
      categoryFilter.appendChild(option);
    });

    categoryFilter.addEventListener('change', applyFilters);
  }

  if (searchInput) {
    searchInput.addEventListener('input', debounce(applyFilters, 300));
  }

  if (sortBtn) {
    sortBtn.dataset.direction = 'asc';
    sortBtn.addEventListener('click', () => {
      sortBtn.dataset.direction = sortBtn.dataset.direction === 'asc' ? 'desc' : 'asc';
      sortBtn.textContent = sortBtn.dataset.direction === 'asc' ? 'Sort by: A - Z' : 'Sort by: Z - A';
      applyFilters();
    });
  }
}

function applyFilters() {
  const categoryFilter = document.getElementById('category-filter');
  const searchInput = document.getElementById('portfolio-search');
  const sortBtn = document.getElementById('sort-toggle');

  let results = [...allProjects];

  // Category filter
  if (categoryFilter && categoryFilter.value) {
    results = results.filter(p => p.category === categoryFilter.value);
  }

  // Search
  if (searchInput && searchInput.value.trim()) {
    const q = searchInput.value.trim().toLowerCase();
    results = results.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.domain.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.tags && p.tags.some(t => t.toLowerCase().includes(q)))
    );
  }

  // Sort
  if (sortBtn) {
    const dir = sortBtn.dataset.direction === 'asc' ? 1 : -1;
    results.sort((a, b) => dir * a.name.localeCompare(b.name));
  }

  filteredProjects = results;
  renderProjects(filteredProjects);
}

/* ── Debounce ── */
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
