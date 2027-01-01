(function () {
  const THEME_KEY = 'hci_theme';
  const DONE_KEY = 'hci_done_lectures';

  function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️ فاتح' : '🌙 داكن';
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    applyTheme(saved);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
      });
    }
  }

  function getDoneMap() {
    try {
      return JSON.parse(localStorage.getItem(DONE_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function setLectureDone(lecId, isDone) {
    const map = getDoneMap();
    if (isDone) {
      map[lecId] = true;
    } else {
      delete map[lecId];
    }
    localStorage.setItem(DONE_KEY, JSON.stringify(map));
    updateProgressUI();
  }

  function updateProgressUI() {
    const map = getDoneMap();
    document.querySelectorAll('[data-lec-done]').forEach((cb) => {
      const id = cb.getAttribute('data-lec-done');
      cb.checked = !!map[id];
      const card = cb.closest('[data-lec-card]');
      if (card) {
        card.classList.toggle('ring-2', !!map[id]);
        card.classList.toggle('ring-emerald-500', !!map[id]);
      }
    });
    const count = Object.keys(map).filter((k) => map[k]).length;
    const counter = document.getElementById('done-counter');
    if (counter) {
      counter.textContent = `${count} / 9 محاضرات مكتملة`;
    }
    const heroCounter = document.getElementById('done-counter-hero');
    if (heroCounter) {
      heroCounter.textContent = `${count} / 9 Done`;
    }
    const bar = document.getElementById('done-progress-bar');
    if (bar) {
      bar.style.width = `${Math.round((count / 9) * 100)}%`;
    }
  }

  function initCheckboxes() {
    document.querySelectorAll('[data-lec-done]').forEach((cb) => {
      cb.addEventListener('change', (e) => {
        setLectureDone(cb.getAttribute('data-lec-done'), e.target.checked);
      });
    });
    updateProgressUI();
  }

  function initAnswerToggles() {
    document.querySelectorAll('[data-toggle-answer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-toggle-answer');
        const box = document.getElementById(targetId);
        if (!box) return;
        const isOpen = box.classList.toggle('open');
        btn.textContent = isOpen ? 'إخفاء الإجابة' : 'إظهار الإجابة';
      });
    });

    const toggleAllBtn = document.getElementById('toggle-all-answers');
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', () => {
        const boxes = document.querySelectorAll('.hidden-answer');
        const anyClosed = Array.from(boxes).some((b) => !b.classList.contains('open'));
        boxes.forEach((b) => b.classList.toggle('open', anyClosed));
        document.querySelectorAll('[data-toggle-answer]').forEach((btn) => {
          btn.textContent = anyClosed ? 'إخفاء الإجابة' : 'إظهار الإجابة';
        });
        toggleAllBtn.textContent = anyClosed ? 'إخفاء كل الإجابات (20)' : 'إظهار كل الإجابات (20)';
      });
    }
  }

  function initLightbox() {
    const modal = document.getElementById('img-lightbox');
    const modalImg = document.getElementById('lightbox-img');
    const modalCap = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('lightbox-close');
    if (!modal || !modalImg) return;

    document.querySelectorAll('.diagram-frame img, [data-zoomable]').forEach((img) => {
      img.addEventListener('click', () => {
        modalImg.src = img.src;
        modalImg.alt = img.alt || '';
        if (modalCap) modalCap.textContent = img.getAttribute('data-caption') || img.alt || '';
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      });
    });

    function closeModal() {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      modalImg.src = '';
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
    });
  }

  function initSearch() {
    const input = document.getElementById('site-search');
    const panel = document.getElementById('search-results-panel');
    const list = document.getElementById('search-results-list');
    if (!input || !panel || !list) return;

    const index = window.HCI_SEARCH_INDEX || [];

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) {
        panel.classList.add('hidden');
        list.innerHTML = '';
        return;
      }
      const matches = index
        .filter((item) =>
          (item.title + ' ' + item.keywords + ' ' + item.snippet).toLowerCase().includes(q)
        )
        .slice(0, 12);

      if (matches.length === 0) {
        list.innerHTML = '<div class="p-3 text-sm text-slate-500 dark:text-slate-400">لا توجد نتائج مطابقة.</div>';
      } else {
        list.innerHTML = matches
          .map(
            (m) => `
          <a href="${m.url}" class="block p-3 hover:bg-slate-100 dark:hover:bg-slate-700 border-b border-slate-100 dark:border-slate-700 last:border-0">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-sm text-indigo-700 dark:text-indigo-300">${m.title}</span>
              <span class="text-xs px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200">${m.source}</span>
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">${m.snippet}</p>
          </a>`
          )
          .join('');
      }
      panel.classList.remove('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!panel.contains(e.target) && e.target !== input) {
        panel.classList.add('hidden');
      }
    });
  }

  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (btn && menu) {
      btn.addEventListener('click', () => {
        menu.classList.toggle('hidden');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initCheckboxes();
    initAnswerToggles();
    initLightbox();
    initSearch();
    initMobileMenu();
  });
})();
