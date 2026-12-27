/* Подбор номера: три вопроса — подходящие номера с ценой, бронь на странице хозяев или сообщение в WhatsApp. Данные — window.NOMERA. */
(function () {
  'use strict';
  var root = document.querySelector('[data-qz]'), R = window.NOMERA || []; if (!root || !R.length) return;
  var body = root.querySelector('.qbody'), bar = root.querySelector('.qbar i'), A = {}, TEL = '79181049759';
  var NUM = { 2: 'двое', 3: 'трое', 4: 'четверо', 5: 'пятеро', 6: 'шестеро' };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rub(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽'; }
  function day(v) { var p = v.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  function draw(w, h, move) { bar.style.width = w + '%'; body.innerHTML = '<div class="qstep">' + h + '</div>'; if (move) { var y = root.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .6) root.scrollIntoView({ block: 'start' }); } }
  function opts(list, k) { return '<div class="qos">' + list.map(function (o) { return '<button type="button" class="qo" data-k="' + k + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function back(to) { return '<div class="qnav"><button type="button" class="qlink" data-go="' + to + '">Назад</button></div>'; }
  function fits(r) { return !r.cap || r.cap >= A.n; }            /* у домиков вместимость на странице брони не указана */
  function q1(m) { draw(8, '<h2>Сколько вас приедет?</h2><p class="muted">Три коротких вопроса — и покажем номера, которые вам подойдут, с фото и ценой.</p>' + opts([[2, 'Двое'], [3, 'Трое'], [4, 'Четверо'], [5, 'Пятеро'], [6, 'Шестеро']], 'n'), m); }
  function q2(m) {
    var T = [['price', 'Цена пониже'], ['rooms', 'Две комнаты'], ['kitchen', 'Своя кухня'], ['beds', 'Отдельные кровати'], ['any', 'Покажите всё, что подходит']];
    draw(40, '<h2>Что для вас важнее?</h2><p class="muted">Выберите что-то одно.</p>' + opts(T.filter(function (t) { return t[0] === 'price' || t[0] === 'any' || R.some(function (r) { return fits(r) && r.tags.indexOf(t[0]) >= 0; }); }), 'w') + back(1), m);
  }
  function q3(m) {
    var d = new Date(), t = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    draw(72, '<h2>Когда вас ждать?</h2><p class="muted">Даты подставим в сообщение хозяевам. Не знаете точно — пропустите.</p><div class="qd"><label>Заезд<input type="date" id="qa" min="' + t + '"></label><label>Выезд<input type="date" id="qb" min="' + t + '"></label></div>' +
      '<div class="qnav"><button type="button" class="btn" data-go="4">Показать номера</button><button type="button" class="qlink" data-go="skip">Пропустить</button><button type="button" class="qlink" data-go="2">Назад</button></div>', m);
    var a = body.querySelector('#qa'), b = body.querySelector('#qb'); a.value = A.a || ''; b.value = A.b || '';
    a.addEventListener('change', function () { b.min = a.value || t; if (b.value && b.value <= a.value) b.value = ''; });
  }
  function res(m) {
    var L = R.filter(fits), w = A.w, P = L.filter(function (r) { return r.tags.indexOf(w) >= 0; }); if (w === 'price' || w === 'any' || !P.length) P = L;
    P = P.slice().sort(function (x, y) { return (x.cap ? 0 : 1) - (y.cap ? 0 : 1) || x.price - y.price || (x.cap || 9) - (y.cap || 9); });
    var seen = {}, U = P.filter(function (r) { if (w === 'any') return true; var k = r.name + r.price; if (seen[k]) { seen[k].more++; return false; } seen[k] = r; r.more = 0; return true; }).slice(0, w === 'any' ? 99 : 3);
    var when = A.a && A.b ? 'с ' + day(A.a) + ' по ' + day(A.b) : A.a ? 'с ' + day(A.a) : '';
    draw(100, '<h2>Вам подойдут</h2><p class="muted">Вас ' + NUM[A.n] + (when ? ', ' + when : '') + '. Свободен ли номер на ваши даты, видно при бронировании.</p><div class="qres">' + U.map(function (r) {
      var t = 'Здравствуйте! На сайте мне подошёл номер ' + r.no + ' — «' + r.name + '», от ' + r.price + ' ₽ за сутки. Нас ' + NUM[A.n] + (when ? ', ' + when : '') + '. Он свободен?';
      return '<div class="qr"><img src="' + r.img + '" alt="' + esc(r.name) + ', номер ' + r.no + '"><div class="in"><h3>' + esc(r.name) + '</h3><p class="muted" style="margin:0">Номер ' + r.no + (r.more ? ' и ещё ' + r.more + ' ' + (r.more === 1 ? 'такой же' : 'таких же') + ' по этой цене' : '') + (r.cap ? '' : '. Сколько человек поместится, уточните у хозяев') + '</p><span class="rp">от ' + rub(r.price) + '</span><div class="bs"><a class="btn" href="' + esc(r.url) + '" target="_blank" rel="noopener">Забронировать</a><a class="btn ghost" href="https://wa.me/' + TEL + '?text=' + encodeURIComponent(t) + '" target="_blank" rel="noopener">Спросить в WhatsApp</a></div></div></div>';
    }).join('') + '</div><div class="qnav"><a class="qlink" href="tel:+' + TEL + '">Позвонить</a><button type="button" class="qlink" data-go="1">Подобрать заново</button><a class="qlink" href="#nomera">Все номера</a></div>', m);
  }
  root.addEventListener('click', function (e) {
    var o = e.target.closest('[data-k]'), g = e.target.closest('[data-go]');
    if (o) { var k = o.getAttribute('data-k'), v = o.getAttribute('data-v'); if (k === 'n') { A.n = +v; q2(1); } else { A.w = v; q3(1); } return; }
    if (!g) return; g = g.getAttribute('data-go');
    if (g === '4' || g === 'skip') { A.a = g === '4' ? body.querySelector('#qa').value : ''; A.b = g === '4' ? body.querySelector('#qb').value : ''; res(1); }
    else if (g === '1') { A = {}; q1(1); } else if (g === '2') q2(1);
  });
  var n = +(new URLSearchParams(location.search).get('n') || 0);
  if (NUM[n]) { A.n = n; q2(0); } else q1(0);
})();
