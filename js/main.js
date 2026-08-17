/**
 * MAIN JAVASCRIPT CONTROLLER
 * Dynamic Project Manager, Scroll Progress, Intersection Observers, and Modal Details.
 */

document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  initScrollReveal();
  initProjectFilters();
  initModalDialog();
  initAddProjectManager();
  initAddMilestoneManager();
  init3DTiltCards();
});

/* 3D TILT CARDS INTERACTION */
function init3DTiltCards() {
  const cards = document.querySelectorAll('.tilt-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      const tiltX = (y / rect.height) * -12;
      const tiltY = (x / rect.width) * 12;

      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
}

/* 1. SCROLL PROGRESS */
function initScrollProgress() {
  const progressBar = document.getElementById('scrollProgressBar');
  if (!progressBar) return;

  window.addEventListener('scroll', () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  });
}

/* 2. SCROLL REVEAL & STAT COUNTERS */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.scroll-reveal');
  const statNumbers = document.querySelectorAll('.stat-num');
  let animatedStats = false;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        
        if (entry.target.classList.contains('about-card') && !animatedStats) {
          animateStats();
          animatedStats = true;
        }

        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealElements.forEach(el => observer.observe(el));

  function animateStats() {
    statNumbers.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'), 10) || 0;
      let current = 0;
      const step = Math.max(1, Math.ceil(target / 30));
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          stat.textContent = target;
          clearInterval(timer);
        } else {
          stat.textContent = current;
        }
      }, 35);
    });
  }
}

/* 3. PROJECT FILTERING */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      const projectCards = document.querySelectorAll('.project-card');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'block';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

/* 4. MODAL DIALOG & DYNAMIC DATA */
const projectData = {};
let projectCount = 0;

function initModalDialog() {
  const modal = document.getElementById('projectModal');
  const modalContent = document.getElementById('modalContent');
  const closeBtn = document.getElementById('modalClose');

  if (!modal || !modalContent) return;

  // Event Delegation for viewing project details
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.project-card');
    if (card) {
      const id = card.getAttribute('data-id');
      const data = projectData[id];
      if (!data) return;

      modalContent.innerHTML = `
        <div style="text-align: center; margin-bottom: 1.5rem;">
          <span style="font-size: 3.5rem; display: block; margin-bottom: 0.5rem;">${data.emoji}</span>
          <span style="background: var(--accent-pink-light); color: var(--accent-pink-primary); font-weight: 800; font-size: 0.8rem; padding: 4px 14px; border-radius: var(--radius-pill); border: var(--border-dark); text-transform: uppercase;">${data.category} • ${data.year}</span>
          <h2 style="font-family: var(--font-heading); font-size: 1.8rem; margin-top: 0.75rem;">${data.title}</h2>
        </div>

        <p style="font-size: 1.05rem; color: var(--text-muted); margin-bottom: 1.5rem; line-height: 1.6;">${data.description}</p>

        <div style="margin-bottom: 1.5rem;">
          <h4 style="font-family: var(--font-heading); font-size: 1.1rem; margin-bottom: 0.75rem;">Tech Stack:</h4>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            ${data.stack.map(s => `<span style="background: var(--bg-canvas); border: var(--border-dark); padding: 4px 12px; border-radius: var(--radius-pill); font-weight: 700; font-size: 0.85rem; box-shadow: 2px 2px 0px var(--text-main);">${s}</span>`).join('')}
          </div>
        </div>

        <button onclick="document.getElementById('projectModal').classList.remove('active')" class="btn btn-primary btn-full">Close Preview</button>
      `;

      modal.classList.add('active');
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });
}

/* 5. ADD PROJECT MANAGER INTERFACE */
function initAddProjectManager() {
  const modal = document.getElementById('projectModal');
  const modalContent = document.getElementById('modalContent');
  const projectGrid = document.getElementById('projectGrid');

  document.addEventListener('click', (e) => {
    if (e.target.closest('#addProjectTrigger')) {
      if (!modal || !modalContent) return;

      modalContent.innerHTML = `
        <div style="text-align: center; margin-bottom: 1.5rem;">
          <h2 style="font-family: var(--font-heading); font-size: 1.8rem;">Add New Project</h2>
          <p style="color: var(--text-muted); font-size: 0.95rem;">Enter your project details below to display it live on your portfolio.</p>
        </div>

        <form id="newProjectForm">
          <div class="form-group">
            <label for="pTitle">Project Title</label>
            <input type="text" id="pTitle" required placeholder="e.g. Neural Image Segmentation Model">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="pCategory">Category</label>
              <select id="pCategory" required>
                <option value="ml">Machine Learning (ml)</option>
                <option value="cv" selected>Computer Vision (cv)</option>
                <option value="nlp">NLP & GenAI (nlp)</option>
                <option value="web">AI Web App (web)</option>
              </select>
            </div>

            <div class="form-group">
              <label for="pEmoji">Icon / Emoji</label>
              <input type="text" id="pEmoji" value="🚀" required placeholder="e.g. 🤖 or 🧠">
            </div>
          </div>

          <div class="form-group">
            <label for="pDesc">Short Description</label>
            <textarea id="pDesc" rows="3" required placeholder="Brief description of what your model or application accomplishes..."></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="pStack">Tech Stack (comma separated)</label>
              <input type="text" id="pStack" placeholder="e.g. Python, PyTorch, C Language" required>
            </div>
            <div class="form-group">
              <label for="pAccuracy">Model Accuracy Score (%)</label>
              <input type="number" id="pAccuracy" min="0" max="100" placeholder="e.g. 96" value="95" required>
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-full">
            <i class="fa-solid fa-plus"></i> Add Project Now
          </button>
        </form>
      `;

      modal.classList.add('active');

      const newForm = document.getElementById('newProjectForm');
      newForm.addEventListener('submit', (evt) => {
        evt.preventDefault();

        projectCount++;
        const id = `p_${projectCount}`;
        const title = document.getElementById('pTitle').value;
        const categoryVal = document.getElementById('pCategory').value;
        const categoryText = document.getElementById('pCategory').options[document.getElementById('pCategory').selectedIndex].text.split('(')[0].trim();
        const emoji = document.getElementById('pEmoji').value || '🚀';
        const desc = document.getElementById('pDesc').value;
        const stackArr = document.getElementById('pStack').value.split(',').map(s => s.trim()).filter(Boolean);
        const accuracyVal = parseInt(document.getElementById('pAccuracy').value, 10) || 95;

        // Store data
        projectData[id] = {
          title,
          category: categoryText,
          year: "2026",
          emoji,
          description: desc,
          stack: stackArr,
          accuracy: accuracyVal
        };

        // Remove placeholder card if present
        const emptyCard = projectGrid.querySelector('.empty-project-card');
        if (emptyCard) {
          emptyCard.remove();
        }

        // Render new card
        const cardHTML = document.createElement('div');
        cardHTML.className = 'project-card scroll-reveal revealed';
        cardHTML.setAttribute('data-category', categoryVal);
        cardHTML.setAttribute('data-id', id);
        cardHTML.innerHTML = `
          <div class="project-thumb thumb-${categoryVal}">
            <span class="thumb-emoji">${emoji}</span>
            <div class="thumb-badge">${categoryText}</div>
            <div class="thumb-overlay">
              <button class="view-details-btn"><i class="fa-solid fa-expand"></i> View Details</button>
            </div>
          </div>
          <div class="project-details">
            <span class="project-category">${categoryText} • 2026</span>
            <h3 class="project-title">${title}</h3>
            <p class="project-desc">${desc}</p>
          </div>
        `;

        projectGrid.appendChild(cardHTML);
        modal.classList.remove('active');

        // Dynamically update dashboard stats
        updateDynamicDashboardStats();
      });
    }
  });
}

/* DYNAMIC DASHBOARD STATS RECALCULATOR */
function updateDynamicDashboardStats() {
  const statModels = document.getElementById('statModelsTrained');
  const statAccuracy = document.getElementById('statModelAccuracy');

  const allProjects = Object.values(projectData);
  const totalModels = allProjects.length;

  if (totalModels > 0) {
    const avgAccuracy = Math.round(
      allProjects.reduce((sum, p) => sum + (p.accuracy || 95), 0) / totalModels
    );

    if (statModels) animateSingleStat(statModels, totalModels);
    if (statAccuracy) animateSingleStat(statAccuracy, avgAccuracy);
  }
}

function animateSingleStat(element, target) {
  element.setAttribute('data-target', target);
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 25));
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      element.textContent = target;
      clearInterval(timer);
    } else {
      element.textContent = current;
    }
  }, 30);
}

/* 6. ADD MILESTONE MANAGER INTERFACE */
function initAddMilestoneManager() {
  const modal = document.getElementById('projectModal');
  const modalContent = document.getElementById('modalContent');
  const timelineContainer = document.getElementById('timelineContainer');

  document.addEventListener('click', (e) => {
    if (e.target.closest('#addMilestoneTrigger')) {
      if (!modal || !modalContent) return;

      modalContent.innerHTML = `
        <div style="text-align: center; margin-bottom: 1.5rem;">
          <h2 style="font-family: var(--font-heading); font-size: 1.8rem;">Add Future Milestone</h2>
          <p style="color: var(--text-muted); font-size: 0.95rem;">Add internships, certifications, or engineering achievements to your timeline.</p>
        </div>

        <form id="newMilestoneForm">
          <div class="form-group">
            <label for="mYear">Timeline Period / Year</label>
            <input type="text" id="mYear" required placeholder="e.g. 2026 - 2027 or SUMMER 2026">
          </div>

          <div class="form-group">
            <label for="mTitle">Title / Degree / Role</label>
            <input type="text" id="mTitle" required placeholder="e.g. AI Research Intern or Deep Learning Certification">
          </div>

          <div class="form-group">
            <label for="mLocation">Institution / Organization</label>
            <input type="text" id="mLocation" required placeholder="e.g. AI Innovation Lab / Tech Company">
          </div>

          <div class="form-group">
            <label for="mDesc">Description / Key Details</label>
            <textarea id="mDesc" rows="3" required placeholder="Describe your responsibilities, key achievements, or coursework..."></textarea>
          </div>

          <button type="submit" class="btn btn-primary btn-full">
            <i class="fa-solid fa-plus"></i> Add Milestone Now
          </button>
        </form>
      `;

      modal.classList.add('active');

      const mForm = document.getElementById('newMilestoneForm');
      mForm.addEventListener('submit', (evt) => {
        evt.preventDefault();

        const year = document.getElementById('mYear').value;
        const title = document.getElementById('mTitle').value;
        const location = document.getElementById('mLocation').value;
        const desc = document.getElementById('mDesc').value;

        const milestoneHTML = document.createElement('div');
        milestoneHTML.className = 'timeline-item';
        milestoneHTML.innerHTML = `
          <div class="timeline-dot"></div>
          <div class="timeline-box">
            <span class="timeline-year">${year}</span>
            <h3>${title}</h3>
            <span class="timeline-location">${location}</span>
            <p>${desc}</p>
          </div>
        `;

        timelineContainer.appendChild(milestoneHTML);
        modal.classList.remove('active');
      });
    }
  });
}

/* 7. CONTACT FORM */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    if (!btn) return;

    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Sending...`;

    setTimeout(() => {
      btn.innerHTML = `<i class="fa-solid fa-check"></i> Message Sent Successfully!`;
      btn.style.background = '#10B981';
      form.reset();

      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;
        btn.style.background = '';
      }, 3500);
    }, 1200);
  });
}
