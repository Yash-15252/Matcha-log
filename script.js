// Matcha Log - Enhanced Script
// Added: matchaTypes dropdown data, info slider (auto/manual), stats (avg/best), top-rated highlight

class MatchaLog {
  constructor() {
    // Popular matcha types for dropdown
    this.matchaTypes = [
      'Ippodo Ummon-no-mukashi',
      'Ippodo Momoko',
      'Marukyu Koyamaen Aoarashi',
      'Marukyu Koyamaen Hatsuzuki',
      'Aiya Ummon',
      'Aiya Yukatare',
      'Encha Ceremonial',
      'Matcha Kari Premium',
      'Uji Hachijuhachi',
      'Saizen-no-mukashi',
      'Horai Ceremonial',
      'My Japanese Green Tea Supreme',
      'Custom Thin Blend',
      'Practice Usucha',
      'Culinary Grade',
      'Other...'
    ];

    this.tins = JSON.parse(localStorage.getItem('matchaTins')) || [];
    this.currentSort = 'rating-desc'; // Default to rating high
    this.currentSlide = 0;
    this.slideInterval = null;
    this.init();
  }

  init() {
    this.populateMatchaTypes();
    this.initSlider();
    this.bindEvents();
    this.render();
  }

  populateMatchaTypes() {
    const datalist = document.getElementById('matchaTypes');
    datalist.innerHTML = this.matchaTypes.map(type => `<option value="${type}">`).join('');
  }

  initSlider() {
    const dots = document.querySelectorAll('.dot');
    const slides = document.querySelectorAll('.slide');

    // Dot navigation
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => this.goToSlide(index));
    });

    // Auto slide every 5s
    this.slideInterval = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  goToSlide(slideIndex) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    
    slides[this.currentSlide].classList.remove('active');
    dots[this.currentSlide].classList.remove('active');

    this.currentSlide = slideIndex;
    slides[slideIndex].classList.add('active');
    dots[slideIndex].classList.add('active');
  }

  nextSlide() {
    this.goToSlide((this.currentSlide + 1) % 4);
  }

  bindEvents() {
    const addForm = document.getElementById('addForm');
    const ratingSlider = document.getElementById('rating');
    const ratingValue = document.getElementById('ratingValue');
    const sortBtns = document.querySelectorAll('[data-sort]');

    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.addTin();
    });

    ratingSlider.addEventListener('input', () => {
      ratingValue.textContent = ratingSlider.value;
    });

    sortBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.currentSort = btn.dataset.sort;
        this.sortTins();
        this.render();
      });
    });
  }

  addTin() {
    const nameInput = document.getElementById('tinName');
    const ratingSlider = document.getElementById('rating');
    
    const name = nameInput.value.trim();
    const rating = parseInt(ratingSlider.value);

    if (!name) return;

    const tin = {
      id: Date.now(),
      name,
      rating,
      added: new Date().toISOString()
    };

    this.tins.unshift(tin);
    this.save();
    nameInput.value = '';
    ratingSlider.value = 5;
    document.getElementById('ratingValue').textContent = '5';
    this.render();
  }

  deleteTin(id) {
    this.tins = this.tins.filter(tin => tin.id !== id);
    this.save();
    this.render();
  }

  editTin(id) {
    const tin = this.tins.find(t => t.id === id);
    if (!tin) return;

    // Enhanced edit with dropdown options
    const currentTypes = this.matchaTypes.join(', ');
    const newName = prompt(`Edit name (suggestions: ${currentTypes.slice(0, 50)}...):\nCurrent: ${tin.name}`, tin.name);
    if (newName !== null && newName.trim()) {
      tin.name = newName.trim();
      this.save();
      this.render();
    }
  }

  sortTins() {
    const sorts = {
      'name-asc': (a, b) => a.name.localeCompare(b.name),
      'name-desc': (a, b) => b.name.localeCompare(a.name),
      'rating-desc': (a, b) => b.rating - a.rating,
      'rating-asc': (a, b) => a.rating - b.rating
    };

    this.tins.sort(sorts[this.currentSort]);
  }

  calculateStats() {
    if (this.tins.length === 0) return { avg: 0, best: '-' };

    const avg = (this.tins.reduce((sum, tin) => sum + tin.rating, 0) / this.tins.length).toFixed(1);
    const bestTin = this.tins.reduce((best, tin) => tin.rating > best.rating ? tin : best);
    return { avg, best: bestTin.name };
  }

  render() {
    const list = document.getElementById('tinList');
    const count = document.getElementById('tinCount');
    const emptyState = document.getElementById('emptyState');
    const avgEl = document.getElementById('avgRating');
    const bestEl = document.getElementById('bestTin');

    this.sortTins();

    const stats = this.calculateStats();
    avgEl.textContent = stats.avg;
    bestEl.textContent = stats.best;

    count.textContent = this.tins.length;

    if (this.tins.length === 0) {
      list.style.display = 'none';
      emptyState.style.display = 'block';
      return;
    }

    emptyState.style.display = 'none';
    list.style.display = 'grid';

    const sortedTins = [...this.tins]; // Copy for highlighting
    const topRated = sortedTins[0];

    list.innerHTML = this.tins.map((tin, index) => {
      const stars = '⭐'.repeat(tin.rating);
      const isTop = tin.id === topRated.id;
      return `
        <li class="tin-item ${isTop ? 'top-rated' : ''}" style="animation-delay: ${index * 0.1}s">
          <div class="tin-name">${this.escapeHtml(tin.name)}</div>
          <div class="tin-rating">${stars} ${tin.rating}/5</div>
          <div class="tin-actions">
            <button class="btn btn-small btn-edit" onclick="app.editTin(${tin.id})">Edit</button>
            <button class="btn btn-small btn-delete" onclick="app.deleteTin(${tin.id})">Delete</button>
          </div>
        </li>
      `;
    }).join('');

    // Trigger animations
    requestAnimationFrame(() => {
      document.querySelectorAll('.tin-item').forEach(item => {
        item.classList.add('animate-in');
      });
    });
  }

  save() {
    localStorage.setItem('matchaTins', JSON.stringify(this.tins));
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Global app reference for onclick handlers
const app = new MatchaLog();

