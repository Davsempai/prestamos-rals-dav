const API = window.location.origin + '/api';

// Iconos oficiales desde CoinGecko (logos reales de cada proyecto)
const TOKENS = {
  usdt: { name: 'USDT', iconUrl: 'https://assets.coingecko.com/coins/images/325/small/Tether.png' },
  ton: { name: 'TON', iconUrl: 'https://assets.coingecko.com/coins/images/17980/small/ton_symbol.png' },
  trx: { name: 'TRX', iconUrl: 'https://assets.coingecko.com/coins/images/1094/small/tron-logo.png' },
  btc: { name: 'BTC', iconUrl: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png' },
  eth: { name: 'ETH', iconUrl: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png' }
};

function getTokenIcon(tokenId, size) {
  const t = TOKENS[tokenId] || TOKENS.usdt;
  const img = document.createElement('img');
  img.src = t.iconUrl;
  img.alt = t.name;
  img.className = 'token-icon-img';
  img.width = size || 22;
  img.height = size || 22;
  img.title = t.name;
  img.loading = 'lazy';
  const wrap = document.createElement('span');
  wrap.className = 'token-icon';
  wrap.appendChild(img);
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
    const img = document.createElement('img');
    img.src = TOKENS[id].iconUrl;
    img.alt = TOKENS[id].name;
    img.className = 'token-btn-img';
    img.loading = 'lazy';
    btn.appendChild(img);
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
    ['resumen-token-icon', 'resumen-token-icon-2', 'resumen-token-icon-3'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = '';
      el.appendChild(getTokenIcon('usdt', 24));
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
  fetchJSON(API + '/prestamos')
    .then(prestamos => {
      const empty = document.getElementById('empty-msg');
      if (prestamos.length === 0) {
        if (empty) return;
        cont.querySelectorAll('.prestamo-item').forEach(el => el.remove());
        const p = document.createElement('p');
        p.className = 'empty';
        p.id = 'empty-msg';
        p.textContent = 'No hay préstamos. Añade el primero.';
        cont.appendChild(p);
      } else {
        if (empty) empty.remove();
        cont.querySelectorAll('.prestamo-item').forEach(el => el.remove());
        prestamos.forEach(p => cont.appendChild(renderPrestamo(p)));
      }
    })
    .catch(() => {
      const emptyMsg = document.getElementById('empty-msg');
      const cont = document.getElementById('lista-prestamos');
      if (emptyMsg) emptyMsg.textContent = 'Error al cargar. ¿Está el servidor encendido?';
      else {
        const p = document.createElement('p');
        p.className = 'empty';
        p.id = 'empty-msg';
        p.textContent = 'Error al cargar. ¿Está el servidor encendido?';
        cont.appendChild(p);
      }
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
setInterval(refrescarTodo, 500);
