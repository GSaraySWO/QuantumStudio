/**
 * Runtime estático incrustado en cada aplicación generada (design 10.1 y 10.3, Req 10.8).
 * No contiene texto de usuario: lee `#app-data` y escribe solo con `createElement` y `textContent`.
 * No usa red, `innerHTML` ni manejadores en línea.
 */
export const RUNTIME_SCRIPT = `(function () {
  'use strict';
  var app = JSON.parse(document.getElementById('app-data').textContent);
  var L = app.labels;
  var data = {};
  Object.keys(app.dataset).forEach(function (k) { data[k] = app.dataset[k].slice(); });
  var state = {};
  var views = {};
  app.views.forEach(function (v) { views[v.id] = v; state[v.id] = { q: '', f: '', sort: '', dir: 1 }; });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined && text !== null) { n.textContent = String(text); }
    return n;
  }
  function clear(n) { while (n.firstChild) { n.removeChild(n.firstChild); } }
  function rows(v) { return data[v.collection] || []; }
  function cell(row, key) { return row[key] === undefined ? '' : row[key]; }
  function labeled(text, control, id) {
    var wrap = el('div');
    var lab = el('label', '', text);
    control.id = id;
    lab.setAttribute('for', id);
    wrap.appendChild(lab);
    wrap.appendChild(control);
    return wrap;
  }

  function renderDashboard(v, body) {
    var grid = el('div', 'kpis');
    (v.kpis || []).forEach(function (k) {
      var box = el('div', 'kpi');
      box.appendChild(el('div', 'kpi-value', k.value));
      box.appendChild(el('div', 'kpi-label', k.label));
      grid.appendChild(box);
    });
    body.appendChild(grid);
    if (v.collection && v.listKey) {
      body.appendChild(el('h3', '', L.recent));
      var ul = el('ul', 'list');
      rows(v).slice(0, 5).forEach(function (r) { ul.appendChild(el('li', '', cell(r, v.listKey))); });
      body.appendChild(ul);
    }
  }

  function renderCards(v, body) {
    var grid = el('div', 'cards');
    rows(v).forEach(function (r) {
      var card = el('div', 'card');
      card.appendChild(el('h3', '', cell(r, v.cardTitleKey)));
      if (v.cardTextKey) { card.appendChild(el('p', '', cell(r, v.cardTextKey))); }
      if (v.cardBadgeKey) { card.appendChild(el('span', 'badge', cell(r, v.cardBadgeKey))); }
      grid.appendChild(card);
    });
    body.appendChild(grid);
  }

  function renderTable(v, body) {
    var st = state[v.id];
    var toolbar = el('div', 'toolbar');
    var search = null;
    var filter = null;
    if (v.searchable) {
      search = el('input');
      search.type = 'search';
      search.placeholder = L.searchPlaceholder;
      search.value = st.q;
      toolbar.appendChild(labeled(L.search, search, v.id + '-q'));
    }
    if (v.filterKey) {
      filter = el('select');
      var all = el('option', '', L.filterAll);
      all.value = '';
      filter.appendChild(all);
      var seen = {};
      rows(v).forEach(function (r) {
        var val = String(cell(r, v.filterKey));
        if (!seen[val]) { seen[val] = true; var o = el('option', '', val); o.value = val; filter.appendChild(o); }
      });
      var fl = (v.columns || []).filter(function (c) { return c.key === v.filterKey; })[0];
      toolbar.appendChild(labeled(fl ? fl.label : v.filterKey, filter, v.id + '-f'));
    }
    var sortSel = null;
    if (v.sortable) {
      sortSel = el('select');
      var none = el('option', '', L.filterAll);
      none.value = '';
      sortSel.appendChild(none);
      (v.columns || []).forEach(function (c) { var o = el('option', '', c.label); o.value = c.key; sortSel.appendChild(o); });
      sortSel.value = st.sort;
      toolbar.appendChild(labeled(L.sortBy, sortSel, v.id + '-s'));
    }
    body.appendChild(toolbar);
    var count = el('p', 'count');
    count.setAttribute('role', 'status');
    body.appendChild(count);
    var wrap = el('div', 'table-wrap');
    var table = el('table');
    var thead = el('thead');
    var hr = el('tr');
    (v.columns || []).forEach(function (c) {
      var th = el('th');
      th.scope = 'col';
      if (v.sortable) {
        var b = el('button', '', c.label);
        b.type = 'button';
        b.addEventListener('click', function () {
          st.dir = st.sort === c.key ? -st.dir : 1;
          st.sort = c.key;
          if (sortSel) { sortSel.value = c.key; }
          update();
        });
        th.appendChild(b);
      } else { th.textContent = c.label; }
      th.setAttribute('aria-sort', st.sort === c.key ? (st.dir === 1 ? 'ascending' : 'descending') : 'none');
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el('tbody');
    table.appendChild(tbody);
    wrap.appendChild(table);
    body.appendChild(wrap);
    var empty = el('p', 'count', L.noResults);
    empty.hidden = true;
    body.appendChild(empty);

    function compare(a, b) {
      var x = cell(a, st.sort);
      var y = cell(b, st.sort);
      if (typeof x === 'number' && typeof y === 'number') { return (x - y) * st.dir; }
      return String(x).localeCompare(String(y), 'es') * st.dir;
    }
    function update() {
      var q = st.q.trim().toLowerCase();
      var list = rows(v).filter(function (r) {
        if (st.f && String(cell(r, v.filterKey)) !== st.f) { return false; }
        if (!q) { return true; }
        return (v.columns || []).some(function (c) { return String(cell(r, c.key)).toLowerCase().indexOf(q) !== -1; });
      });
      if (st.sort) { list = list.slice().sort(compare); }
      clear(tbody);
      list.forEach(function (r) {
        var tr = el('tr');
        (v.columns || []).forEach(function (c) { tr.appendChild(el('td', '', cell(r, c.key))); });
        tbody.appendChild(tr);
      });
      count.textContent = L.results.replace('{n}', String(list.length));
      empty.hidden = list.length !== 0;
      table.hidden = list.length === 0;
      wrap.hidden = list.length === 0;
      Array.prototype.forEach.call(thead.querySelectorAll('th'), function (th, i) {
        var c = v.columns[i];
        th.setAttribute('aria-sort', st.sort === c.key ? (st.dir === 1 ? 'ascending' : 'descending') : 'none');
      });
    }
    if (search) { search.addEventListener('input', function () { st.q = search.value; update(); }); }
    if (filter) { filter.value = st.f; filter.addEventListener('change', function () { st.f = filter.value; update(); }); }
    if (sortSel) { sortSel.addEventListener('change', function () { st.sort = sortSel.value; st.dir = 1; update(); }); }
    update();
  }

  function renderForm(v, body) {
    var form = el('form', 'form');
    form.noValidate = true;
    var controls = [];
    (v.fields || []).forEach(function (f, i) {
      var c;
      if (f.type === 'select') {
        c = el('select');
        var ph = el('option', '', L.select);
        ph.value = '';
        c.appendChild(ph);
        (f.options || []).forEach(function (opt) { var o = el('option', '', opt); o.value = opt; c.appendChild(o); });
      } else {
        c = el('input');
        c.type = f.type === 'number' ? 'number' : 'text';
      }
      var err = el('p', 'field-error');
      err.id = v.id + '-e' + i;
      err.hidden = true;
      c.setAttribute('aria-describedby', err.id);
      var wrap = labeled(f.label, c, v.id + '-i' + i);
      wrap.appendChild(err);
      form.appendChild(wrap);
      controls.push({ field: f, control: c, error: err });
    });
    var submit = el('button', 'primary', L.save);
    submit.type = 'submit';
    form.appendChild(submit);
    var status = el('p', 'status');
    status.setAttribute('role', 'status');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ok = true;
      var row = {};
      controls.forEach(function (c) {
        var raw = c.control.value.trim();
        var bad = c.field.required && raw === '';
        c.error.textContent = bad ? L.required : '';
        c.error.hidden = !bad;
        c.control.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad) { ok = false; }
        row[c.field.key] = c.field.type === 'number' && raw !== '' ? Number(raw) : raw;
      });
      if (!ok) { status.textContent = ''; return; }
      if (!data[v.collection]) { data[v.collection] = []; }
      data[v.collection].push(row);
      controls.forEach(function (c) { c.control.value = ''; });
      status.textContent = L.saved;
    });
    body.appendChild(form);
    body.appendChild(status);
  }

  var renderers = { dashboard: renderDashboard, table: renderTable, form: renderForm, cards: renderCards };

  function show(id) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (b) {
      if (b.getAttribute('data-nav') === id) { b.setAttribute('aria-current', 'page'); } else { b.removeAttribute('aria-current'); }
    });
    Array.prototype.forEach.call(document.querySelectorAll('section[data-view]'), function (s) {
      var active = s.getAttribute('data-view') === id;
      s.hidden = !active;
      if (active) {
        var body = s.querySelector('[data-body]');
        clear(body);
        renderers[views[id].kind](views[id], body);
      }
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (b) {
    b.addEventListener('click', function () { show(b.getAttribute('data-nav')); });
  });
  if (app.views.length) { show(app.views[0].id); }
})();`