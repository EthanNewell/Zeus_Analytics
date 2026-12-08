(() => {
  'use strict';
  const key = 'zeus-pages-';
  const read = (name, fallback) => { try { return JSON.parse(localStorage.getItem(key + name + '-v4')) ?? fallback; } catch { return fallback; } };
  const save = (name, value) => localStorage.setItem(key + name + '-v4', JSON.stringify(value));
  const labels = {confirmed:'Подтверждено', not_confirmed:'Не подтверждено', needs_information:'Нужны сведения'};
  const id = location.pathname.match(/\/cases\/([0-9a-f-]{36})\//)?.[1];
  const node = (tag, text, cls) => { const el = document.createElement(tag); el.textContent = text; if (cls) el.className = cls; return el; };
  const stamp = () => new Date().toLocaleString('ru-RU');
  const events = () => read('events', []);
  const reviews = () => read('reviews', {});
  function record(event) { save('events', [{...event, time:stamp(), ts:Date.now()}, ...events()]); }
  function rows() {
    const data = reviews();
    document.querySelectorAll('tr.row').forEach(row => {
      const review = data[row.querySelector('[data-case-select]')?.value];
      const cell = row.querySelector('[data-label="Решение"]');
      if (review && cell) cell.replaceChildren(node('span', labels[review.outcome], 'risk ' + review.outcome), node('span', review.time + ' · демо', 'sub'));
    });
  }
  function renderReview() {
    const review = reviews()[id]; if (!review) return;
    const final = document.querySelector('[data-node="final"]');
    const target = final || document.querySelector('#review'); if (!target) return;
    target.querySelector('[data-local-review]')?.remove();
    const panel = node('div', '', 'g-inner'); panel.dataset.localReview = '';
    panel.append(node('span', 'Последнее решение (демо)', 'g-label'), node('span', labels[review.outcome], 'risk ' + review.outcome), node('span', review.time + ' · демо', 'soft'), node('p', review.comment));
    target.prepend(panel);
    if (final) final.querySelectorAll(':scope > .g-inner:not([data-local-review])').forEach(el => { el.hidden = true; });
    window.dispatchEvent(new Event('resize'));
  }
  function renderHistory() {
    const page = document.querySelector('.pg-page'); if (!page || !location.pathname.includes('/history/')) return;
    const items = events(); if (!items.length) return;
    const section = node('section', '', 'card'); section.append(node('h2','Действия в этом браузере','t-head'));
    items.forEach(event => { const p = node('div','','pg-event'); p.append(node('span',event.time,'t-period'),node('span',event.title,'t-compact'),node('span',event.comment || '', 't-label')); section.append(p); });
    page.prepend(section);
  }
  function notifications() {
    const cutoff = read('read', 0);
    if (cutoff) document.querySelectorAll('[data-unread]').forEach(el => el.removeAttribute('data-unread'));
    const list = document.querySelector('.notif-list'); if (!list) return;
    list.querySelectorAll('[data-local-event]').forEach(el => el.remove());
    events().slice(0,6).reverse().forEach(event => { const el = node('div','','notif-item'); el.dataset.localEvent=''; if(event.ts > cutoff) el.dataset.unread=''; el.append(node('span',event.title,'t-compact'),node('span',event.time,'t-period')); list.prepend(el); });
    const count = document.querySelectorAll('.notif-item[data-unread]').length;
    document.querySelector('[data-unread-count]')?.remove();
    if(count) { const badge=node('span',String(count),'badge'); badge.dataset.unreadCount=''; document.querySelector('.nav-bell')?.append(badge); }
  }
  document.addEventListener('submit', async event => {
    const form = event.target; if (!form.matches('[data-demo-form]')) return;
    event.preventDefault(); event.stopImmediatePropagation();
    try {
      if(form.matches('[data-notifications-read]')) { save('read',Date.now()); notifications(); return; }
      if(form.matches('.g-decide,.obj-form')) {
        const data = new FormData(form), outcome = data.get('outcome'); if(!id || !labels[outcome]) { alert('Выберите решение.'); return; }
        const comment = String(data.get('comment') || ''); const all = reviews(); all[id] = {outcome,comment,time:stamp()}; save('reviews',all);
        record({title:'Решение сотрудника: '+labels[outcome],comment,id}); renderReview(); notifications(); alert('Решение сохранено в этом браузере.'); return;
      }
      const files = [...(form.elements.file?.files || [])]; if(!files.length) return;
      if(files.some(f => !/\.(xlsx|xls|csv)$/i.test(f.name) || !f.size || f.size > 2*1024*1024)) { alert('Допустимы непустые XLSX, XLS, CSV до 2 МиБ.'); return; }
      const comment = form.elements.comment?.value || '';
      for(const file of files) { await file.arrayBuffer(); record({title:'Демо-загрузка: '+file.name,comment}); }
      form.closest('dialog')?.close(); form.reset(); notifications(); alert('Файлы прочитаны браузером, запись добавлена в локальную историю. Серверный анализ не выполнялся.');
    } catch { alert('Не удалось сохранить действие в браузере.'); }
    finally { form.querySelectorAll('[type=submit]').forEach(el => el.disabled=false); }
  }, true);
  window.addEventListener('zeus-demo-rows',rows);
  rows(); renderReview(); renderHistory(); notifications();
  if(document.querySelector('main')) { const note=node('p','Демонстрационный режим: действия сохраняются только в этом браузере; серверный анализ не выполняется.','t-label soft'); document.querySelector('main').prepend(note); }
})();
