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
        <img src="/assets/images/portfolio/${project.id}.jpg" 
             alt="${project.name} website mockup preview"
             loading="lazy"
             onerror="this.onerror=null; this.src='/assets/images/portfolio/${project.id}.svg';">
        ${project.isLive ? '<span class="badge badge--live" style="position:absolute; top:12px; left:12px; z-index:2; padding:6px 14px; font-size:0.8rem;">Live</span>' : ''}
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
    'Restaurant': '#4a1525',
    'Bar & Grill': '#0a3a24',
    'Event Venue': '#1c2541',
    'Grocery Store': '#064e3b',
    'Hotel': '#1e3a8a',
    'Inn / Hospitality': '#3f2e1e',
    'Hospitality': '#18181b',
    'Butcher Shop': '#450a0a',
    'Food & Beverage': '#2d1b14',
    'Tourism / Retail': '#143b2b',
    'Art & Shop': '#4c1d95',
    'Smoke Shop': '#111827',
    'Retail': '#1e3a8a',
  };
  const bg = colors[category] || '#0f172a';
  
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380" width="600" height="380">
    <rect width="600" height="380" rx="12" fill="#0f172a"/>
    <rect width="600" height="32" rx="12" fill="#1e293b"/>
    <rect y="20" width="600" height="12" fill="#1e293b"/>
    <circle cx="20" cy="16" r="5" fill="#ef4444"/>
    <circle cx="36" cy="16" r="5" fill="#f59e0b"/>
    <circle cx="52" cy="16" r="5" fill="#10b981"/>
    <rect x="80" y="7" width="340" height="18" rx="9" fill="#0f172a" opacity="0.6"/>
    <text x="95" y="20" font-family="sans-serif" font-size="11" fill="#94a3b8">https://${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com</text>
    <g transform="translate(0, 32)">
      <rect width="600" height="348" fill="${bg}"/>
      <text x="300" y="150" font-family="sans-serif" font-size="26" font-weight="bold" fill="#ffffff" text-anchor="middle">${name}</text>
      <text x="300" y="185" font-family="sans-serif" font-size="14" fill="rgba(255,255,255,0.8)" text-anchor="middle">${category} • Live Website</text>
    </g>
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
