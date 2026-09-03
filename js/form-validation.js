/* ============================================================
   SUCCESS-JS — Form Validation
   ============================================================ */

export function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  // Track submissions for rate limiting
  let lastSubmitTime = 0;
  const SUBMIT_COOLDOWN = 30000; // 30 seconds

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Rate limiting
    const now = Date.now();
    if (now - lastSubmitTime < SUBMIT_COOLDOWN) {
      showFormMessage('Please wait before submitting again.', 'error');
      return;
    }

    // Honeypot check
    const hp = form.querySelector('[name="website_url"]');
    if (hp && hp.value) {
      // Bot detected — silently "succeed"
      showSuccessState();
      return;
    }

    // Validate
    const isValid = validateForm(form);
    if (!isValid) return;

    // Collect data
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    data.timestamp = new Date().toISOString();
    data.sourcePage = window.location.pathname;

    // Remove honeypot from data
    delete data.website_url;

    // Simulate submission (replace with real endpoint)
    try {
      showLoadingState(form);
      
      // Simulated API call — replace with real form endpoint
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      lastSubmitTime = now;
      showSuccessState();
      form.reset();
      
      console.log('Lead captured:', data);
    } catch (err) {
      showFormMessage('Something went wrong. Please try again or email us directly.', 'error');
      resetSubmitButton(form);
    }
  });

  // Real-time validation on blur
  form.querySelectorAll('[required]').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) {
        validateField(field);
      }
    });
  });
}

/* ── Validate Entire Form ── */
function validateForm(form) {
  let isValid = true;
  const requiredFields = form.querySelectorAll('[required]');
  
  requiredFields.forEach(field => {
    if (!validateField(field)) {
      isValid = false;
    }
  });

  // Focus first error
  if (!isValid) {
    const firstError = form.querySelector('.error');
    if (firstError) firstError.focus();
  }

  return isValid;
}

/* ── Validate Single Field ── */
function validateField(field) {
  const errorEl = field.parentElement.querySelector('.form-error');
  let isValid = true;
  let message = '';

  // Remove previous error
  field.classList.remove('error');
  if (errorEl) errorEl.classList.remove('visible');

  // Required check
  if (field.hasAttribute('required') && !field.value.trim()) {
    isValid = false;
    message = 'This field is required.';
  }

  // Email check
  if (isValid && field.type === 'email' && field.value.trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(field.value.trim())) {
      isValid = false;
      message = 'Please enter a valid email address.';
    }
  }

  // Phone check  
  if (isValid && field.name === 'phone' && field.value.trim()) {
    const phoneRegex = /^[+]?[\d\s\-().]{7,20}$/;
    if (!phoneRegex.test(field.value.trim())) {
      isValid = false;
      message = 'Please enter a valid phone number.';
    }
  }

  // Show error
  if (!isValid) {
    field.classList.add('error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
  }

  return isValid;
}

/* ── UI State Helpers ── */
function showLoadingState(form) {
  const btn = form.querySelector('[type="submit"]');
  if (btn) {
    btn.disabled = true;
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = `
      <svg class="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20"/>
      </svg>
      Sending...`;
  }
}

function resetSubmitButton(form) {
  const btn = form.querySelector('[type="submit"]');
  if (btn) {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalText || 'Send Message →';
  }
}

function showSuccessState() {
  const formEl = document.getElementById('contact-form');
  const successEl = document.getElementById('form-success');
  if (formEl) formEl.style.display = 'none';
  if (successEl) successEl.classList.add('visible');
}

function showFormMessage(message, type) {
  // Create temporary toast
  const toast = document.createElement('div');
  toast.className = `form-toast form-toast--${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; bottom: 24px; right: 24px; 
    padding: 16px 24px; border-radius: 12px; 
    font-size: 14px; font-weight: 500; z-index: 9999;
    background: ${type === 'error' ? '#e74c3c' : '#27ae60'}; 
    color: white; box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    animation: slideInToast 0.3s ease;
  `;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

/* ── FAQ Accordion ── */
export function initAccordion() {
  const items = document.querySelectorAll('.accordion-item');
  items.forEach(item => {
    const header = item.querySelector('.accordion-header');
    if (!header) return;
    
    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all
      items.forEach(i => i.classList.remove('active'));
      
      // Open clicked (if was closed)
      if (!isActive) {
        item.classList.add('active');
      }
    });

    // Keyboard support
    header.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        header.click();
      }
    });
  });
}
