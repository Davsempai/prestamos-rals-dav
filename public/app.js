const API = window.location.origin + '/api';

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
    document.getElementById('rals-debe-dav').textContent = r.rals_debe_a_dav.toFixed(2) + ' €';
    document.getElementById('dav-debe-rals').textContent = r.dav_debe_a_rals.toFixed(2) + ' €';
    const saldoEl = document.getElementById('saldo');
    saldoEl.textContent = (r.saldo >= 0 ? r.saldo : -r.saldo).toFixed(2) + ' €';
    if (r.saldo > 0) saldoEl.textContent += ' (Dav debe)';
    else if (r.saldo < 0) saldoEl.textContent += ' (Rals debe)';
    else saldoEl.textContent += ' (a pazos)';
  }).catch(() => {});
}

function renderPrestamo(p) {
  const quien = p.quien_presta === 'rals' ? 'Rals' : 'Dav';
  const aQuien = p.quien_recibe === 'rals' ? 'Rals' : 'Dav';
  const pagado = p.pagado ? ' pagado' : '';
  const div = document.createElement('div');
  div.className = 'prestamo-item' + pagado;
  div.dataset.id = p.id;
  div.innerHTML = `
    <div class="info">
      <span>${quien} → ${aQuien}</span>
      <span class="monto">${Number(p.monto).toFixed(2)} €</span>
      ${p.concepto ? `<span>${p.concepto}</span>` : ''}
      <span class="fecha">${p.fecha}</span>
    </div>
    <div class="acciones">
      ${!p.pagado ? `<button type="button" class="btn btn-sm btn-ghost" data-action="pagar">Pagar</button>` : ''}
      <button type="button" class="btn btn-sm btn-danger" data-action="borrar">Borrar</button>
    </div>
  `;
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

document.getElementById('form-prestamo').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const data = {
    quien_presta: form.quien_presta.value,
    quien_recibe: form.quien_recibe.value,
    monto: parseFloat(form.monto.value),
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

actualizarResumen();
cargarLista();
