(function () {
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

  function initMcqQuiz() {
    const groups = document.querySelectorAll('[data-mcq-group]');
    if (!groups.length) return;

    const scoreEl = document.getElementById('quiz-score-badge');
    const resetBtn = document.getElementById('reset-quiz-btn');

    function updateScore() {
      if (!scoreEl) return;
      const total = groups.length;
      let answered = 0;
      let correct = 0;
      groups.forEach((g) => {
        const state = g.getAttribute('data-state');
        if (state) {
          answered += 1;
          if (state === 'correct') correct += 1;
        }
      });
      scoreEl.textContent = `${correct} / ${total} (تمت الإجابة على ${answered})`;
    }

    groups.forEach((group) => {
      const buttons = group.querySelectorAll('[data-mcq-opt]');
      const feedback = group.parentElement.querySelector('[data-mcq-feedback]');
      const targetId = group.getAttribute('data-target');
      const ansBox = targetId ? document.getElementById(targetId) : null;
      const toggleBtn = targetId ? document.querySelector(`[data-toggle-answer="${targetId}"]`) : null;

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (group.getAttribute('data-state')) return;
          const isCorrect = btn.getAttribute('data-correct') === 'true';
          group.setAttribute('data-state', isCorrect ? 'correct' : 'wrong');

          buttons.forEach((b) => {
            b.disabled = true;
            b.classList.remove('hover:border-indigo-400', 'hover:bg-indigo-50');
            if (b.getAttribute('data-correct') === 'true') {
              b.classList.add('bg-emerald-100', 'border-emerald-500', 'text-emerald-900', 'font-bold');
            }
          });

          if (!isCorrect) {
            btn.classList.add('bg-rose-100', 'border-rose-500', 'text-rose-900');
          }

          if (feedback) {
            feedback.classList.remove('hidden');
            feedback.textContent = isCorrect
              ? 'إجابة صحيحة'
              : 'إجابة خاطئة — الإجابة الصحيحة باللون الأخضر';
            feedback.className = isCorrect
              ? 'mt-2 text-xs font-bold text-emerald-700'
              : 'mt-2 text-xs font-bold text-rose-700';
          }

          if (ansBox) ansBox.classList.add('open');
          if (toggleBtn) toggleBtn.textContent = 'إخفاء الإجابة';
          updateScore();
        });
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        groups.forEach((group) => {
          group.removeAttribute('data-state');
          const buttons = group.querySelectorAll('[data-mcq-opt]');
          const feedback = group.parentElement.querySelector('[data-mcq-feedback]');
          const targetId = group.getAttribute('data-target');
          const ansBox = targetId ? document.getElementById(targetId) : null;
          const toggleBtn = targetId ? document.querySelector(`[data-toggle-answer="${targetId}"]`) : null;

          buttons.forEach((b) => {
            b.disabled = false;
            b.classList.remove(
              'bg-emerald-100', 'border-emerald-500', 'text-emerald-900', 'font-bold',
              'bg-rose-100', 'border-rose-500', 'text-rose-900'
            );
            b.classList.add('hover:border-indigo-400', 'hover:bg-indigo-50');
          });
          if (feedback) {
            feedback.classList.add('hidden');
            feedback.textContent = '';
          }
          if (ansBox) ansBox.classList.remove('open');
          if (toggleBtn) toggleBtn.textContent = 'إظهار الإجابة';
        });
        updateScore();
      });
    }

    updateScore();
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
    initAnswerToggles();
    initMcqQuiz();
    initLightbox();
    initMobileMenu();
  });
})();
