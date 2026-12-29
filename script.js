(() => {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('menu');
  function closeMenu() {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
  }
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); toggle.focus(); }
  });

  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function activate(group, value) {
    group.querySelectorAll('.filter').forEach(b => {
      const on = b.dataset.filter === value;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  const people = [...document.querySelectorAll('.person')];
  const pf = document.getElementById('person-filters');
  pf.addEventListener('click', e => {
    const b = e.target.closest('.filter');
    if (!b) return;
    const v = b.dataset.filter;
    activate(pf, v);
    let count = 0;
    people.forEach(p => {
      p.hidden = !(v === 'all' || p.dataset.cats.split(' ').includes(v));
      if (!p.hidden) { count++; p.classList.add('visible'); }
    });
    document.getElementById('person-status').textContent = count + (count === 1 ? ' persona encontrada' : ' personas encontradas');
  });

  const courses = [...document.querySelectorAll('.course')];
  const cf = document.getElementById('course-filters');
  const search = document.getElementById('course-search');
  const more = document.getElementById('more');
  let category = 'all', limit = 6;
  function render() {
    const q = norm(search.value.trim());
    const matches = courses.filter(c =>
      (category === 'all' || c.dataset.cats.split(' ').includes(category)) &&
      (!q || norm(c.dataset.search).includes(q))
    );
    courses.forEach(c => c.hidden = true);
    matches.slice(0, limit).forEach(c => c.hidden = false);
    const shown = Math.min(limit, matches.length);
    document.getElementById('empty').hidden = matches.length !== 0;
    more.hidden = shown >= matches.length;
    document.getElementById('course-status').textContent = 'Mostrando ' + shown + ' de ' + matches.length + ' cursos';
  }
  cf.addEventListener('click', e => {
    const b = e.target.closest('.filter');
    if (!b) return;
    category = b.dataset.filter; limit = 6;
    activate(cf, category); render();
  });
  search.addEventListener('input', () => { limit = 6; render(); });
  more.addEventListener('click', () => {
    const before = new Set(courses.filter(c => !c.hidden));
    limit += 6; render();
    const next = courses.find(c => !c.hidden && !before.has(c));
    if (next) next.querySelector('h3 a').focus({preventScroll:true});
  });
  document.querySelectorAll('.teacher-filter').forEach(b => b.addEventListener('click', () => {
    category = 'all'; limit = 36; activate(cf, 'all');
    search.value = b.dataset.teacher; render();
    document.getElementById('cursos').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }));
  render();

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, {threshold: 0.08, rootMargin: '0px 0px -20px 0px'});
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    document.documentElement.classList.add('motion');
  }
})();
