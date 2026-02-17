const API = window.location.origin + '/api';

const TOKENS = {
  usdt: { name: 'USDT', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="28" height="28"><circle cx="16" cy="16" r="14" fill="#26A17B"/><path fill="#fff" d="M17.9 15.97v-.08c.7-.05 1.42-.24 2.02-.6.33-.2.63-.44.9-.72.25-.26.46-.55.62-.87.16-.32.28-.66.35-1 .07-.34.1-.69.1-1.04 0-.5-.07-.99-.2-1.46-.14-.47-.34-.91-.6-1.33-.26-.42-.58-.8-.95-1.13-.37-.34-.8-.62-1.27-.84-.5-.23-1.04-.4-1.6-.5V8.4h-1.85v1.52c-.6.06-1.18.2-1.73.4-.55.2-1.06.47-1.52.8-.46.33-.86.72-1.2 1.16-.34.44-.6.93-.8 1.45-.19.52-.28 1.07-.28 1.65h2.9c0-.35.05-.68.14-.98.09-.3.22-.57.4-.81.17-.24.38-.44.63-.6.25-.16.53-.28.84-.35v1.5h.18c.33 0 .66.03.98.1.32.07.62.18.9.33.28.15.53.34.76.57.22.23.4.5.54.8.14.3.23.63.28.98.05.35.07.71.07 1.08 0 .55-.08 1.08-.23 1.58-.15.5-.37.97-.66 1.4-.29.43-.65.82-1.07 1.16-.42.34-.9.62-1.43.83-.54.21-1.12.36-1.74.44v1.58h1.85v-1.5c.68-.07 1.33-.23 1.94-.48.61-.25 1.16-.58 1.65-.99.49-.41.9-.9 1.24-1.46.34-.56.57-1.18.7-1.86H17.9zm0-2.14h.02c.06.38.17.74.34 1.07.17.33.38.63.64.9.26.27.55.5.88.69.33.19.68.33 1.05.42v-5.7c-.6.1-1.15.3-1.64.6-.49.3-.9.67-1.23 1.12-.33.45-.56.96-.7 1.54-.13.58-.2 1.2-.2 1.86zm-3.7 1.9c0-.6.08-1.18.24-1.73.16-.55.4-1.06.71-1.52.31-.46.69-.86 1.13-1.2.44-.34.94-.6 1.5-.79v5.66c-.58-.12-1.12-.33-1.6-.62-.48-.29-.9-.66-1.24-1.1-.34-.44-.6-.95-.77-1.52-.17-.57-.26-1.18-.26-1.84h-.01z"/></svg>' },
  ton: { name: 'TON', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="28" height="28"><path fill="#0088CC" d="M16 4L4 10v12l12 6 12-6V10L16 4zm0 2.18l9 4.5v9.64l-9 4.5-9-4.5v-9.64l9-4.5zM16 10l-4 2v6l4 2 4-2v-6l-4-2z"/></svg>' },
  trx: { name: 'TRX', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="28" height="28"><path fill="#FF0013" d="M16 4C9.37 4 4 9.37 4 16s5.37 12 12 12 12-5.37 12-12S22.63 4 16 4zm0 21.5c-5.25 0-9.5-4.25-9.5-9.5S10.75 6.5 16 6.5s9.5 4.25 9.5 9.5-4.25 9.5-9.5 9.5z"/><path fill="#FF0013" d="M16 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z"/></svg>' },
  btc: { name: 'BTC', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="28" height="28"><path fill="#F7931A" d="M23.5 14.3c.3-2-1.2-3.1-3.4-3.8l.7-2.8-1.7-.4-.7 2.7c-.4-.1-.9-.2-1.4-.3l.7-2.7-1.7-.4-.7 2.8c-.3-.1-.6-.2-.9-.3l-2.4-.6-.5 1.9s1.4.3 1.3.3c.7.2.9.6.8 1l-1 4s-.1.2-.3.2c-.5.1-1 .2-1.6.3l-.9 3.5 1.7.4.9-3.5c.6.1 1.1.2 1.6.2l-.9 3.5 1.7.4.9-3.5c2.8.5 4.9.3 5.8-2.1.7-2-.4-3.2-1.8-4 1.3-.3 2.2-1.2 2.4-2.9zm-4 5.5c-.5 2-2.5.9-3.2.7l.6-2.3c.7.2 2.8.8 2.6-1.6.1-2.5-2-3-3.4-3.2l.6-2.4c.2 0 .5-.1.7-.1 2.4-.5 4-.2 4.5 1.9zm.5-5.6c-.5 1.9-2.2.8-2.8.6l.5-2c.6.2 2.4.5 2.3-1.3-.1-1.9-1.6-2.5-3-2.8l.5-2.1c1.8.4 3.2 1 3 2.8z"/></svg>' },
  eth: { name: 'ETH', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="28" height="28"><path fill="#627EEA" d="M16 4v8.9l7.5 3.3L16 4zM16 4L8.5 16.2 16 12.9V4zm0 10.2v9.9l7.5-10.9L16 14.2zm0 9.9v2.6l7.5-12.9L16 24.1zm0-11.9l-7.5 3.3L16 20v-6.8z"/></svg>' }
};

function getTokenIcon(tokenId) {
  const t = TOKENS[tokenId] || TOKENS.usdt;
  const wrap = document.createElement('span');
  wrap.className = 'token-icon';
  wrap.innerHTML = t.icon;
  wrap.title = t.name;
  return wrap;
}

function renderTokenSelector(container, selectedId, onSelect) {
  container.innerHTML = '';
  Object.keys(TOKENS).forEach(id => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'token-btn' + (id === selectedId ? ' selected' : '');
    btn.dataset.token = id;
    btn.title = TOKENS[id].name;
    btn.innerHTML = TOKENS[id].icon;
    btn.addEventListener('click', () => { onSelect(id); renderTokenSelector(container, id, onSelect); });
    container.appendChild(btn);
  });
}

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (!res.ok) throw new Error((await res.json()).error || res.statusText);
  return res.json();
}

function actualizarResumen() {
  fetchJSON(API + '/resumen').then(r => {
    const n = (x) => Number(x).toFixed(2);
    document.querySelector('#rals-debe-dav .stat-num').textContent = n(r.rals_debe_a_dav);
    document.querySelector('#dav-debe-rals .stat-num').textContent = n(r.dav_debe_a_rals);
    const saldoNum = (r.saldo >= 0 ? r.saldo : -r.saldo);
    document.querySelector('#saldo .stat-num').textContent = n(saldoNum);
    const saldoQuien = document.getElementById('saldo-quien');
    if (r.saldo > 0) saldoQuien.textContent = '(Dav debe)';
    else if (r.saldo < 0) saldoQuien.textContent = '(Rals debe)';
    else saldoQuien.textContent = '(a pazos)';
    ['resumen-token-icon', 'resumen-token-icon-2', 'resumen-token-icon-3'].forEach((id, i) => {
      const el = document.getElementById(id);
      el.innerHTML = '';
      el.appendChild(getTokenIcon('usdt'));
    });
  }).catch(() => {});
}

function renderPrestamo(p) {
  const quien = p.quien_presta === 'rals' ? 'Rals' : 'Dav';
  const aQuien = p.quien_recibe === 'rals' ? 'Rals' : 'Dav';
  const tokenId = (p.token && TOKENS[p.token]) ? p.token : 'usdt';
  const pagado = p.pagado ? ' pagado' : '';
  const div = document.createElement('div');
  div.className = 'prestamo-item' + pagado;
  div.dataset.id = p.id;
  const montoHtml = `<span class="monto"><span class="monto-num">${Number(p.monto).toFixed(2)}</span> <span class="monto-token"></span></span>`;
  div.innerHTML = `
    <div class="info">
      <span>${quien} → ${aQuien}</span>
      ${montoHtml}
      ${p.concepto ? `<span>${p.concepto}</span>` : ''}
      <span class="fecha">${p.fecha}</span>
    </div>
    <div class="acciones">
      ${!p.pagado ? `<button type="button" class="btn btn-sm btn-ghost" data-action="pagar">Pagar</button>` : ''}
      <button type="button" class="btn btn-sm btn-danger" data-action="borrar">Borrar</button>
    </div>
  `;
  const tokenWrap = div.querySelector('.monto-token');
  tokenWrap.appendChild(getTokenIcon(tokenId));
  div.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (btn.dataset.action === 'pagar') marcarPagar(p.id);
      else eliminar(p.id);
    });
  });
  return div;
}

function cargarLista() {
  const cont = document.getElementById('lista-prestamos');
  const empty = document.getElementById('empty-msg');
  fetchJSON(API + '/prestamos')
    .then(prestamos => {
      empty.remove();
      cont.querySelectorAll('.prestamo-item').forEach(el => el.remove());
      if (prestamos.length === 0) {
        const p = document.createElement('p');
        p.className = 'empty';
        p.id = 'empty-msg';
        p.textContent = 'No hay préstamos. Añade el primero.';
        cont.appendChild(p);
      } else {
        prestamos.forEach(p => cont.appendChild(renderPrestamo(p)));
      }
    })
    .catch(() => {
      empty.textContent = 'Error al cargar. ¿Está el servidor encendido?';
    });
}

function marcarPagar(id) {
  fetch(API + '/prestamos/' + id + '/pagar', { method: 'PATCH' })
    .then(() => { cargarLista(); actualizarResumen(); })
    .catch(alert);
}

function eliminar(id) {
  if (!confirm('¿Borrar este préstamo?')) return;
  fetch(API + '/prestamos/' + id, { method: 'DELETE' })
    .then(() => { cargarLista(); actualizarResumen(); })
    .catch(alert);
}

let tokenSeleccionado = 'usdt';
const tokenSelectorEl = document.getElementById('token-selector');
renderTokenSelector(tokenSelectorEl, tokenSeleccionado, (id) => { tokenSeleccionado = id; });

document.getElementById('form-prestamo').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const data = {
    quien_presta: form.quien_presta.value,
    quien_recibe: form.quien_recibe.value,
    monto: parseFloat(form.monto.value),
    token: tokenSeleccionado,
    concepto: form.concepto.value.trim() || undefined
  };
  fetch(API + '/prestamos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
    .then(r => r.json())
    .then(() => {
      form.reset();
      cargarLista();
      actualizarResumen();
    })
    .catch(err => alert(err.message || 'Error al guardar'));
});

function refrescarTodo() {
  actualizarResumen();
  cargarLista();
}

refrescarTodo();
setInterval(refrescarTodo, 5000);
