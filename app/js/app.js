/* Control de Canastas — página web instalable conectada a Supabase.
   - Funciona sin conexión: las salidas y llegadas quedan en una cola en el equipo
     y se envían solas cuando vuelve la señal.
   - Compatible con Chrome antiguo (terminales de radiofrecuencia): este archivo se
     convierte a ES5 con `npm run build` y se publica en app/js/app.js.
   NO usar: Set, Map, async/await, for..of sobre cosas que no sean arrays, fetch. */
(function () {
  'use strict';

  var CFG = window.CANASTAS_CONFIG || {};

  /* =====================================================================
     UTILIDADES
     ===================================================================== */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nowISO = () => new Date().toISOString();
  const pad = (n) => (n < 10 ? '0' : '') + n;
  const dayKey = (d) => { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const hoy = () => dayKey(new Date());
  const parseDia = (key) => { const p = key.split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); };
  const sumarDias = (key, n) => { const d = parseDia(key); d.setDate(d.getDate() + n); return dayKey(d); };
  const fmtFecha = (iso) => { if (!iso) return '—'; const d = new Date(iso); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const fmtDia = (key) => { const d = parseDia(key); const s = DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); return s.charAt(0).toUpperCase() + s.slice(1); };
  const sum = (o) => Object.keys(o || {}).reduce((a, k) => a + (Number(o[k]) || 0), 0);
  const num = (v) => { const n = Math.floor(Number(v)); return isFinite(n) && n > 0 ? n : 0; };
  const horasDesde = (iso) => (Date.now() - new Date(iso).getTime()) / 3600000;
  const duracion = (h) => (h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : h < 48 ? Math.floor(h) + ' h ' + Math.round((h % 1) * 60) + ' min' : Math.floor(h / 24) + ' días');
  const porNombre = (a, b) => String(a.nombre).localeCompare(String(b.nombre), 'es', { numeric: true });
  const limpiarCedula = (s) => String(s || '').replace(/[\s.]/g, '');
  const mapa = (lista) => { const m = {}; lista.forEach((k) => { m[k] = true; }); return m; };

  function uuid() {
    const b = new Array(16);
    const cr = window.crypto || window.msCrypto;
    if (cr && cr.getRandomValues) { const a = new Uint8Array(16); cr.getRandomValues(a); for (let i = 0; i < 16; i++) b[i] = a[i]; }
    else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    const h = b.map((x) => (x < 16 ? '0' : '') + x.toString(16)).join('');
    return h.substr(0, 8) + '-' + h.substr(8, 4) + '-' + h.substr(12, 4) + '-' + h.substr(16, 4) + '-' + h.substr(20, 12);
  }

  // SHA-256 en JS puro (igual en cualquier navegador, con o sin https)
  function sha256(texto) {
    const ascii = unescape(encodeURIComponent(texto));
    const rr = (v, a) => (v >>> a) | (v << (32 - a));
    const maxWord = Math.pow(2, 32); let result = '';
    const words = []; const bitLen = ascii.length * 8;
    let hash = []; const k = []; let pc = 0; const comp = {};
    for (let cand = 2; pc < 64; cand++) {
      if (!comp[cand]) {
        for (let i = 0; i < 313; i += cand) comp[i] = cand;
        hash[pc] = (Math.pow(cand, 0.5) * maxWord) | 0;
        k[pc++] = (Math.pow(cand, 1 / 3) * maxWord) | 0;
      }
    }
    let s = ascii + '\x80';
    while (s.length % 64 - 56) s += '\x00';
    for (let i = 0; i < s.length; i++) words[i >> 2] |= s.charCodeAt(i) << ((3 - i) % 4) * 8;
    words[words.length] = (bitLen / maxWord) | 0;
    words[words.length] = bitLen;
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16)); const old = hash; hash = hash.slice(0, 8);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2]; const a = hash[0], e = hash[4];
        const t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(t1 + t2) | 0].concat(hash); hash[4] = (hash[4] + t1) | 0;
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
    }
    for (let i = 0; i < 8; i++) for (let j = 3; j + 1; j--) { const b = (hash[i] >> (j * 8)) & 255; result += (b < 16 ? '0' : '') + b.toString(16); }
    return result;
  }
  const hashClave = (cedula, clave) => sha256('canastas|' + cedula + '|' + clave);

  function leerJSON(clave, defecto) { try { const v = JSON.parse(localStorage.getItem(clave)); return v == null ? defecto : v; } catch (e) { return defecto; } }
  function escribirJSON(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); }
    catch (e) { toast('No se pudo guardar en el equipo: almacenamiento lleno', 'error'); }
  }

  function descargar(nombre, contenido, mime) {
    const blob = new Blob([contenido], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nombre;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 1500);
  }

  /* =====================================================================
     SERVIDOR (Supabase vía XMLHttpRequest: funciona en Chrome antiguo)
     ===================================================================== */
  const URL_API = String(CFG.supabaseUrl || '').replace(/\/+$/, '');
  const CLAVE_API = String(CFG.supabaseKey || '');
  const configurado = () => /^https?:\/\//.test(URL_API) && CLAVE_API.length > 20;

  // Errores: { tipo: 'red' | 'negocio', mensaje, codigo }
  function rpc(fn, params, timeoutMs) {
    return new Promise((resolve, reject) => {
      let xhr;
      try {
        xhr = new XMLHttpRequest();
        xhr.open('POST', URL_API + '/rest/v1/rpc/' + fn, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader('apikey', CLAVE_API);
        if (CLAVE_API.indexOf('eyJ') === 0) xhr.setRequestHeader('Authorization', 'Bearer ' + CLAVE_API);
        xhr.timeout = timeoutMs || 20000;
      } catch (e) { reject({ tipo: 'red', mensaje: 'No se pudo conectar' }); return; }
      xhr.onload = () => {
        let cuerpo = null;
        try { cuerpo = xhr.responseText ? JSON.parse(xhr.responseText) : null; } catch (e) { cuerpo = null; }
        if (xhr.status >= 200 && xhr.status < 300) { resolve(cuerpo); return; }
        if (xhr.status === 0 || xhr.status >= 500 || xhr.status === 408 || xhr.status === 429) {
          reject({ tipo: 'red', mensaje: 'El servidor no responde (' + xhr.status + ')' }); return;
        }
        let msg = (cuerpo && cuerpo.message) || ('Error ' + xhr.status);
        if (xhr.status === 404 || (cuerpo && cuerpo.code === 'PGRST202')) msg = 'Falta instalar el esquema en Supabase (supabase/esquema.sql)';
        if (xhr.status === 401) msg = 'La clave de Supabase de js/config.js no es válida';
        reject({ tipo: 'negocio', mensaje: msg, codigo: (cuerpo && cuerpo.hint) || '' });
      };
      xhr.onerror = () => reject({ tipo: 'red', mensaje: 'Sin conexión' });
      xhr.ontimeout = () => reject({ tipo: 'red', mensaje: 'La conexión tardó demasiado' });
      xhr.send(JSON.stringify(params || {}));
    });
  }

  /* =====================================================================
     DATOS LOCALES
     ===================================================================== */
  const K = { token: 'cc2.token', datos: 'cc2.datos', cola: 'cc2.cola', enviadas: 'cc2.enviadas', sesion: 'cc2.sesion', sede: 'cc2.sede' };
  let token = localStorage.getItem(K.token) || null;
  let datos = leerJSON(K.datos, null);     // última copia descargada del servidor
  let cola = leerJSON(K.cola, []);         // registros hechos en este equipo pendientes por enviar
  // Registros ya enviados que la última descarga todavía no incluye (evita que "desaparezcan" unos segundos)
  let enviadas = leerJSON(K.enviadas, []);
  let seqEnvio = enviadas.reduce((m, op) => Math.max(m, op.seq || 0), 0);
  let db = null;                           // datos del servidor + cola aplicada
  let red = { estado: 'desconocido', mensaje: '', ultimaSync: datos ? datos.syncAt : null };

  const configBase = () => ({ sede: '', mostrarSalida: true, horasAlerta: 24, minObs: 10, minutosInactividad: 5 });

  function reconstruir() {
    const b = datos || {};
    db = {
      config: Object.assign(configBase(), b.config || {}),
      sedes: b.sedes || [], inventario: b.inventario || [],
      usuarios: b.usuarios || [], rutas: b.rutas || [], tipos: b.tipos || [], motivos: b.motivos || [],
      viajes: (b.viajes || []).map((v) => Object.assign({}, v)),
      dispositivo: b.dispositivo || '', dispositivoSede: b.dispositivoSede || null
    };
    // Primero lo ya enviado que aún no trae la última descarga, luego lo pendiente
    enviadas.concat(cola).forEach((op) => {
      if (op.error) return;
      const d = op.datos;
      if (op.tipo === 'salida') {
        if (!db.viajes.some((v) => v.id === d.id)) {
          db.viajes.push({ id: d.id, sedeId: d.sedeId, destinoSedeId: d.destinoSedeId || null, rutaId: d.rutaId, rutaNombre: d.rutaNombre, estado: 'en_ruta', fechaSalida: d.fechaSalida,
            salidaPor: d.salidaPor, salida: d.salida, fechaLlegada: null, llegadaPor: null, llegada: null, novedad: null, anulado: false, pendiente: true });
        }
      } else if (op.tipo === 'llegada') {
        const v = db.viajes.find((x) => x.id === d.id);
        if (v && v.estado === 'en_ruta' && !v.anulado) {
          v.estado = 'cerrado'; v.fechaLlegada = d.fechaLlegada; v.llegadaPor = d.llegadaPor; v.llegada = d.llegada;
          v.novedad = d.motivoId ? { estado: 'pendiente', motivoId: d.motivoId, motivo: d.motivo, observacion: d.observacion } : null;
          v.pendiente = true;
        }
      }
    });
  }
  const guardarCola = () => escribirJSON(K.cola, cola);
  const pendientesCola = () => cola.filter((op) => !op.error && op.tipo !== 'log');
  const erroresCola = () => cola.filter((op) => op.error);

  function agregarOp(tipo, d) {
    cola.push({ id: uuid(), tipo: tipo, cedula: sesion ? sesion.cedula : '', datos: d, creado: nowISO() });
    guardarCola();
    if (tipo !== 'log') reconstruir();
    setTimeout(() => { sincronizar(); }, 30);
  }
  const registrarEvento = (accion, detalle) => agregarOp('log', { accion: accion, detalle: detalle || '', fecha: nowISO() });

  // ---- consultas ----
  const tiposOrden = (lista) => lista.slice().sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0) || porNombre(a, b));
  const tiposActivos = () => tiposOrden(db.tipos.filter((t) => t.activo));
  const rutaPorId = (id) => db.rutas.find((r) => r.id === id);
  // ---- sedes y permisos ----
  const sedesActivas = () => db.sedes.filter((s) => s.activo).sort(porNombre);
  // Sedes en las que puede trabajar la sesión actual (según el equipo y el usuario)
  function sedesPermitidas() {
    let l = sedesActivas();
    if (db.dispositivoSede) l = l.filter((s) => s.id === db.dispositivoSede);
    if (sesion && sesion.sedeId) l = l.filter((s) => s.id === sesion.sedeId);
    return l;
  }
  const multiSede = () => sedesPermitidas().length > 1;
  const esGeneral = () => esAdmin() && !sesion.sedeId;           // administrador de todas las sedes
  const nombreSede = (id) => (db.sedes.find((s) => s.id === id) || {}).nombre || '';
  const enSede = (o) => !S.sede || o.sedeId === S.sede;           // S.sede '' = todas
  const MODULOS = [['registrar', 'Registrar'], ['resumen', 'Resumen del día'], ['movimientos', 'Movimientos'], ['novedades', 'Novedades'],
    ['inventario', 'Inventario'], ['configuracion', 'Configuración'], ['bitacora', 'Bitácora']];
  function tieneModulo(m) {
    if (!sesion) return false;
    if (sesion.rol !== 'admin') return m === 'registrar';          // el operador SOLO registra
    return !sesion.modulos || sesion.modulos.indexOf(m) >= 0;
  }

  // Un despacho se ve en su sede de origen y, si es traslado, también en la de destino
  const enSedeViaje = (v) => !S.sede || v.sedeId === S.sede || v.destinoSedeId === S.sede;
  const salidaEnSede = (v) => !S.sede || v.sedeId === S.sede;                          // de aquí salieron
  const llegadaEnSede = (v) => !S.sede || (v.destinoSedeId || v.sedeId) === S.sede;    // aquí llegaron
  const viajesValidos = () => db.viajes.filter((v) => !v.anulado && enSedeViaje(v));
  const abiertos = () => viajesValidos().filter((v) => v.estado === 'en_ruta');
  // Las rutas son comunes: cada sede tiene su propia salida abierta por ruta
  function abiertoDeRuta(rutaId, sede) {
    const sd = sede === undefined ? S.sede : sede;
    return db.viajes.find((v) => !v.anulado && v.estado === 'en_ruta' && v.rutaId === rutaId && (!sd || v.sedeId === sd));
  }
  // Crear y editar rutas: solo el administrador de todas las sedes (como los tipos de canasta)
  const puedeRutas = () => esGeneral() && tieneModulo('configuracion');
  const quien = () => ({ id: sesion.id, cedula: sesion.cedula, nombre: sesion.nombre });
  const motivosActivos = () => db.motivos.filter((m) => m.activo).sort(porNombre);

  function tiposPara() {
    const ids = mapa(tiposActivos().map((t) => t.id));
    Array.prototype.slice.call(arguments).forEach((o) => Object.keys(o || {}).forEach((id) => { ids[id] = true; }));
    return tiposOrden(db.tipos.filter((t) => ids[t.id]));
  }
  function diferencia(v) {
    const r = {};
    const ids = mapa(Object.keys(v.salida || {}).concat(Object.keys(v.llegada || {})));
    Object.keys(ids).forEach((id) => { r[id] = ((v.llegada && v.llegada[id]) || 0) - ((v.salida && v.salida[id]) || 0); });
    return r;
  }
  const valores = (o) => Object.keys(o).map((k) => o[k]);
  const faltantesDe = (v) => valores(diferencia(v)).reduce((a, d) => a + (d < 0 ? -d : 0), 0);
  const sobrantesDe = (v) => valores(diferencia(v)).reduce((a, d) => a + (d > 0 ? d : 0), 0);
  const tieneNovedad = (v) => v.estado === 'cerrado' && !!v.novedad;
  const novedadesPendientes = () => viajesValidos().filter((v) => tieneNovedad(v) && v.novedad.estado === 'pendiente');

  function sumaPorTipo(viajes, campo) {
    const r = {};
    viajes.forEach((v) => { const o = v[campo] || {}; Object.keys(o).forEach((id) => { r[id] = (r[id] || 0) + o[id]; }); });
    return r;
  }
  function faltantesPorTipo(viajes) {
    const r = {};
    viajes.forEach((v) => { const d = diferencia(v); Object.keys(d).forEach((id) => { if (d[id] < 0) r[id] = (r[id] || 0) - d[id]; }); });
    return r;
  }
  function cantTexto(o) {
    const partes = tiposPara(o).filter((t) => o && o[t.id]).map((t) => (t.abrev || t.nombre) + ' ' + o[t.id]);
    return partes.length ? partes.join(' · ') : '0';
  }
  // Inventario: conteo físico − faltantes + sobrantes (calculados en el servidor, por sede); en ruta según este equipo
  function inventario(sedeId) {
    const filtro = sedeId === undefined ? enSede : (o) => o.sedeId === sedeId;
    const enRuta = sumaPorTipo(db.viajes.filter((v) => !v.anulado && v.estado === 'en_ruta' && filtro(v)), 'salida');
    const filas = db.inventario.filter(filtro);
    return tiposPara(enRuta).map((t) => {
      const ft = filas.filter((i) => i.tipoId === t.id);
      const tot = (c) => ft.reduce((a, i) => a + (Number(i[c]) || 0), 0);
      const base = tot('cantidad'), perdidas = tot('perdidas'), sobrantes = tot('sobrantes'), traslados = tot('recibidas') - tot('enviadas');
      const fechas = ft.map((i) => i.fecha).filter(Boolean).sort();
      const total = base - perdidas + sobrantes + traslados, ruta = enRuta[t.id] || 0;
      return { t: t, base: base, perdidas: perdidas, sobrantes: sobrantes, traslados: traslados, total: total, enRuta: ruta, enSede: total - ruta,
        fecha: ft.length === 1 ? ft[0].fecha : null, sinConteo: ft.length === 0 || fechas.length < ft.length };
    });
  }

  // Día desde el cual el equipo tiene todos los despachos guardados
  function ventanaDesde() {
    if (!datos || !datos.ahora) return null;
    return sumarDias(dayKey(datos.ahora), -((Number(CFG.diasHistorial) || 40) - 1));
  }
  function filtrarLocal(desde, hasta) {
    const enRango = (iso) => { if (!iso) return false; const d = dayKey(iso); return d >= desde && d <= hasta; };
    return db.viajes.filter((v) => enSedeViaje(v) && (enRango(v.fechaSalida) || enRango(v.fechaLlegada)));
  }
  // Para fechas antiguas el administrador consulta al servidor
  let remoto = {};
  function rangoViajes(desde, hasta) {
    const vent = ventanaDesde();
    if (!esAdmin() || (vent && desde >= vent)) return { lista: filtrarLocal(desde, hasta) };
    const key = desde + '|' + hasta + '|' + S.sede;
    const r = remoto[key];
    if (r && r.estado === 'ok') return { lista: r.lista };
    if (r && r.estado === 'error') return { lista: filtrarLocal(desde, hasta), aviso: 'Sin conexión: se muestran solo los datos guardados en este equipo (desde ' + (vent || '—') + ').' };
    if (!r) {
      remoto[key] = { estado: 'cargando' };
      admin('viajes', { sedeId: S.sede || null, desde: parseDia(desde).toISOString(), hasta: new Date(parseDia(sumarDias(hasta, 1)).getTime() - 1).toISOString() })
        .then((lista) => { remoto[key] = { estado: 'ok', lista: lista || [] }; render(); },
          () => { remoto[key] = { estado: 'error' }; render(); });
    }
    return { lista: [], cargando: true };
  }

  /* =====================================================================
     SINCRONIZACIÓN
     ===================================================================== */
  let sincronizando = null, siguiente = null;
  function sincronizar() {
    if (!token || !configurado()) return Promise.resolve();
    // Si ya hay una en curso, se hace UNA más al terminar y todos los que pidieron esperan a esa
    // (así nadie se queda con datos de antes de su cambio)
    if (sincronizando) {
      if (!siguiente) siguiente = sincronizando.then(() => { siguiente = null; return sincronizar(); });
      return siguiente;
    }
    red.estado = 'sincronizando'; pintarEstado();
    let hasta = 0;
    sincronizando = enviarCola()
      .then(() => { hasta = seqEnvio; return rpc('cc_sync', { p_disp: token, p_dias: Number(CFG.diasHistorial) || 40 }, 30000); })
      .then((res) => {
        datos = res; datos.syncAt = nowISO(); escribirJSON(K.datos, datos);
        // Lo enviado antes de pedir esta descarga ya viene en ella
        enviadas = enviadas.filter((op) => op.seq > hasta); escribirJSON(K.enviadas, enviadas);
        red.estado = 'ok'; red.mensaje = ''; red.ultimaSync = datos.syncAt;
        reconstruir();
        if (sesion && !db.usuarios.some((u) => u.id === sesion.id && u.activo)) { cerrarSesion('Usuario desactivado'); return; }
        if (sesion) {
          const u = db.usuarios.find((x) => x.id === sesion.id);
          sesion.nombre = u.nombre; sesion.rol = u.rol; sesion.sedeId = u.sedeId || null; sesion.modulos = u.modulos || null;
          validarSede();
        }
        refrescarSiSePuede();
      })
      .catch((e) => {
        red.estado = e.tipo === 'red' ? 'offline' : 'error'; red.mensaje = e.mensaje;
        if (e.codigo === 'DISPOSITIVO') desautorizar(e.mensaje);
      })
      .then(() => { sincronizando = null; pintarEstado(); });
    return sincronizando;
  }
  function enviarCola() {
    return cola.filter((op) => !op.error).reduce((p, op) => p.then(() => enviarOp(op)), Promise.resolve());
  }
  function enviarOp(op) {
    let fn, params;
    if (op.tipo === 'salida') { fn = 'cc_salida'; params = { p_disp: token, p_cedula: op.cedula, p_viaje: op.datos }; }
    else if (op.tipo === 'llegada') { fn = 'cc_llegada'; params = { p_disp: token, p_cedula: op.cedula, p_viaje: op.datos }; }
    else { fn = 'cc_log'; params = { p_disp: token, p_cedula: op.cedula, p_accion: op.datos.accion, p_detalle: op.datos.detalle, p_fecha: op.datos.fecha }; }
    return rpc(fn, params).then(() => {
      cola = cola.filter((x) => x.id !== op.id); guardarCola();
      // Se sigue mostrando hasta que una descarga posterior lo traiga del servidor
      if (op.tipo !== 'log') { op.seq = ++seqEnvio; enviadas.push(op); escribirJSON(K.enviadas, enviadas); }
    }, (e) => {
      if (e.tipo === 'red' || e.codigo === 'DISPOSITIVO') throw e;
      if (op.tipo === 'log') { cola = cola.filter((x) => x.id !== op.id); guardarCola(); return; }
      op.error = e.mensaje; guardarCola(); reconstruir();
      toast('Un registro fue rechazado por el servidor: ' + e.mensaje, 'error');
    });
  }
  function desautorizar(msg) {
    token = null; localStorage.removeItem(K.token);
    sesion = null; sessionStorage.removeItem(K.sesion);
    S.act = null; cerrarModal(); render();   // se vuelve a registrar solo
  }
  // Volver a pintar solo si no interrumpe a alguien que está escribiendo
  function refrescarSiSePuede() {
    const activo = document.activeElement;
    const escribiendo = activo && /^(INPUT|TEXTAREA|SELECT)$/.test(activo.tagName);
    if (escribiendo || !$('#modal').hidden) return;
    if (S.view === 'registrar' && (S.reg.rutaId || S.reg.traslado || S.reg.viajeId) && !S.reg.resultado) return; // formulario a medio llenar
    render();
  }
  function pintarEstado() {
    const el = $('#estadoRed');
    if (!el) return;
    const pend = pendientesCola().length, errs = erroresCola().length;
    let cls = 'ok', txt = 'Conectado';
    if (red.estado === 'sincronizando') { cls = 'info'; txt = 'Sincronizando…'; }
    else if (red.estado === 'offline') { cls = 'warn'; txt = 'Sin conexión'; }
    else if (red.estado === 'error') { cls = 'err'; txt = 'Error del servidor'; }
    else if (red.estado === 'desconocido') { cls = 'gris'; txt = 'Conectando…'; }
    if (pend) txt += ' · ' + pend + ' por enviar';
    if (errs) { cls = 'err'; txt += ' · ' + errs + ' con error'; }
    el.className = 'estado-red ' + cls;
    el.textContent = '● ' + txt;
    el.title = (red.mensaje ? red.mensaje + ' — ' : '') + 'Última sincronización: ' + (red.ultimaSync ? fmtFecha(red.ultimaSync) : 'nunca') + '. Toque para sincronizar.';
  }

  /* =====================================================================
     SESIÓN
     ===================================================================== */
  let sesion = null;
  function cargarSesion() {
    const s = (() => { try { return JSON.parse(sessionStorage.getItem(K.sesion)); } catch (e) { return null; } })();
    const u = s && db.usuarios.find((x) => x.id === s.id && x.activo);
    if (u) { sesion = datosSesion(u, s.claveHash); S.sede = s.sede != null ? s.sede : sedeInicial(); validarSede(); }
  }
  const datosSesion = (u, claveHash) => ({ id: u.id, cedula: u.cedula, nombre: u.nombre, rol: u.rol, sedeId: u.sedeId || null, modulos: u.modulos || null, claveHash: claveHash || null });
  function guardarSesion() { sessionStorage.setItem(K.sesion, JSON.stringify({ id: sesion.id, claveHash: sesion.claveHash, sede: S.sede })); }
  function sedeInicial() {
    const l = sedesPermitidas();
    if (l.length === 1) return l[0].id;
    const ult = localStorage.getItem(K.sede);
    if (ult && l.some((s) => s.id === ult)) return ult;
    return '';                                    // '' = todas (o elegir al registrar)
  }
  function validarSede() {
    const l = sedesPermitidas();
    if (S.sede && !l.some((s) => s.id === S.sede)) S.sede = l.length === 1 ? l[0].id : '';
    if (!S.sede && l.length === 1) S.sede = l[0].id;
  }
  function primeraVista() { const m = MODULOS.find((x) => tieneModulo(x[0])); return m ? m[0] : 'registrar'; }
  function iniciarSesion(u, claveHash) {
    sesion = datosSesion(u, claveHash);
    S.sede = sedeInicial();
    guardarSesion();
    registrarEvento('Inicio de sesión', db.dispositivo);
    S.view = tieneModulo('resumen') ? 'resumen' : primeraVista();
    resetReg(); reiniciarInactividad(); render();
  }
  function cerrarSesion(motivo) {
    if (sesion) registrarEvento('Cierre de sesión', motivo || '');
    sesion = null; sessionStorage.removeItem(K.sesion);
    cerrarModal(); render();
  }
  let tInactividad = null;
  function reiniciarInactividad() {
    clearTimeout(tInactividad);
    const min = db ? Number(db.config.minutosInactividad) || 0 : 0;
    if (sesion && min > 0) tInactividad = setTimeout(() => { cerrarSesion('Por inactividad'); toast('Sesión cerrada por inactividad', 'info'); }, min * 60000);
  }
  ['click', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, reiniciarInactividad, false));

  // Acciones de administrador: siempre en línea
  function admin(accion, d) {
    return rpc('cc_admin', { p_disp: token, p_cedula: sesion.cedula, p_clave_hash: sesion.claveHash, p_accion: accion, p_datos: d || {} })
      .catch((e) => {
        if (e.codigo === 'DISPOSITIVO') desautorizar(e.mensaje);
        throw { tipo: e.tipo, codigo: e.codigo, mensaje: e.tipo === 'red' ? 'Esta acción necesita internet. Verifique la conexión e intente de nuevo.' : e.mensaje };
      });
  }
  // Ejecuta una acción de admin, sincroniza y muestra el resultado (para usar dentro de modales)
  function accionAdmin(accion, d, msgOk) {
    return admin(accion, d).then((r) => {
      remoto = {};
      return sincronizar().then(() => { render(); if (msgOk) toast(msgOk); return r; });
    }, (e) => { toast(e.mensaje, 'error'); throw e; });
  }

  /* =====================================================================
     ESTADO DE PANTALLA
     ===================================================================== */
  const S = {
    view: 'registrar', reg: null, fecha: hoy(), sede: '',
    filtro: { desde: sumarDias(hoy(), -6), hasta: hoy(), ruta: '', estado: '', usuario: '' },
    novFiltro: 'pendiente', cfg: 'rutas', bitFiltro: '', bitacora: null, equipos: null,
    act: null // pantalla de activación del equipo
  };
  function resetReg() { S.reg = { rutaId: null, busca: '', traslado: false, destinoId: '', viajeId: null, mov: null, cant: {}, avisoDif: false, motivoId: '', obs: '', resultado: null }; }
  resetReg();

  /* =====================================================================
     MODAL / AVISOS
     ===================================================================== */
  let botonesModal = [];
  function abrirModal(titulo, cuerpo, botones) {
    botones = botones || [{ txt: 'Cerrar' }];
    const m = $('#modal');
    botonesModal = botones;
    m.innerHTML = '<form class="modal-card" data-modal-form novalidate><h3>' + esc(titulo) + '</h3><div class="modal-body">' + cuerpo + '</div>' +
      '<div class="modal-actions">' + botones.map((b, i) => '<button type="button" class="btn ' + (b.cls || '') + '" data-modal-btn="' + i + '">' + esc(b.txt) + '</button>').join('') + '</div></form>';
    m.hidden = false;
    const primero = $('.modal-body input, .modal-body select, .modal-body textarea', m) || $('.modal-actions .btn:last-child', m);
    if (primero) primero.focus();
  }
  function cerrarModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; botonesModal = []; }
  function ejecutarBotonModal(i) {
    const b = botonesModal[i];
    if (!b) return;
    if (!b.fn) { cerrarModal(); return; }
    const r = b.fn($('#modal'));
    if (r && typeof r.then === 'function') {
      const btns = $$('#modal .btn');
      btns.forEach((x) => { x.disabled = true; });
      const btn = $('#modal [data-modal-btn="' + i + '"]'); const txt = btn ? btn.textContent : '';
      if (btn) btn.textContent = 'Guardando…';
      r.then((v) => { if (v !== false) cerrarModal(); }, () => {
        btns.forEach((x) => { x.disabled = false; }); if (btn) btn.textContent = txt;
      });
      return;
    }
    if (r !== false) cerrarModal();
  }
  function confirmar(titulo, html, txtOk, fn, cls) { abrirModal(titulo, html, [{ txt: 'Cancelar', cls: 'ghost' }, { txt: txtOk, cls: cls || 'primary', fn: fn }]); }
  function toast(msg, tipo) {
    tipo = tipo || 'ok';
    const t = document.createElement('div');
    t.className = 'toast ' + tipo; t.textContent = msg;
    const c = $('#toasts'); c.appendChild(t);
    while (c.children.length > 3) c.removeChild(c.firstElementChild);
    setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, tipo === 'error' ? 5000 : 3500);
  }
  const vacio = (ico, titulo, texto) => '<div class="vacio"><div class="ico">' + ico + '</div><h3>' + esc(titulo) + '</h3><p>' + esc(texto || '') + '</p></div>';
  const cargando = (txt) => '<div class="vacio"><div class="girando"></div><p>' + esc(txt || 'Cargando…') + '</p></div>';

  /* =====================================================================
     RENDER PRINCIPAL
     ===================================================================== */
  const esAdmin = () => !!sesion && sesion.rol === 'admin';
  const enLinea = () => red.estado === 'ok' || red.estado === 'sincronizando';

  function render() {
    const app = $('#app');
    if (!configurado()) { app.innerHTML = vSinConfig(); return; }
    if (!token) { app.innerHTML = vActivacion(); return; }
    if (!datos) {
      app.innerHTML = pantallaCentro('<h1>Descargando datos…</h1>' + (red.estado === 'offline' || red.estado === 'error'
        ? '<div class="aviso err">' + esc(red.mensaje || 'Sin conexión') + '</div><p>La primera vez el equipo necesita internet para descargar rutas y usuarios.</p><button class="btn primary big block" data-act="sincronizar">Reintentar</button>'
        : cargando('Conectando con el servidor…')));
      return;
    }
    if (!sesion) { app.innerHTML = vLogin(); pintarEstado(); setTimeout(() => { const i = $('#app input[name=cedula]'); if (i) i.focus(); }, 30); return; }
    const tabs = MODULOS.filter((m) => tieneModulo(m[0]));
    if (!tabs.some((t) => t[0] === S.view)) S.view = tabs.length ? tabs[0][0] : 'registrar';
    const pend = novedadesPendientes().length;
    const permitidas = sedesPermitidas();
    const selSede = permitidas.length > 1
      ? '<select class="sel-sede" data-chg="sede" aria-label="Sede">' + (esAdmin() ? '<option value="">Todas las sedes</option>' : '<option value="">— Elija sede —</option>') +
        permitidas.map((s) => '<option value="' + s.id + '"' + (S.sede === s.id ? ' selected' : '') + '>' + esc(s.nombre) + '</option>').join('') + '</select>'
      : esc(permitidas.length ? permitidas[0].nombre : 'Sin sede asignada');
    app.innerHTML =
      '<header class="top">' +
        '<div class="marca"><img src="icons/icon.svg" alt=""><div>Control de Canastas<small>' + selSede + '</small></div></div>' +
        '<button type="button" id="estadoRed" class="estado-red" data-act="sincronizar"></button>' +
        '<div class="usuario">' + esc(sesion.nombre) + '<small>CC ' + esc(sesion.cedula) + ' · ' + (esAdmin() ? 'Administrador' : 'Operador') + '</small></div>' +
        '<div class="top-btns"><button class="btn small" data-act="instalar" id="btnInstalar"' + (eventoInstalar ? '' : ' hidden') + '>Instalar</button>' +
        '<button class="btn small" data-act="salir">Salir</button></div>' +
      '</header>' +
      (tabs.length > 1 ? '<nav class="tabs">' + tabs.map((t) => '<button class="' + (S.view === t[0] ? 'activo' : '') + '" data-act="vista" data-v="' + t[0] + '">' + t[1] +
        (t[0] === 'novedades' && pend ? '<span class="badge">' + pend + '</span>' : '') + '</button>').join('') + '</nav>' : '') +
      '<main class="main">' + avisoCola() + VISTAS[S.view]() + '</main>';
    pintarEstado();
    if (S.view === 'registrar' && S.reg.mov && !S.reg.resultado) actualizarConteo();
  }

  const pantallaCentro = (html) => '<div class="login-wrap"><div class="card login-card"><img class="logo" src="icons/icon.svg" alt="">' + html + '</div></div>';

  function avisoCola() {
    const errs = erroresCola();
    if (!errs.length) return '';
    return '<div class="aviso err"><b>⚠ ' + errs.length + ' registro(s) de este equipo fueron rechazados por el servidor</b>' +
      errs.map((op) => {
        const ruta = op.datos.rutaNombre || (db.viajes.find((v) => v.id === op.datos.id) || {}).rutaNombre || '';
        return '<div class="op-error"><span>' + (op.tipo === 'salida' ? 'Salida' : 'Llegada') + ' ' + esc(ruta) + ' · ' + fmtFecha(op.creado) +
          ' · ' + cantTexto(op.datos.salida || op.datos.llegada) + '<br><small>' + esc(op.error) + '</small></span>' +
          '<button class="btn small" data-act="descartarOp" data-id="' + op.id + '">Descartar</button></div>';
      }).join('') + '<small>Revise con el administrador y vuelva a registrar si es necesario.</small></div>';
  }

  /* =====================================================================
     PANTALLAS: CONFIGURACIÓN DEL EQUIPO Y LOGIN
     ===================================================================== */
  function vSinConfig() {
    return pantallaCentro('<h1>Falta configurar</h1><p>Edite el archivo <b>js/config.js</b> y escriba la URL y la clave pública (anon) de su proyecto de Supabase.</p>');
  }

  function vActivacion() {
    if (!S.act) {
      S.act = { estado: 'cargando' };
      rpc('cc_estado', {}).then((r) => { S.act = { estado: 'listo', configurado: r.configurado, sede: r.sede }; render(); },
        (e) => { S.act = { estado: 'error', mensaje: e.mensaje }; render(); });
    }
    const a = S.act;
    if (a.estado === 'cargando') return pantallaCentro('<h1>Control de Canastas</h1>' + cargando('Conectando con el servidor…'));
    if (a.estado === 'error') {
      return pantallaCentro('<h1>Sin conexión</h1><div class="aviso err">' + esc(a.mensaje) + '</div>' +
        '<p>La primera vez que se abre en este equipo se necesita internet.</p><button class="btn primary big block" data-act="reintentarActivacion">Reintentar</button>');
    }
    if (!a.configurado) {
      return '<div class="login-wrap"><div class="card login-card setup-card"><img class="logo" src="icons/icon.svg" alt="">' +
        '<h1>Bienvenido</h1><p class="muted">Configuración inicial: cree la sede y el usuario administrador.</p>' +
        '<form data-form="setup" autocomplete="off">' +
        '<label>Nombre de la primera sede<input name="sede" placeholder="Ej: Sede Principal"><span class="help">Luego podrá crear más sedes en Configuración.</span></label>' +
        '<label>Cédula del administrador<input name="cedula" type="tel"></label>' +
        '<label>Nombre completo<input name="nombre"></label>' +
        '<label>Clave (mínimo 4)<input name="clave" type="password"></label>' +
        '<label>Repita la clave<input name="clave2" type="password"></label>' +
        '<button class="btn primary big block">Crear y empezar</button></form></div></div>';
    }
    // El equipo se registra solo, sin administrador
    if (!a.registrando) {
      a.registrando = true;
      rpc('cc_equipo', { p_dispositivo: nombreEquipo() })
        .then((r) => activado(r.token, 'Listo. Ingrese con su cédula.'), (e) => { S.act = { estado: 'error', mensaje: e.mensaje }; render(); });
    }
    return pantallaCentro('<h1>Control de Canastas</h1>' + cargando('Preparando el equipo…'));
  }

  function vLogin() {
    return pantallaCentro('<h1>Control de Canastas</h1><p class="muted">' + esc(db.dispositivoSede ? nombreSede(db.dispositivoSede) : 'Todas las sedes') + '</p>' +
      '<form data-form="login" autocomplete="off">' +
      '<label>Número de cédula<input name="cedula" type="tel" placeholder="Digite su cédula"></label>' +
      '<div id="claveBox" hidden><label>Clave<input name="clave" type="password"></label></div>' +
      '<button class="btn primary big block">Ingresar</button></form>' +
      '<p class="estado-login"><button type="button" id="estadoRed" class="estado-red" data-act="sincronizar"></button></p>');
  }

  // Nombre automático del equipo (solo para la lista de equipos autorizados): tipo + fecha de activación
  function nombreEquipo() {
    const ua = navigator.userAgent || '';
    const tipo = /Android/i.test(ua) ? (/Mobile/i.test(ua) ? 'Celular Android' : 'Terminal Android')
      : /iPhone|iPad|iPod/i.test(ua) ? 'iPhone / iPad'
      : /Windows/i.test(ua) ? 'PC Windows' : /Macintosh/i.test(ua) ? 'Mac' : /Linux/i.test(ua) ? 'Equipo Linux' : 'Equipo';
    return tipo + ' · ' + fmtFecha(nowISO());
  }

  /* =====================================================================
     REGISTRAR SALIDA / LLEGADA
     ===================================================================== */
  function vRegistrar() {
    const r = S.reg;
    if (r.resultado) return vComprobante();
    const permitidas = sedesPermitidas();
    if (!permitidas.length) return '<section class="card">' + vacio('🏢', 'Sin sede disponible', 'Su usuario o este equipo no tienen una sede activa asignada. Consulte al administrador.') + '</section>';
    if (!tiposActivos().length) return '<section class="card">' + vacio('🧺', 'No hay tipos de canasta activos', 'El administrador debe activar al menos uno.') + '</section>';

    let n = 0;
    const lbl = (txt) => '<span class="lbl"><span class="n">' + (++n) + '</span>' + txt + '</span>';
    const fin = '</div></section>';
    let h = '<section class="card form-reg"><h2>Registro de canastas</h2>' +
      '<p class="quien">Registra: <b>' + esc(sesion.nombre) + '</b> · CC ' + esc(sesion.cedula) + '</p><div class="campos">';

    // Sede (solo si hay que elegirla)
    if (!S.sede) {
      return h + '<label class="campo">' + lbl('Sede *') + '<select data-chg="sede"><option value="">— Seleccione la sede —</option>' +
        permitidas.map((s) => '<option value="' + s.id + '">' + esc(s.nombre) + '</option>').join('') + '</select></label>' + fin;
    }
    const rutas = db.rutas.filter((x) => x.activo).sort(porNombre);   // las rutas son las mismas en todas las sedes
    const otrasSedes = sedesActivas().filter((s) => s.id !== S.sede);
    const porRecibir = db.viajes.filter((v) => !v.anulado && v.estado === 'en_ruta' && v.destinoSedeId === S.sede)
      .sort((a, b) => (a.fechaSalida < b.fechaSalida ? -1 : 1));
    const elegido = r.rutaId || r.traslado || r.viajeId;

    // Traslados de otras sedes que llegan a esta (aquí se cuentan)
    if (!elegido && porRecibir.length) {
      h += '<div class="campo recibir"><span class="lbl">🚚 Traslados por recibir (' + porRecibir.length + ')</span><div class="bs-lista">' +
        porRecibir.map((v) => '<button type="button" class="bs-item" data-act="recibirTraslado" data-id="' + v.id + '">' +
          '<span class="bs-nom">Desde ' + esc(nombreSede(v.sedeId)) + '<small>Salió ' + fmtFecha(v.fechaSalida) + ' · ' + esc(v.salidaPor.nombre) +
          (db.config.mostrarSalida ? ' · ' + sum(v.salida) + ' canastas' : '') + '</small></span><span class="chip warn">Por recibir</span></button>').join('') +
        '</div></div>';
    }
    // Casilla de traslado (enviar canastas a otra sede)
    if (!r.rutaId && !r.viajeId && otrasSedes.length) {
      h += '<label class="check-traslado' + (r.traslado ? ' activo' : '') + '"><input type="checkbox" data-chg="trasladoReg"' + (r.traslado ? ' checked' : '') + '>' +
        '<span><b>🚚 Traslado a otra sede</b><small>Las canastas se envían a otra sede y allá registran la llegada</small></span></label>';
    }

    let vj = null; // despacho abierto que se va a recibir (llegada)
    if (r.traslado) {
      // ---- TRASLADO: sede destino en lugar de ruta
      h += '<label class="campo">' + lbl('Sede destino *') + '<select data-chg="destinoReg" id="selDestino"><option value="">— ¿A qué sede van? —</option>' +
        otrasSedes.map((s) => '<option value="' + s.id + '"' + (r.destinoId === s.id ? ' selected' : '') + '>' + esc(s.nombre) + '</option>').join('') + '</select>' +
        (r.destinoId ? '<span class="help">Salen de <b>' + esc(nombreSede(S.sede)) + '</b> hacia <b>' + esc(nombreSede(r.destinoId)) + '</b>. ' + esc(nombreSede(r.destinoId)) + ' registra la llegada y el conteo.</span>' : '') + '</label>';
      if (!r.destinoId) return h + fin;
      r.mov = 'salida';
    } else if (r.viajeId) {
      // ---- RECIBIR un traslado
      vj = viajeLlegada();
      if (!vj) { resetReg(); return vRegistrar(); }
      h += '<div class="campo">' + lbl('Traslado que llega') + '<div class="ruta-elegida"><div class="re-txt"><strong>Desde ' + esc(nombreSede(vj.sedeId)) + '</strong>' +
        '<small>Salió ' + fmtFecha(vj.fechaSalida) + ' · registró ' + esc(vj.salidaPor.nombre) + '</small><span class="chip warn">Por recibir</span></div>' +
        '<button type="button" class="btn small" data-act="cambiarRutaB">Cambiar</button></div></div>';
      r.mov = 'llegada';
    } else {
      // ---- RUTA: buscador o la ruta ya elegida
      const ruta = r.rutaId ? rutaPorId(r.rutaId) : null;
      if (!ruta) {
        if (!rutas.length) {
          return h + '</div>' + vacio('🛣', 'No hay rutas creadas', puedeRutas() ? 'Cree las rutas en Configuración → Rutas.' : 'Pida al administrador que cree las rutas.') +
            (puedeRutas() ? '<div class="acciones centro"><button class="btn primary" data-act="irConfig" data-c="rutas">Crear rutas</button></div>' : '') + '</section>';
        }
        return h + '<div class="campo">' + lbl('Ruta *') +
          '<div class="buscador"><input type="text" id="buscaRuta" data-in="buscaRuta" value="' + esc(r.busca) + '" placeholder="🔍 Escriba para buscar la ruta…" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Buscar ruta">' +
          '<button type="button" class="bs-x" data-act="borrarBusca" aria-label="Borrar búsqueda"' + (r.busca ? '' : ' hidden') + '>×</button></div>' +
          '<div class="bs-lista" id="bsLista">' + listaRutas(rutas, r.busca) + '</div></div>' + fin;
      }
      const ab = abiertoDeRuta(ruta.id);
      h += '<div class="campo">' + lbl('Ruta *') + '<div class="ruta-elegida"><div class="re-txt"><strong>' + esc(ruta.nombre) + '</strong>' +
        (ruta.codigo || ruta.descripcion ? '<small>' + esc([ruta.codigo, ruta.descripcion].filter(Boolean).join(' · ')) + '</small>' : '') +
        '<span class="chip ' + (ab ? 'warn' : 'ok') + '">' + (ab ? 'En ruta' : 'En sede') + '</span></div>' +
        '<button type="button" class="btn small" data-act="cambiarRutaB">Cambiar</button></div></div>';
      if ((r.mov === 'salida' && ab) || (r.mov === 'llegada' && !ab)) r.mov = null;

      // Movimiento
      const botonMov = (m, ico, tit, sub, subNo, habil) =>
        '<button type="button" class="mov-opc ' + m + (r.mov === m ? ' sel' : '') + '" data-act="elegirMovB" data-mov="' + m + '"' + (habil ? '' : ' disabled') + ' aria-pressed="' + (r.mov === m) + '">' +
          '<span class="mo-ico">' + (r.mov === m ? '✓' : ico) + '</span><span class="mo-tit">' + tit + '</span><span class="mo-sub">' + (habil ? sub : subNo) + '</span></button>';
      h += '<div class="campo">' + lbl('Movimiento *') + '<div class="mov-opciones">' +
        botonMov('salida', '↑', 'SALIDA', 'Sale a la ruta', 'Ya está en ruta', !ab) +
        botonMov('llegada', '↓', 'LLEGADA', 'Entra a la sede', 'Primero la salida', !!ab) + '</div>' +
        '<span class="help">' + (ab ? 'Esta ruta salió ' + fmtFecha(ab.fechaSalida) + ' (registró ' + esc(ab.salidaPor.nombre) + '). Registre su llegada.' : 'Esta ruta está en la sede. Registre su salida.') + '</span></div>';
      if (!r.mov) return h + fin;
      vj = ab;
    }

    // Cantidades
    const mostrar = !!db.config.mostrarSalida;
    if (r.mov === 'salida') {
      h += '<div class="campo">' + lbl('Cantidad EXACTA de canastas que ' + (r.traslado ? 'se trasladan' : 'salen') + ' *') +
        '<table class="cant-tabla"><tbody>' + tiposActivos().map((t) => '<tr><td class="tipo">' + esc(t.nombre) + '</td><td class="num">' + stepper(t.id, r.cant[t.id]) + '</td></tr>').join('') + '</tbody></table>' +
        '<div class="total-bar"><span>Total que sale</span><span><strong id="totalCant">' + sum(limpiarCant(r.cant)) + '</strong> canastas</span></div></div>';
    } else {
      const tipos = tiposPara(vj.salida);
      const verNov = r.avisoDif || (mostrar && hayDiferenciaActual(vj) && sum(limpiarCant(r.cant)) > 0);
      h += '<div class="campo">' + lbl('Canastas que LLEGARON *') +
        (mostrar ? '<span class="help">Salieron ' + sum(vj.salida) + ' canastas.</span>' : '<span class="help">Cuéntelas y digite lo que llegó.</span>') +
        '<table class="cant-tabla"><thead><tr><th>Tipo</th>' + (mostrar ? '<th class="num">Salieron</th>' : '') + '<th class="num">Llegaron</th>' + (mostrar ? '<th class="num">Dif.</th>' : '') + '</tr></thead><tbody>' +
        tipos.map((t) => '<tr><td class="tipo">' + esc(t.nombre) + '</td>' + (mostrar ? '<td class="num salieron">' + (vj.salida[t.id] || 0) + '</td>' : '') +
          '<td class="num">' + stepper(t.id, r.cant[t.id]) + '</td>' + (mostrar ? '<td class="num"><span class="dif" id="dif-' + t.id + '"></span></td>' : '') + '</tr>').join('') +
        '</tbody></table>' +
        '<div class="total-bar"><span>Total que llegó: <strong id="totalCant">' + sum(limpiarCant(r.cant)) + '</strong></span><span id="difResumen"></span></div></div>' +
        // Novedad: aparece cuando no coincide
        '<div class="nov-box" id="novBox"' + (verNov ? '' : ' hidden') + '>' +
          '<p class="alerta">⚠ ' + (mostrar ? 'Hay diferencia entre lo que salió y lo que llegó. Explique por qué.' : 'El conteo NO coincide con lo que salió. Vuelva a contar. Si el conteo es correcto, explique la novedad.') + '</p>' +
          '<label class="campo">' + lbl('Motivo de la novedad *') + '<select data-in="motivo"><option value="">— Seleccione el motivo —</option>' +
            motivosActivos().map((m) => '<option value="' + m.id + '"' + (r.motivoId === m.id ? ' selected' : '') + '>' + esc(m.nombre) + '</option>').join('') + '</select></label>' +
          '<label class="campo">' + lbl('Observación: ¿por qué no llegaron? *') + '<textarea data-in="obs" rows="3" placeholder="Ej: El cliente Tienda La 14 se quedó con 2 canastas grandes">' + esc(r.obs) + '</textarea>' +
            '<span class="help" id="obsCont"></span></label>' +
        '</div>';
    }
    const txtBoton = r.mov === 'salida' ? (r.traslado ? 'Registrar traslado' : 'Registrar salida') : (r.viajeId ? 'Registrar recepción' : 'Registrar llegada');
    return h + '</div><div class="acciones"><button class="btn ghost" data-act="nuevoRegistro">Limpiar</button>' +
      '<button class="btn primary big" data-act="' + (r.mov === 'salida' ? 'guardarSalida' : 'guardarLlegada') + '">' + txtBoton + '</button></div></section>';
  }

  // Despacho abierto que se está recibiendo: un traslado elegido o la salida de la ruta elegida
  function viajeLlegada() {
    if (S.reg.viajeId) return db.viajes.find((v) => v.id === S.reg.viajeId && !v.anulado && v.estado === 'en_ruta') || null;
    return S.reg.rutaId ? abiertoDeRuta(S.reg.rutaId) : null;
  }

  function stepper(tid, val) {
    return '<div class="stepper"><button type="button" class="st-btn" data-act="step" data-t="' + tid + '" data-d="-1" aria-label="Restar uno">−</button>' +
      '<input type="number" min="0" max="99999" step="1" pattern="[0-9]*" data-in="cant" data-t="' + tid + '" value="' + (val || 0) + '" aria-label="Cantidad">' +
      '<button type="button" class="st-btn" data-act="step" data-t="' + tid + '" data-d="1" aria-label="Sumar uno">+</button></div>';
  }

  // Texto sin tildes y en minúscula, para buscar sin importar cómo se escriba
  const TILDES = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n' };
  function normal(t) { return String(t || '').toLowerCase().replace(/[áéíóúüñ]/g, (c) => TILDES[c]).replace(/\s+/g, ' ').trim(); }
  function rutasFiltradas(rutas, q) {
    const pal = normal(q).split(' ').filter(Boolean);
    return rutas.filter((ru) => { const t = normal([ru.nombre, ru.codigo, ru.descripcion].join(' ')); return pal.every((p) => t.indexOf(p) >= 0); });
  }
  function listaRutas(rutas, q) {
    const l = rutasFiltradas(rutas, q);
    if (!l.length) return '<p class="bs-nada">No se encontró ninguna ruta con «' + esc(q) + '».</p>';
    return (q ? '<p class="bs-cuenta">' + l.length + ' de ' + rutas.length + ' rutas</p>' : '') +
      l.map((ru, i) => {
        const ab = abiertoDeRuta(ru.id);
        return '<button type="button" class="bs-item' + (i === 0 && q ? ' primero' : '') + '" data-act="elegirRutaB" data-id="' + ru.id + '">' +
          '<span class="bs-nom">' + esc(ru.nombre) + (ru.codigo || ru.descripcion ? '<small>' + esc([ru.codigo, ru.descripcion].filter(Boolean).join(' · ')) + '</small>' : '') + '</span>' +
          '<span class="chip ' + (ab ? 'warn' : 'ok') + '">' + (ab ? 'En ruta' : 'En sede') + '</span></button>';
      }).join('');
  }
  function rutasDeSede() { return db.rutas.filter((x) => x.activo).sort(porNombre); }

  function guardarTraslado() {
    const dest = S.reg.destinoId, origen = S.sede;
    if (!dest) { toast('Seleccione la sede destino', 'error'); return; }
    const cant = limpiarCant(S.reg.cant);
    if (!sum(cant)) { toast('Digite la cantidad de canastas que se trasladan', 'error'); enfocarPaso(); return; }
    const nom = 'Traslado ' + nombreSede(origen) + ' → ' + nombreSede(dest);
    confirmar('Confirmar traslado', '<dl class="resumen-reg"><dt>Sale de</dt><dd>' + esc(nombreSede(origen)) + '</dd><dt>Va para</dt><dd><b>' + esc(nombreSede(dest)) + '</b></dd>' +
      '<dt>Movimiento</dt><dd>🚚 TRASLADO</dd><dt>Registra</dt><dd><b>' + esc(sesion.nombre) + '</b> · CC ' + esc(sesion.cedula) + '</dd></dl>' + tablaCant(cant) +
      '<p class="espacio-v">' + esc(nombreSede(dest)) + ' registrará la llegada y el conteo. ¿Los datos son correctos? Después no se pueden modificar.</p>',
    'Sí, registrar traslado', () => {
      const id = uuid();
      agregarOp('salida', { id: id, sedeId: origen, destinoSedeId: dest, rutaId: null, rutaNombre: nom, salida: cant, fechaSalida: nowISO(), salidaPor: quien() });
      S.reg.resultado = { tipo: 'salida', viajeId: id };
      render(); window.scrollTo(0, 0);
    });
  }

  // Pone el cursor en la primera cantidad (útil en terminales RF con teclado)
  function enfocarPaso() { const el = $('.stepper input'); if (el) el.focus(); }

  function limpiarCant(c) { const r = {}; Object.keys(c || {}).forEach((id) => { const x = num(c[id]); if (x > 0) r[id] = x; }); return r; }
  function hayDiferenciaActual(v) { const d = diferencia({ salida: v.salida, llegada: limpiarCant(S.reg.cant) }); return Object.keys(d).some((k) => d[k] !== 0); }

  // Actualiza totales y diferencias sin redibujar (no se pierde el foco)
  function actualizarConteo() {
    const tot = $('#totalCant');
    if (tot) tot.textContent = sum(limpiarCant(S.reg.cant));
    if (S.reg.mov !== 'llegada') return;
    const v = viajeLlegada();
    if (!v) return;
    const mostrar = !!db.config.mostrarSalida;
    const dif = diferencia({ salida: v.salida, llegada: limpiarCant(S.reg.cant) });
    let falt = 0, sobr = 0;
    Object.keys(dif).forEach((id) => {
      const d = dif[id];
      if (d < 0) falt -= d; else sobr += d;
      const el = $('#dif-' + id);
      if (el) { el.textContent = d === 0 ? '✓ 0' : d > 0 ? '+' + d : String(d); el.className = 'dif ' + (d < 0 ? 'neg' : d > 0 ? 'pos' : 'cero'); }
    });
    const res = $('#difResumen');
    if (res) {
      res.innerHTML = !mostrar ? '' : falt || sobr
        ? '<span class="chip err">' + [falt ? 'Faltan ' + falt : '', sobr ? 'Sobran ' + sobr : ''].filter(Boolean).join(' · ') + '</span>'
        : '<span class="chip ok">✓ Completo</span>';
    }
    const box = $('#novBox');
    if (mostrar && box) box.hidden = !((falt || sobr) && (S.reg.avisoDif || sum(limpiarCant(S.reg.cant)) > 0));
    const cont = $('#obsCont');
    if (cont) {
      const min = Number(db.config.minObs) || 0, n = S.reg.obs.trim().length;
      cont.textContent = n < min ? 'Faltan ' + (min - n) + ' caracteres (mínimo ' + min + ')' : '✓';
    }
  }

  function tablaCant(salida, llegada, mostrarSalida) {
    if (mostrarSalida === undefined) mostrarSalida = true;
    const conLlegada = llegada !== undefined && llegada !== null;
    const tipos = tiposPara(salida, llegada);
    const cel = (d) => '<span class="dif ' + (d < 0 ? 'neg' : d > 0 ? 'pos' : 'cero') + '">' + (d > 0 ? '+' : '') + d + '</span>';
    return '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Tipo</th>' + (mostrarSalida ? '<th class="n">Salieron</th>' : '') +
      (conLlegada ? '<th class="n">Llegaron</th>' : '') + (conLlegada && mostrarSalida ? '<th class="n">Dif.</th>' : '') + '</tr></thead><tbody>' +
      tipos.map((t) => {
        const s = (salida && salida[t.id]) || 0, l = (llegada && llegada[t.id]) || 0;
        return '<tr><td>' + esc(t.nombre) + '</td>' + (mostrarSalida ? '<td class="n">' + s + '</td>' : '') + (conLlegada ? '<td class="n">' + l + '</td>' : '') +
          (conLlegada && mostrarSalida ? '<td class="n">' + cel(l - s) + '</td>' : '') + '</tr>';
      }).join('') + '</tbody><tfoot><tr><td>Total</td>' + (mostrarSalida ? '<td class="n">' + sum(salida) + '</td>' : '') +
      (conLlegada ? '<td class="n">' + sum(llegada) + '</td>' : '') + (conLlegada && mostrarSalida ? '<td class="n">' + (sum(llegada) - sum(salida)) + '</td>' : '') +
      '</tr></tfoot></table></div>';
  }

  function vComprobante() {
    const res = S.reg.resultado;
    const v = db.viajes.find((x) => x.id === res.viajeId);
    if (!v) { resetReg(); return vRegistrar(); }
    const esSalida = res.tipo === 'salida';
    const nov = !esSalida && v.novedad;
    const enviado = !cola.some((op) => op.datos && op.datos.id === v.id && op.tipo === res.tipo);
    return '<section class="card comprobante"><div class="check-ico' + (nov ? ' warn' : '') + '">' + (nov ? '!' : '✓') + '</div>' +
      '<h2>' + (esSalida ? (v.destinoSedeId ? 'Traslado registrado' : 'Salida registrada') : (v.destinoSedeId ? 'Traslado recibido' : 'Llegada registrada') + (nov ? ' CON NOVEDAD' : ' sin novedad')) + '</h2>' +
      '<p>' + (enviado ? '<span class="chip ok">✓ Enviado al servidor</span>' : '<span class="chip warn">⏳ Guardado en el equipo. Se enviará cuando haya conexión.</span>') + '</p>' +
      '<dl><dt>Sede</dt><dd>' + esc(nombreSede(v.sedeId)) + '</dd>' + (v.destinoSedeId ? '<dt>Destino</dt><dd>' + esc(nombreSede(v.destinoSedeId)) + '</dd>' : '<dt>Ruta</dt><dd>' + esc(v.rutaNombre) + '</dd>') + '<dt>Fecha</dt><dd>' + fmtFecha(esSalida ? v.fechaSalida : v.fechaLlegada) + '</dd>' +
      '<dt>Registró</dt><dd>' + esc(sesion.nombre) + ' · CC ' + esc(sesion.cedula) + '</dd>' +
      (nov ? '<dt>Motivo</dt><dd>' + esc(v.novedad.motivo) + '</dd><dt>Observación</dt><dd>' + esc(v.novedad.observacion) + '</dd>' : '') + '</dl>' +
      '<div class="espacio-v">' + (esSalida ? tablaCant(v.salida) : tablaCant(v.salida, v.llegada, !!db.config.mostrarSalida || esAdmin())) + '</div>' +
      '<div class="acciones centro"><button class="btn" data-act="salir">Cerrar sesión</button><button class="btn primary big" data-act="nuevoRegistro">Registrar otro movimiento</button></div></section>';
  }

  /* =====================================================================
     LISTAS DE EVENTOS
     ===================================================================== */
  function eventosDe(viajes) {
    const ev = [];
    viajes.forEach((v) => {
      ev.push({ v: v, tipo: 'salida', fecha: v.fechaSalida, quien: v.salidaPor, cant: v.salida });
      if (v.estado === 'cerrado') ev.push({ v: v, tipo: 'llegada', fecha: v.fechaLlegada, quien: v.llegadaPor, cant: v.llegada });
    });
    return ev.sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  }
  function tablaEventos(eventos, conQuien) {
    return '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Fecha</th><th>Ruta</th><th>Movimiento</th>' + (conQuien ? '<th>Registró</th>' : '') +
      '<th>Canastas</th><th class="n">Total</th><th>Novedad</th></tr></thead><tbody>' +
      eventos.map((e) => '<tr><td class="nowrap">' + fmtFecha(e.fecha) + (e.v.pendiente ? ' <span title="Pendiente por enviar">⏳</span>' : '') + '</td><td>' + esc(e.v.rutaNombre) + '</td>' +
        '<td>' + (e.tipo === 'salida' ? '<span class="chip info">⬆ Salida</span>' : '<span class="chip ok">⬇ Llegada</span>') + '</td>' +
        (conQuien ? '<td>' + esc(e.quien && e.quien.nombre) + '<br><small>CC ' + esc(e.quien && e.quien.cedula) + '</small></td>' : '') +
        '<td>' + cantTexto(e.cant) + '</td><td class="n"><b>' + sum(e.cant) + '</b></td>' +
        '<td>' + (e.tipo === 'llegada' && e.v.novedad ? '<span class="chip err">Faltan ' + faltantesDe(e.v) + (sobrantesDe(e.v) ? ' · sobran ' + sobrantesDe(e.v) : '') + '</span>' : '') + '</td></tr>').join('') +
      '</tbody></table></div>';
  }


  /* =====================================================================
     RESUMEN DEL DÍA (admin)
     ===================================================================== */
  function vResumen() {
    const f = S.fecha;
    const rg = rangoViajes(f, f);
    const esHoy = f === hoy();
    const cab = '<div class="card no-print"><div class="card-head"><div><h2>' + esc(fmtDia(f)) + '</h2><span class="muted">' + (esHoy ? 'Hoy' : '') + '</span></div>' +
      '<div class="fecha-nav"><button class="btn small" data-act="dia" data-d="-1" aria-label="Día anterior">◀</button>' +
      '<input type="date" value="' + f + '" data-chg="fechaResumen" max="' + hoy() + '">' +
      '<button class="btn small" data-act="dia" data-d="1"' + (esHoy ? ' disabled' : '') + ' aria-label="Día siguiente">▶</button>' +
      '<button class="btn small" data-act="dia" data-d="0">Hoy</button><button class="btn small" data-act="imprimir">Imprimir</button></div></div></div>' +
      '<div class="solo-print"><h2>' + esc(S.sede ? nombreSede(S.sede) : 'Todas las sedes') + ' — Resumen de canastas del ' + esc(fmtDia(f)) + '</h2></div>';
    if (rg.cargando) return cab + '<section class="card">' + cargando('Consultando el servidor…') + '</section>';
    const validos = rg.lista.filter((v) => !v.anulado);
    const salieron = validos.filter((v) => salidaEnSede(v) && dayKey(v.fechaSalida) === f);
    const llegaron = validos.filter((v) => llegadaEnSede(v) && v.estado === 'cerrado' && dayKey(v.fechaLlegada) === f);
    const ab = abiertos().sort((a, b) => (a.fechaSalida < b.fechaSalida ? -1 : 1));
    const tSal = sumaPorTipo(salieron, 'salida'), tLle = sumaPorTipo(llegaron, 'llegada'), tFal = faltantesPorTipo(llegaron);
    const inv = inventario();
    const sumar = (campo) => inv.reduce((a, x) => a + x[campo], 0);
    const pend = novedadesPendientes();
    const horasAlerta = Number(db.config.horasAlerta) || 0;

    // Agrupa por ruta; los traslados, por origen → destino
    const claveRuta = (v) => v.rutaId || ('T|' + v.sedeId + '|' + v.destinoSedeId);
    const idsRuta = mapa(salieron.concat(llegaron).map(claveRuta));
    const porRuta = Object.keys(idsRuta).map((id) => {
      const s = salieron.filter((v) => claveRuta(v) === id), l = llegaron.filter((v) => claveRuta(v) === id), uno = s.concat(l)[0];
      return { nombre: (rutaPorId(id) || {}).nombre || uno.rutaNombre, despachos: s.length, sal: sum(sumaPorTipo(s, 'salida')),
        lle: sum(sumaPorTipo(l, 'llegada')), falt: l.reduce((a, v) => a + faltantesDe(v), 0),
        abierta: id.indexOf('T|') === 0 ? abiertos().some((v) => claveRuta(v) === id) : !!abiertoDeRuta(id) };
    }).sort(porNombre);
    const rojo = (n) => (n ? '<b class="rojo">' + n + '</b>' : '0');
    const ev = eventosDe(validos).filter((e) => dayKey(e.fecha) === f && (e.tipo === 'salida' ? salidaEnSede(e.v) : llegadaEnSede(e.v)));

    return cab + (rg.aviso ? '<div class="aviso warn">' + esc(rg.aviso) + '</div>' : '') +
      '<div class="kpis">' +
        '<div class="kpi azul"><div class="lbl">Salieron este día</div><div class="val">' + sum(tSal) + '</div><div class="det">' + salieron.length + ' despacho(s) · ' + cantTexto(tSal) + '</div></div>' +
        '<div class="kpi verde"><div class="lbl">Llegaron este día</div><div class="val">' + sum(tLle) + '</div><div class="det">' + llegaron.length + ' recepción(es) · ' + cantTexto(tLle) + '</div></div>' +
        '<div class="kpi rojo"><div class="lbl">No llegaron (faltantes)</div><div class="val">' + sum(tFal) + '</div><div class="det">' + (sum(tFal) ? cantTexto(tFal) : 'Sin faltantes') + '</div></div>' +
        '<div class="kpi ambar"><div class="lbl">En ruta ahora</div><div class="val">' + sumar('enRuta') + '</div><div class="det">' + ab.length + ' ruta(s) sin regresar</div></div>' +
        '<div class="kpi"><div class="lbl">En sede ahora</div><div class="val">' + sumar('enSede') + '</div><div class="det">de ' + sumar('total') + ' en inventario</div></div>' +
      '</div>' +
      (pend.length ? '<div class="aviso err fila"><span>⚠ Hay <b>' + pend.length + '</b> novedad(es) pendiente(s) por revisar.</span><span class="espacio"></span><button class="btn small no-print" data-act="vista" data-v="novedades">Ver novedades</button></div>' : '') +
      (!S.sede && multiSede() ? vPorSede(salieron, llegaron) : '') +
      '<section class="card"><div class="card-head"><h3>Canastas por tipo</h3></div><div class="tabla-wrap"><table class="tabla"><thead><tr><th>Tipo</th><th class="n">Inventario</th><th class="n">En sede</th><th class="n">En ruta</th><th class="n">Salieron</th><th class="n">Llegaron</th><th class="n">Faltantes</th></tr></thead><tbody>' +
        inv.map((x) => '<tr><td><b>' + esc(x.t.nombre) + '</b></td><td class="n">' + x.total + '</td><td class="n">' + x.enSede + '</td><td class="n">' + x.enRuta + '</td><td class="n">' + (tSal[x.t.id] || 0) + '</td><td class="n">' + (tLle[x.t.id] || 0) + '</td><td class="n">' + rojo(tFal[x.t.id] || 0) + '</td></tr>').join('') +
        '</tbody><tfoot><tr><td>Total</td><td class="n">' + sumar('total') + '</td><td class="n">' + sumar('enSede') + '</td><td class="n">' + sumar('enRuta') + '</td><td class="n">' + sum(tSal) + '</td><td class="n">' + sum(tLle) + '</td><td class="n">' + sum(tFal) + '</td></tr></tfoot></table></div>' +
        (inv.every((x) => !x.base) ? '<p class="muted espacio-v">Registre el conteo inicial en la pestaña <b>Inventario</b> para ver el total en sede.</p>' : '') + '</section>' +
      '<section class="card"><div class="card-head"><h3>Rutas que aún no regresan</h3><span class="chip ' + (ab.length ? 'warn' : 'ok') + '">' + ab.length + ' en ruta</span></div>' +
        (ab.length ? '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Ruta</th><th>Salió</th><th>Tiempo fuera</th><th>Registró la salida</th><th>Canastas</th><th class="n">Total</th></tr></thead><tbody>' +
          ab.map((v) => {
            const h = horasDesde(v.fechaSalida), alerta = horasAlerta && h > horasAlerta;
            return '<tr class="' + (alerta ? 'alerta' : '') + '"><td><b>' + esc(v.rutaNombre) + '</b></td><td class="nowrap">' + fmtFecha(v.fechaSalida) + '</td><td>' + (alerta ? '<span class="chip err">' + duracion(h) + '</span>' : duracion(h)) + '</td>' +
              '<td>' + esc(v.salidaPor.nombre) + '<br><small>CC ' + esc(v.salidaPor.cedula) + '</small></td><td>' + cantTexto(v.salida) + '</td><td class="n"><b>' + sum(v.salida) + '</b></td></tr>';
          }).join('') + '</tbody></table></div>' : '<p class="muted">Todas las rutas están en la sede.</p>') + '</section>' +
      '<section class="card"><div class="card-head"><h3>Resumen por ruta</h3></div>' +
        (porRuta.length ? '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Ruta</th><th class="n">Despachos</th><th class="n">Salieron</th><th class="n">Llegaron</th><th class="n">Faltantes</th><th>Estado</th></tr></thead><tbody>' +
          porRuta.map((r) => '<tr><td><b>' + esc(r.nombre) + '</b></td><td class="n">' + r.despachos + '</td><td class="n">' + r.sal + '</td><td class="n">' + r.lle + '</td><td class="n">' + rojo(r.falt) + '</td><td>' + (r.abierta ? '<span class="chip warn">En ruta</span>' : '<span class="chip ok">En sede</span>') + '</td></tr>').join('') +
          '</tbody></table></div>' : '<p class="muted">No hubo movimientos este día.</p>') + '</section>' +
      '<section class="card"><div class="card-head"><h3>Movimientos del día (quién registró cada uno)</h3></div>' + (ev.length ? tablaEventos(ev, true) : '<p class="muted">Sin movimientos.</p>') + '</section>';
  }

  function vPorSede(salieron, llegaron) {
    const filas = sedesPermitidas().map((s) => {
      const de = (l) => l.filter((v) => v.sedeId === s.id), deLlegada = (l) => l.filter((v) => (v.destinoSedeId || v.sedeId) === s.id);
      const inv = inventario(s.id);
      const t = (c) => inv.reduce((a, x) => a + x[c], 0);
      return { s: s, sal: sum(sumaPorTipo(de(salieron), 'salida')), lle: sum(sumaPorTipo(deLlegada(llegaron), 'llegada')),
        falt: deLlegada(llegaron).reduce((a, v) => a + faltantesDe(v), 0), enRuta: t('enRuta'), enSede: t('enSede'), total: t('total'),
        nov: db.viajes.filter((v) => v.sedeId === s.id && !v.anulado && tieneNovedad(v) && v.novedad.estado === 'pendiente').length };
    });
    const tot = (c) => filas.reduce((a, f) => a + f[c], 0);
    return '<section class="card"><div class="card-head"><h3>Por sede</h3></div><div class="tabla-wrap"><table class="tabla"><thead><tr><th>Sede</th>' +
      '<th class="n">Salieron</th><th class="n">Llegaron</th><th class="n">Faltantes</th><th class="n">En ruta</th><th class="n">En sede</th><th class="n">Inventario</th><th class="n">Novedades</th><th></th></tr></thead><tbody>' +
      filas.map((f) => '<tr><td><b>' + esc(f.s.nombre) + '</b></td><td class="n">' + f.sal + '</td><td class="n">' + f.lle + '</td><td class="n">' + (f.falt ? '<b class="rojo">' + f.falt + '</b>' : 0) + '</td>' +
        '<td class="n">' + f.enRuta + '</td><td class="n">' + f.enSede + '</td><td class="n">' + f.total + '</td><td class="n">' + (f.nov ? '<span class="chip err">' + f.nov + '</span>' : 0) + '</td>' +
        '<td class="acc no-print"><button class="btn small" data-act="elegirSede" data-id="' + f.s.id + '">Ver</button></td></tr>').join('') +
      '</tbody><tfoot><tr><td>Total</td><td class="n">' + tot('sal') + '</td><td class="n">' + tot('lle') + '</td><td class="n">' + tot('falt') + '</td><td class="n">' + tot('enRuta') + '</td><td class="n">' + tot('enSede') + '</td><td class="n">' + tot('total') + '</td><td class="n">' + tot('nov') + '</td><td></td></tr></tfoot></table></div></section>';
  }

  /* =====================================================================
     MOVIMIENTOS
     ===================================================================== */
  function viajesFiltrados(lista) {
    const f = S.filtro;
    return lista.filter((v) => {
      if (f.ruta && v.rutaId !== f.ruta) return false;
      if (f.usuario && (v.salidaPor || {}).id !== f.usuario && (v.llegadaPor || {}).id !== f.usuario) return false;
      if (f.estado === 'en_ruta') return !v.anulado && v.estado === 'en_ruta';
      if (f.estado === 'cerrado') return !v.anulado && v.estado === 'cerrado' && !v.novedad;
      if (f.estado === 'novedad') return !v.anulado && !!v.novedad;
      if (f.estado === 'anulado') return !!v.anulado;
      return true;
    }).sort((a, b) => (a.fechaSalida < b.fechaSalida ? 1 : -1));
  }
  function estadoChip(v) {
    if (v.anulado) return '<span class="chip gris">Anulado</span>';
    if (v.estado === 'en_ruta') return '<span class="chip warn">En ruta</span>';
    if (v.novedad) {
      const e = v.novedad.estado;
      return e === 'pendiente' ? '<span class="chip err">Con novedad</span>' : e === 'recuperada' ? '<span class="chip ok">Recuperadas</span>' : '<span class="chip gris">Pérdida</span>';
    }
    return '<span class="chip ok">Completo</span>';
  }
  function vMovimientos() {
    const f = S.filtro;
    const rg = rangoViajes(f.desde || hoy(), f.hasta || hoy());
    const lista = rg.cargando ? [] : viajesFiltrados(rg.lista);
    S.ultimaLista = lista;
    const opt = (v, l, sel) => '<option value="' + v + '"' + (sel ? ' selected' : '') + '>' + esc(l) + '</option>';
    return '<section class="card no-print"><div class="card-head"><h2>Movimientos</h2><div class="fila">' +
        '<button class="btn small" data-act="exportarCSV"' + (rg.cargando ? ' disabled' : '') + '>Exportar a Excel</button><button class="btn small" data-act="imprimir">Imprimir</button></div></div>' +
      '<div class="filtros">' +
        '<label>Desde<input type="date" data-chg="filtro" data-k="desde" value="' + f.desde + '"></label>' +
        '<label>Hasta<input type="date" data-chg="filtro" data-k="hasta" value="' + f.hasta + '"></label>' +
        '<label>Ruta<select data-chg="filtro" data-k="ruta">' + opt('', 'Todas') + db.rutas.slice().sort(porNombre).map((r) => opt(r.id, r.nombre, f.ruta === r.id)).join('') + '</select></label>' +
        '<label>Estado<select data-chg="filtro" data-k="estado">' + [['', 'Todos'], ['en_ruta', 'En ruta (no han llegado)'], ['cerrado', 'Completos'], ['novedad', 'Con novedad'], ['anulado', 'Anulados']].map((o) => opt(o[0], o[1], f.estado === o[0])).join('') + '</select></label>' +
        '<label>Usuario<select data-chg="filtro" data-k="usuario">' + opt('', 'Todos') + usuariosVisibles().map((u) => opt(u.id, u.nombre + ' (' + u.cedula + ')', f.usuario === u.id)).join('') + '</select></label>' +
      '</div></section>' +
      (rg.aviso ? '<div class="aviso warn">' + esc(rg.aviso) + '</div>' : '') +
      '<section class="card">' + (rg.cargando ? cargando('Consultando el servidor…') : '<p class="muted">' + lista.length + ' registro(s)</p>' +
        (lista.length ? '<div class="tabla-wrap"><table class="tabla"><thead><tr>' + (S.sede ? '' : '<th>Sede</th>') + '<th>Ruta</th><th>Salida</th><th>Salieron</th><th>Llegada</th><th>Llegaron</th><th class="n">Dif.</th><th>Estado</th><th></th></tr></thead><tbody>' +
          lista.map((v) => {
            const d = v.estado === 'cerrado' ? sum(v.llegada) - sum(v.salida) : null;
            return '<tr class="' + (v.anulado ? 'anulado' : '') + '">' + (S.sede ? '' : '<td>' + esc(nombreSede(v.sedeId)) + '</td>') + '<td><b>' + esc(v.rutaNombre) + '</b>' + (v.pendiente ? ' ⏳' : '') + '</td>' +
              '<td class="nowrap">' + fmtFecha(v.fechaSalida) + '<br><small>' + esc((v.salidaPor || {}).nombre) + '</small></td>' +
              '<td>' + cantTexto(v.salida) + '<br><b>' + sum(v.salida) + '</b></td>' +
              '<td class="nowrap">' + (v.fechaLlegada ? fmtFecha(v.fechaLlegada) + '<br><small>' + esc((v.llegadaPor || {}).nombre) + '</small>' : '—') + '</td>' +
              '<td>' + (v.llegada ? cantTexto(v.llegada) + '<br><b>' + sum(v.llegada) + '</b>' : '—') + '</td>' +
              '<td class="n">' + (d === null ? '—' : d === 0 ? '0' : '<span class="dif ' + (d < 0 ? 'neg' : 'pos') + '">' + (d > 0 ? '+' : '') + d + '</span>') + '</td>' +
              '<td>' + estadoChip(v) + '</td><td class="acc"><button class="btn small" data-act="verViaje" data-id="' + v.id + '">Ver</button></td></tr>';
          }).join('') + '</tbody></table></div>' : vacio('🔍', 'No hay movimientos con esos filtros'))) + '</section>';
  }
  function detalleViaje(v) {
    const nov = v.novedad;
    const p = (x) => x ? esc(x.nombre) + ' · CC ' + esc(x.cedula) : '';
    return '<div class="nov-grid"><div><small>Sede · Ruta</small><br><b>' + esc(nombreSede(v.sedeId)) + ' · ' + esc(v.rutaNombre) + '</b></div><div><small>Estado</small><br>' + estadoChip(v) + '</div>' +
      '<div><small>Salida</small><br><b>' + fmtFecha(v.fechaSalida) + '</b><br>' + p(v.salidaPor) + '</div>' +
      '<div><small>Llegada</small><br>' + (v.fechaLlegada ? '<b>' + fmtFecha(v.fechaLlegada) + '</b><br>' + p(v.llegadaPor) : '<b>Aún en ruta</b>') + '</div></div>' +
      tablaCant(v.salida, v.estado === 'cerrado' ? v.llegada || {} : undefined) +
      (nov ? '<div class="nov-card ' + nov.estado + ' espacio-v"><b>Novedad:</b> ' + esc(nov.motivo) + '<div class="obs">' + esc(nov.observacion) + '</div>' +
        (nov.estado !== 'pendiente' ? '<small>Resuelta como <b>' + (nov.estado === 'recuperada' ? 'canastas recuperadas' : 'pérdida confirmada') + '</b> por ' + esc((nov.resueltaPor || {}).nombre) + ' el ' + fmtFecha(nov.fechaResolucion) + (nov.notaResolucion ? ': ' + esc(nov.notaResolucion) : '') + '</small>' : '') + '</div>' : '') +
      (v.anulado ? '<div class="aviso err espacio-v">Anulado por ' + esc((v.anuladoPor || {}).nombre) + ' el ' + fmtFecha(v.fechaAnulacion) + ': ' + esc(v.motivoAnulacion) + '</div>' : '') +
      (v.pendiente ? '<div class="aviso warn espacio-v">⏳ Este registro aún no se ha enviado al servidor.</div>' : '');
  }

  /* =====================================================================
     NOVEDADES
     ===================================================================== */
  function vNovedades() {
    const filtro = S.novFiltro;
    const todas = viajesValidos().filter(tieneNovedad);
    const lista = todas.filter((v) => filtro === 'todas' || v.novedad.estado === filtro).sort((a, b) => (a.fechaLlegada < b.fechaLlegada ? 1 : -1));
    const cuenta = (e) => todas.filter((v) => e === 'todas' || v.novedad.estado === e).length;
    return '<section class="card"><div class="card-head"><h2>Novedades (canastas que no llegaron)</h2></div>' +
      '<div class="subtabs">' + [['pendiente', 'Pendientes'], ['recuperada', 'Recuperadas'], ['perdida', 'Pérdida confirmada'], ['todas', 'Todas']]
        .map((o) => '<button class="' + (filtro === o[0] ? 'activo' : '') + '" data-act="novFiltro" data-f="' + o[0] + '">' + o[1] + ' (' + cuenta(o[0]) + ')</button>').join('') + '</div>' +
      (lista.length ? lista.map((v) => {
        const n = v.novedad, falt = faltantesDe(v), sobr = sobrantesDe(v);
        return '<div class="nov-card ' + n.estado + '"><div class="card-head"><h3>' + (S.sede ? '' : esc(nombreSede(v.sedeId)) + ' · ') + esc(v.rutaNombre) + ' · ' + (falt ? 'faltan ' + falt : '') + (falt && sobr ? ' · ' : '') + (sobr ? 'sobran ' + sobr : '') + '</h3>' + estadoChip(v) + '</div>' +
          '<div class="nov-grid">' +
            '<div><small>Salida:</small> ' + fmtFecha(v.fechaSalida) + ' — <b>' + esc(v.salidaPor.nombre) + '</b> (CC ' + esc(v.salidaPor.cedula) + ')</div>' +
            '<div><small>Llegada:</small> ' + fmtFecha(v.fechaLlegada) + ' — <b>' + esc(v.llegadaPor.nombre) + '</b> (CC ' + esc(v.llegadaPor.cedula) + ')</div>' +
            '<div><small>Salieron:</small> ' + cantTexto(v.salida) + ' (' + sum(v.salida) + ')</div>' +
            '<div><small>Llegaron:</small> ' + cantTexto(v.llegada) + ' (' + sum(v.llegada) + ')</div>' +
            '<div><small>Faltantes:</small> <b class="rojo">' + cantTexto(faltantesPorTipo([v])) + '</b></div>' +
            '<div><small>Motivo:</small> <b>' + esc(n.motivo) + '</b></div></div>' +
          '<div class="obs">' + esc(n.observacion) + '</div>' +
          (n.estado !== 'pendiente' ? '<small>Resuelta por ' + esc((n.resueltaPor || {}).nombre) + ' el ' + fmtFecha(n.fechaResolucion) + (n.notaResolucion ? ' — ' + esc(n.notaResolucion) : '') + '</small>'
            : v.pendiente ? '<small>⏳ Aún no se ha enviado al servidor.</small>'
            : '<div class="fila no-print"><button class="btn small primary" data-act="resolverNov" data-id="' + v.id + '" data-e="recuperada">✓ Canastas recuperadas</button>' +
              '<button class="btn small" data-act="resolverNov" data-id="' + v.id + '" data-e="perdida">Confirmar pérdida</button></div>') + '</div>';
      }).join('') : vacio('✅', filtro === 'pendiente' ? 'No hay novedades pendientes' : 'No hay novedades en esta lista')) +
      '<p class="muted espacio-v">Se muestran todas las pendientes y las de los últimos ' + (Number(CFG.diasHistorial) || 40) + ' días.</p></section>';
  }

  /* =====================================================================
     INVENTARIO
     ===================================================================== */
  function vInventario() {
    const inv = inventario();
    const s = (c) => inv.reduce((a, x) => a + x[c], 0);
    return '<section class="card"><div class="card-head"><h2>Inventario de canastas' + (S.sede ? ' — ' + esc(nombreSede(S.sede)) : '') + '</h2></div>' +
      (S.sede ? '' : '<div class="aviso info">Está viendo el total de todas las sedes. Para registrar un conteo físico elija una sede arriba.</div>') + '<p class="muted">Parte del último <b>conteo físico</b> de cada tipo. Desde ese conteo se restan las canastas que no llegaron (salvo las recuperadas), se suman las que llegaron de más y se suman o restan los traslados recibidos entre sedes.</p>' +
      '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Tipo</th><th>Último conteo</th><th class="n">Contado</th><th class="n">Faltantes</th><th class="n">Sobrantes</th><th class="n">Traslados</th><th class="n">Inventario</th><th class="n">En ruta</th><th class="n">En sede</th><th></th></tr></thead><tbody>' +
      inv.map((x) => '<tr><td><b>' + esc(x.t.nombre) + '</b>' + (x.t.activo ? '' : ' <span class="chip gris">inactivo</span>') + '</td>' +
        '<td class="nowrap">' + (x.sinConteo ? '<span class="chip warn">Sin conteo</span>' : x.fecha ? fmtFecha(x.fecha) : 'Varias sedes') + '</td>' +
        '<td class="n">' + x.base + '</td><td class="n">' + (x.perdidas ? '<b class="rojo">−' + x.perdidas + '</b>' : 0) + '</td><td class="n">' + (x.sobrantes ? '+' + x.sobrantes : 0) + '</td><td class="n">' + (x.traslados > 0 ? '+' + x.traslados : x.traslados < 0 ? '<b class="rojo">−' + (-x.traslados) + '</b>' : 0) + '</td>' +
        '<td class="n"><b>' + x.total + '</b></td><td class="n">' + x.enRuta + '</td><td class="n"><b>' + x.enSede + '</b></td>' +
        '<td class="acc">' + (S.sede ? '<button class="btn small" data-act="conteo" data-id="' + x.t.id + '">Registrar conteo</button>' : '') + '</td></tr>').join('') +
      '</tbody><tfoot><tr><td colspan="2">Total</td><td class="n">' + s('base') + '</td><td class="n">−' + s('perdidas') + '</td><td class="n">+' + s('sobrantes') + '</td><td class="n">' + s('traslados') + '</td><td class="n">' + s('total') + '</td><td class="n">' + s('enRuta') + '</td><td class="n">' + s('enSede') + '</td><td></td></tr></tfoot></table></div></section>';
  }

  /* =====================================================================
     CONFIGURACIÓN
     ===================================================================== */
  const CRUD = {
    sedes: { titulo: 'Sedes', sing: 'sede', campos: [{ k: 'nombre', l: 'Nombre de la sede', req: true, ph: 'Ej: Sede Norte' }], cols: [['nombre', 'Sede']] },
    rutas: { titulo: 'Rutas', sing: 'ruta',
      campos: [{ k: 'nombre', l: 'Nombre de la ruta', req: true, ph: 'Ej: Ruta Norte' }, { k: 'codigo', l: 'Código (opcional)', ph: 'Ej: R01' },
        { k: 'descripcion', l: 'Zona / barrios (opcional)' }, { k: 'responsable', l: 'Vehículo o conductor (opcional)' }],
      cols: [['nombre', 'Nombre'], ['codigo', 'Código'], ['descripcion', 'Zona'], ['responsable', 'Vehículo / conductor']] },
    tipos: { titulo: 'Tipos de canasta', sing: 'tipo de canasta',
      campos: [{ k: 'nombre', l: 'Nombre', req: true, ph: 'Ej: Grande' }, { k: 'abrev', l: 'Abreviatura para reportes', req: true, max: 4, ph: 'Ej: G' }, { k: 'orden', l: 'Orden en pantalla', tipo: 'number' }],
      cols: [['nombre', 'Nombre'], ['abrev', 'Abreviatura'], ['orden', 'Orden']] },
    motivos: { titulo: 'Motivos de novedad', sing: 'motivo', campos: [{ k: 'nombre', l: 'Motivo', req: true }], cols: [['nombre', 'Motivo']] }
  };

  function vConfig() {
    // El administrador de una sede solo maneja sus usuarios y equipos (las rutas son de todas las sedes)
    const sub = esGeneral()
      ? [['sedes', 'Sedes'], ['rutas', 'Rutas'], ['usuarios', 'Usuarios'], ['tipos', 'Tipos de canasta'], ['motivos', 'Motivos'], ['general', 'General']]
      : [['usuarios', 'Usuarios']];
    if (!sub.some((o) => o[0] === S.cfg)) S.cfg = sub[0][0];
    let cuerpo;
    if (CRUD[S.cfg]) cuerpo = vCrud(S.cfg);
    else if (S.cfg === 'usuarios') cuerpo = vUsuarios();
    else if (S.cfg === 'general') cuerpo = vGeneral();
    else cuerpo = vUsuarios();
    return (enLinea() ? '' : '<div class="aviso warn">Sin conexión: puede ver la configuración, pero para guardar cambios necesita internet.</div>') +
      '<div class="subtabs">' + sub.map((o) => '<button class="' + (S.cfg === o[0] ? 'activo' : '') + '" data-act="irConfig" data-c="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>' + cuerpo;
  }
  const chipActivo = (a) => (a ? '<span class="chip ok">Activo</span>' : '<span class="chip gris">Inactivo</span>');
  function vCrud(key) {
    const c = CRUD[key];
    const conSede = false;
    let items = key === 'tipos' ? tiposOrden(db[key]) : db[key].slice().sort(porNombre);
    return '<section class="card"><div class="card-head"><h2>' + c.titulo + '</h2>' + (key === 'rutas' ? '<span class="muted">Las mismas para todas las sedes</span>' : '') +
      '<button class="btn primary" data-act="crudNuevo" data-k="' + key + '">+ Nuev' + (c.sing === 'sede' || c.sing === 'ruta' ? 'a ' : 'o ') + c.sing + '</button></div>' +
      (items.length ? '<div class="tabla-wrap"><table class="tabla"><thead><tr>' + (conSede ? '<th>Sede</th>' : '') + c.cols.map((x) => '<th>' + x[1] + '</th>').join('') + '<th>Estado</th><th></th></tr></thead><tbody>' +
        items.map((it) => '<tr class="' + (it.activo ? '' : 'anulado') + '">' + (conSede ? '<td>' + esc(nombreSede(it.sedeId)) + '</td>' : '') + c.cols.map((x) => '<td>' + esc(it[x[0]] == null ? '' : it[x[0]]) + '</td>').join('') +
          '<td>' + chipActivo(it.activo) + '</td><td class="acc"><button class="btn small" data-act="crudEditar" data-k="' + key + '" data-id="' + it.id + '">Editar</button> ' +
          '<button class="btn small" data-act="toggleActivo" data-k="' + key + '" data-id="' + it.id + '">' + (it.activo ? 'Desactivar' : 'Activar') + '</button></td></tr>').join('') +
        '</tbody></table></div>' : vacio('📭', 'Aún no hay ' + c.titulo.toLowerCase(), 'Use el botón "Nuevo ' + c.sing + '".')) +
      '<p class="muted espacio-v">Los registros no se borran para conservar el historial: desactívelos si ya no se usan.</p></section>';
  }
  function formCampos(campos, item) {
    item = item || {};
    return campos.map((f) => '<label>' + esc(f.l) + (f.req ? ' *' : '') + '<input name="' + f.k + '" type="' + (f.tipo || 'text') + '" value="' + esc(item[f.k] == null ? '' : item[f.k]) + '"' +
      (f.max ? ' maxlength="' + f.max + '"' : '') + ' placeholder="' + esc(f.ph || '') + '"></label>').join('');
  }
  // Usuarios que el administrador actual puede ver y editar
  function usuariosVisibles() {
    return db.usuarios.filter((u) => esGeneral() || (sesion && u.sedeId === sesion.sedeId)).sort(porNombre);
  }
  const textoModulos = (u) => (u.rol !== 'admin' ? 'Solo registrar' : !u.modulos ? 'Todos' :
    MODULOS.filter((m) => u.modulos.indexOf(m[0]) >= 0).map((m) => m[1]).join(', '));
  function vUsuarios() {
    const lista = usuariosVisibles().filter((u) => !S.sede || !u.sedeId || u.sedeId === S.sede);
    return '<section class="card"><div class="card-head"><h2>Usuarios</h2><div class="fila"><button class="btn" data-act="usuariosLote">⇪ Cargar varios</button> ' +
      '<button class="btn primary" data-act="usuarioNuevo">+ Nuevo usuario</button></div></div>' +
      '<p class="muted">Cada persona entra con su cédula; así queda registrado quién dio cada salida y llegada. ' +
      'El <b>operador</b> solo puede registrar salidas y llegadas. Al <b>administrador</b> se le asignan los módulos que puede usar.</p>' +
      '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Cédula</th><th>Nombre</th><th>Rol</th><th>Sede</th><th>Módulos</th><th>Clave</th><th>Estado</th><th></th></tr></thead><tbody>' +
      lista.map((u) => '<tr class="' + (u.activo ? '' : 'anulado') + '"><td>' + esc(u.cedula) + '</td><td>' + esc(u.nombre) + '</td>' +
        '<td>' + (u.rol === 'admin' ? '<span class="chip info">Administrador</span>' : 'Operador') + '</td>' +
        '<td>' + (u.sedeId ? esc(nombreSede(u.sedeId)) : '<span class="chip ok">Todas</span>') + '</td><td><small>' + esc(textoModulos(u)) + '</small></td>' +
        '<td>' + (u.claveHash ? 'Sí' : 'No') + '</td><td>' + chipActivo(u.activo) + '</td>' +
        '<td class="acc"><button class="btn small" data-act="usuarioEditar" data-id="' + u.id + '">Editar</button> <button class="btn small" data-act="toggleActivo" data-k="usuarios" data-id="' + u.id + '">' + (u.activo ? 'Desactivar' : 'Activar') + '</button></td></tr>').join('') +
      '</tbody></table></div></section>';
  }
  function formUsuario(u) {
    const nuevo = !u; u = u || { rol: 'operador', sedeId: S.sede || (sesion.sedeId || '') };
    const sedeSel = u.sedeId || '';
    const opcionesSede = (esGeneral() ? '<option value=""' + (sedeSel ? '' : ' selected') + '>Todas las sedes</option>' : '') +
      sedesActivas().filter((s) => esGeneral() || s.id === sesion.sedeId)
        .map((s) => '<option value="' + s.id + '"' + (sedeSel === s.id ? ' selected' : '') + '>' + esc(s.nombre) + '</option>').join('');
    const mods = u.modulos || MODULOS.map((m) => m[0]);
    return '<label>Cédula *<input name="cedula" type="tel" value="' + esc(u.cedula || '') + '"></label>' +
      '<label>Nombre completo *<input name="nombre" value="' + esc(u.nombre || '') + '"></label>' +
      '<label>Rol<select name="rol" data-chg="rolUsuario"><option value="operador"' + (u.rol === 'operador' ? ' selected' : '') + '>Operador (solo registra salidas y llegadas)</option>' +
        '<option value="admin"' + (u.rol === 'admin' ? ' selected' : '') + '>Administrador (usa los módulos que se le asignen)</option></select></label>' +
      '<label>Sede<select name="sedeId">' + opcionesSede + '</select>' +
        '<span class="help">' + (esGeneral() ? '"Todas las sedes": puede entrar a cualquier sede.' : 'Solo puede crear usuarios de su sede.') + '</span></label>' +
      '<div id="modBox" class="modulos-box"' + (u.rol === 'admin' ? '' : ' hidden') + '><b>Módulos que puede usar</b>' +
        MODULOS.filter((m) => tieneModulo(m[0])).map((m) => '<label class="check"><input type="checkbox" name="mod_' + m[0] + '"' + (mods.indexOf(m[0]) >= 0 ? ' checked' : '') + '> ' + m[1] + '</label>').join('') + '</div>' +
      '<label>' + (nuevo ? 'Clave' : 'Nueva clave') + '<input name="clave" type="password"><span class="help">' + (nuevo ? 'Obligatoria para administradores. Opcional para operadores.' : 'Déjela vacía para no cambiarla.') + '</span></label>' +
      (!nuevo && u.claveHash ? '<label class="check"><input type="checkbox" name="quitarClave"> Quitar la clave (solo operadores)</label>' : '');
  }
  // ---- Carga de varios usuarios: se pega la lista (de Excel o escrita), una persona por línea
  function parsearLote(txt) {
    const ok = [], err = [], vistos = {};
    const existentes = mapa(db.usuarios.map((u) => u.cedula));
    const limpiaCed = (c) => String(c || '').replace(/[\s.\-]/g, '');
    const esCed = (c) => /^[0-9A-Za-z]{3,20}$/.test(c) && /\d/.test(c);
    String(txt || '').split(/\r?\n/).forEach((linea, i) => {
      const t = linea.replace(/ /g, ' ').trim();
      if (!t) return;
      let a, b;
      const sep = t.search(/[\t;,]/);
      if (sep >= 0) { a = t.slice(0, sep); b = t.slice(sep + 1).split(/[\t;]/)[0]; }
      else { const m = t.match(/^(\S+)\s+(.+)$/); if (m) { a = m[1]; b = m[2]; } else { a = t; b = ''; } }
      let ced = limpiaCed(a), nom = String(b || '').replace(/\s+/g, ' ').trim();
      if (!esCed(ced) && esCed(limpiaCed(b))) { ced = limpiaCed(b); nom = String(a).replace(/\s+/g, ' ').trim(); }   // nombre primero
      if (i === 0 && /c[eé]dula|documento|nombre/i.test(t)) return;   // fila de títulos
      if (!esCed(ced)) { err.push({ linea: i + 1, texto: t, motivo: 'Cédula no válida' }); return; }
      if (nom.length < 3) { err.push({ linea: i + 1, texto: t, motivo: 'Falta el nombre' }); return; }
      if (vistos[ced]) { err.push({ linea: i + 1, texto: t, motivo: 'Cédula repetida en la lista' }); return; }
      vistos[ced] = true;
      ok.push({ cedula: ced, nombre: nom, existe: !!existentes[ced] });
    });
    return { ok: ok, err: err };
  }
  function vistaLote(p) {
    const nuevos = p.ok.filter((x) => !x.existe), ya = p.ok.filter((x) => x.existe);
    if (!p.ok.length && !p.err.length) return '<p class="muted">Aquí verá la lista antes de guardar.</p>';
    return '<p><span class="chip ok">' + nuevos.length + ' nuevo(s)</span> ' + (ya.length ? '<span class="chip gris">' + ya.length + ' ya existen</span> ' : '') +
      (p.err.length ? '<span class="chip err">' + p.err.length + ' con error</span>' : '') + '</p>' +
      '<div class="lote-lista">' +
        p.err.map((x) => '<div class="lote-fila err"><span>Línea ' + x.linea + ': ' + esc(x.texto) + '</span><b>' + x.motivo + '</b></div>').join('') +
        p.ok.slice(0, 300).map((x) => '<div class="lote-fila' + (x.existe ? ' ya' : '') + '"><span><b>' + esc(x.cedula) + '</b> · ' + esc(x.nombre) + '</span>' + (x.existe ? '<small>ya existe</small>' : '') + '</div>').join('') +
        (p.ok.length > 300 ? '<div class="lote-fila"><small>… y ' + (p.ok.length - 300) + ' más</small></div>' : '') +
      '</div>';
  }
  function abrirLote() {
    const opcionesSede = (esGeneral() ? '<option value="">Todas las sedes</option>' : '') +
      sedesActivas().filter((s) => esGeneral() || s.id === sesion.sedeId)
        .map((s) => '<option value="' + s.id + '"' + (S.sede === s.id ? ' selected' : '') + '>' + esc(s.nombre) + '</option>').join('');
    abrirModal('Cargar varios usuarios',
      '<p>Copie las dos columnas de Excel (<b>cédula</b> y <b>nombre</b>) y péguelas aquí. También puede escribirlas: una persona por línea, ' +
        'separando con coma, punto y coma o tabulación.</p>' +
      '<label>Lista de usuarios<textarea name="lote" data-in="loteTexto" rows="7" placeholder="1001234567, Juan Pérez&#10;1009876543, María Gómez"></textarea></label>' +
      '<label>Sede de estos usuarios<select name="sedeLote">' + opcionesSede + '</select></label>' +
      '<p class="help">Se crean como <b>operadores</b> (solo registran salidas y llegadas, entran con la cédula). Si alguno debe ser administrador, edítelo después. ' +
        'Las cédulas que ya existen no se modifican.</p>' +
      '<div id="lotePrev"><p class="muted">Aquí verá la lista antes de guardar.</p></div>',
      [{ txt: 'Cancelar', cls: 'ghost' }, { txt: 'Crear usuarios', cls: 'primary', fn: (m) => {
        const p = parsearLote($('[name=lote]', m).value), nuevos = p.ok.filter((x) => !x.existe);
        if (!nuevos.length) { toast(p.ok.length ? 'Todas las cédulas de la lista ya existen' : 'Pegue la lista de usuarios', 'error'); return false; }
        if (p.err.length && !window.confirm(p.err.length + ' línea(s) tienen error y no se cargarán. ¿Crear los ' + nuevos.length + ' usuarios correctos?')) return false;
        const sedeLote = $('[name=sedeLote]', m).value || null;
        return accionAdmin('usuarios_lote', { sedeId: sedeLote, lista: nuevos.map((x) => ({ cedula: x.cedula, nombre: x.nombre })) })
          .then((r) => {
            const rep = r.repetidos || [];
            const ocultos = S.sede && sedeLote && sedeLote !== S.sede;   // la lista de usuarios se filtra por la sede de arriba
            abrirModal('Usuarios cargados', '<div class="aviso info"><b>' + r.creados + '</b> usuario(s) creado(s) en <b>' + esc(sedeLote ? nombreSede(sedeLote) : 'todas las sedes') + '</b>.</div>' +
              (ocultos ? '<p>Para verlos en la lista elija <b>' + esc(nombreSede(sedeLote)) + '</b> o <b>Todas las sedes</b> arriba, junto al nombre.</p>' : '') +
              (rep.length ? '<p>' + rep.length + ' ya existían y no se modificaron:</p><div class="lote-lista">' + rep.map((x) => '<div class="lote-fila ya"><span>' + esc(x.cedula) + ' · ' + esc(x.nombre) + '</span></div>').join('') + '</div>' : ''));
            return false;   // deja abierto el resultado
          });
      } }]);
  }

  function vGeneral() {
    const c = db.config;
    return '<section class="card"><h2>Configuración general (todas las sedes)</h2><form data-form="general">' +
      '<label>Al registrar la llegada, ¿mostrar cuántas canastas salieron?<select name="mostrarSalida">' +
        '<option value="1"' + (c.mostrarSalida ? ' selected' : '') + '>Sí, mostrar y calcular la diferencia</option>' +
        '<option value="0"' + (c.mostrarSalida ? '' : ' selected') + '>No, conteo a ciegas (más control)</option></select>' +
        '<span class="help">En conteo a ciegas quien recibe no ve lo que salió; la app solo avisa si no coincide.</span></label>' +
      '<label>Alertar si una ruta lleva más de (horas) sin regresar<input name="horasAlerta" type="number" min="0" value="' + esc(c.horasAlerta) + '"><span class="help">0 = sin alerta</span></label>' +
      '<label>Mínimo de caracteres de la observación<input name="minObs" type="number" min="1" value="' + esc(c.minObs) + '"></label>' +
      '<label>Cerrar sesión tras minutos sin uso<input name="minutosInactividad" type="number" min="0" value="' + esc(c.minutosInactividad) + '"><span class="help">0 = nunca. Recomendado en equipos compartidos.</span></label>' +
      '<div class="acciones"><button class="btn primary">Guardar cambios</button></div></form></section>';
  }
  function vEquipos() {
    if (!S.equipos) {
      S.equipos = { estado: 'cargando' };
      admin('dispositivos').then((l) => { S.equipos = { estado: 'ok', lista: l }; render(); }, (e) => { S.equipos = { estado: 'error', mensaje: e.mensaje }; render(); });
    }
    const q = S.equipos;
    return '<section class="card"><div class="card-head"><h2>Equipos autorizados</h2><button class="btn small" data-act="recargarEquipos">Actualizar</button></div>' +
      '<p class="muted">Celulares, terminales de radiofrecuencia y computadores que pueden usar la aplicación. Si se pierde un equipo, desactívelo aquí.</p>' +
      (q.estado === 'cargando' ? cargando() : q.estado === 'error' ? '<div class="aviso err">' + esc(q.mensaje) + '</div>' :
        '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Equipo</th><th>Sede</th><th>Autorizado</th><th>Último uso</th><th>Estado</th><th></th></tr></thead><tbody>' +
        q.lista.map((d) => '<tr class="' + (d.activo ? '' : 'anulado') + '"><td><b>' + esc(d.nombre) + '</b>' + (d.esEste ? ' <span class="chip info">este equipo</span>' : '') + '</td>' +
          '<td>' + (d.sedeId ? esc(nombreSede(d.sedeId)) : 'Todas') + '</td>' +
          '<td class="nowrap">' + fmtFecha(d.creado) + '</td><td class="nowrap">' + fmtFecha(d.ultimoUso) + '</td><td>' + chipActivo(d.activo) + '</td>' +
          '<td class="acc">' + (d.esEste ? '' : '<button class="btn small" data-act="toggleEquipo" data-id="' + d.id + '" data-a="' + (d.activo ? '0' : '1') + '">' + (d.activo ? 'Desactivar' : 'Activar') + '</button>') + '</td></tr>').join('') +
        '</tbody></table></div>') +
      '<hr><h3>Este equipo</h3><p class="muted">Nombre: <b>' + esc(db.dispositivo) + '</b>. Desvincularlo borra los datos guardados aquí (no los del servidor).</p>' +
      '<button class="btn danger" data-act="desvincular">Desvincular este equipo</button></section>';
  }

  /* =====================================================================
     BITÁCORA
     ===================================================================== */
  let tBit = null;
  function vBitacora() {
    if (!S.bitacora) {
      S.bitacora = { estado: 'cargando' };
      admin('bitacora', { sedeId: S.sede || null, q: S.bitFiltro.trim() }).then((l) => { S.bitacora = { estado: 'ok', lista: l }; render(); }, (e) => { S.bitacora = { estado: 'error', mensaje: e.mensaje }; render(); });
    }
    const b = S.bitacora;
    return '<section class="card"><div class="card-head"><h2>Bitácora de actividad</h2>' +
      '<input type="search" placeholder="Buscar usuario, acción, equipo…" data-in="bitFiltro" value="' + esc(S.bitFiltro) + '" class="buscar"></div>' +
      '<p class="muted">Todo lo que se hace en la aplicación (últimos 500 registros).</p>' +
      (b.estado === 'cargando' ? cargando() : b.estado === 'error' ? '<div class="aviso err">' + esc(b.mensaje) + '</div>' :
        b.lista.length ? '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Fecha</th><th>Sede</th><th>Usuario</th><th>Acción</th><th>Detalle</th><th>Equipo</th></tr></thead><tbody>' +
          b.lista.map((x) => '<tr><td class="nowrap">' + fmtFecha(x.fecha) + '</td><td>' + esc(nombreSede(x.sedeId)) + '</td><td>' + esc(x.usuario) + '</td><td>' + esc(x.accion) + '</td><td>' + esc(x.detalle) + '</td><td>' + esc(x.dispositivo) + '</td></tr>').join('') +
          '</tbody></table></div>' : vacio('📒', 'Sin resultados')) + '</section>';
  }

  const VISTAS = { registrar: vRegistrar, resumen: vResumen, movimientos: vMovimientos, novedades: vNovedades, inventario: vInventario, configuracion: vConfig, bitacora: vBitacora };

  /* =====================================================================
     ACCIONES (clics)
     ===================================================================== */
  const ACT = {
    vista: (el) => {
      S.view = el.dataset.v;
      if (S.view === 'registrar' && S.reg.resultado) resetReg();
      if (S.view === 'bitacora') S.bitacora = null;
      if (S.view === 'configuracion' && S.cfg === 'equipos') S.equipos = null;
      render(); window.scrollTo(0, 0);
    },
    salir: () => cerrarSesion(),
    sincronizar: () => { remoto = {}; sincronizar().then(() => { if (red.estado === 'ok') toast('Datos actualizados'); else toast(red.mensaje || 'Sin conexión', 'warn'); render(); }); },
    reintentarActivacion: () => { S.act = null; render(); },
    irConfig: (el) => { S.view = 'configuracion'; S.cfg = el.dataset.c; if (S.cfg === 'equipos') S.equipos = null; render(); },
    imprimir: () => window.print(),
    instalar: () => {
      if (!eventoInstalar) return;
      eventoInstalar.prompt();
      eventoInstalar = null; const b = $('#btnInstalar'); if (b) b.hidden = true;
    },
    descartarOp: (el) => {
      confirmar('Descartar registro', '<p>Este registro fue rechazado por el servidor y se eliminará de este equipo. ¿Continuar?</p>', 'Descartar', () => {
        cola = cola.filter((op) => op.id !== el.dataset.id); guardarCola(); reconstruir(); render();
      }, 'danger');
    },

    // --- registro ---
    elegirSede: (el) => { cambiarSede(el.dataset.id); },
    nuevoRegistro: () => { resetReg(); render(); },
    elegirRutaB: (el) => {
      resetReg(); S.reg.rutaId = el.dataset.id; render();
      const m = $('.mov-opc:not([disabled])'); if (m) { m.focus(); m.scrollIntoView && m.scrollIntoView(false); }
    },
    elegirMovB: (el) => {
      if (el.disabled) return;
      S.reg.mov = el.dataset.mov; S.reg.cant = {}; S.reg.avisoDif = false; S.reg.motivoId = ''; S.reg.obs = '';
      render(); enfocarPaso();
    },
    recibirTraslado: (el) => { resetReg(); S.reg.viajeId = el.dataset.id; S.reg.mov = 'llegada'; render(); window.scrollTo(0, 0); enfocarPaso(); },
    cambiarRutaB: () => { resetReg(); render(); const i = $('#buscaRuta'); if (i) i.focus(); },
    borrarBusca: () => { const i = $('#buscaRuta'); if (!i) return; i.value = ''; INPUT.buscaRuta(i); i.focus(); },
    step: (el) => {
      const id = el.dataset.t;
      const v = Math.max(0, num(S.reg.cant[id]) + Number(el.dataset.d));
      S.reg.cant[id] = v;
      const inp = $('.stepper input[data-t="' + id + '"]'); if (inp) inp.value = v;
      actualizarConteo();
    },
    guardarSalida: () => {
      if (S.reg.traslado) return guardarTraslado();
      const ruta = rutaPorId(S.reg.rutaId);
      if (!ruta) { toast('Seleccione la ruta', 'error'); return; }
      const cant = limpiarCant(S.reg.cant);
      if (!sum(cant)) { toast('Digite la cantidad de canastas que salen', 'error'); enfocarPaso(); return; }
      if (abiertoDeRuta(ruta.id)) { toast('Esta ruta ya tiene una salida sin llegada', 'error'); render(); return; }
      confirmar('Confirmar salida', '<dl class="resumen-reg"><dt>Sede</dt><dd>' + esc(nombreSede(S.sede)) + '</dd><dt>Ruta</dt><dd>' + esc(ruta.nombre) + '</dd>' +
        '<dt>Movimiento</dt><dd>⬆ SALIDA</dd><dt>Registra</dt><dd><b>' + esc(sesion.nombre) + '</b> · CC ' + esc(sesion.cedula) + '</dd></dl>' + tablaCant(cant) +
        '<p class="espacio-v">¿Los datos son correctos? Después no se pueden modificar.</p>',
      'Sí, registrar salida', () => {
        if (abiertoDeRuta(ruta.id)) { toast('Esta ruta ya tiene una salida sin llegada', 'error'); return; }
        const id = uuid();
        agregarOp('salida', { id: id, sedeId: S.sede, rutaId: ruta.id, rutaNombre: ruta.nombre, salida: cant, fechaSalida: nowISO(), salidaPor: quien() });
        S.reg.resultado = { tipo: 'salida', viajeId: id };
        render(); window.scrollTo(0, 0);
      });
    },
    guardarLlegada: () => {
      const v = viajeLlegada();
      if (!v) { toast('Este despacho ya no tiene llegada pendiente', 'error'); resetReg(); render(); return; }
      const mostrar = !!db.config.mostrarSalida;
      const cant = limpiarCant(S.reg.cant);
      const hay = hayDiferenciaActual(v);
      const box = $('#novBox');
      if (hay) {
        if (box.hidden || (!mostrar && !S.reg.avisoDif)) {
          S.reg.avisoDif = true; box.hidden = false; box.scrollIntoView();
          toast('El conteo no coincide con lo que salió. Verifique y, si es correcto, explique la novedad.', 'warn');
          return;
        }
        const min = Number(db.config.minObs) || 1;
        if (!S.reg.motivoId) { toast('Seleccione el motivo de la novedad', 'error'); $('#novBox select').focus(); return; }
        if (S.reg.obs.trim().length < min) { toast('La observación es obligatoria (mínimo ' + min + ' caracteres)', 'error'); $('#novBox textarea').focus(); return; }
      } else if (!sum(cant)) { toast('Digite las canastas que llegaron', 'error'); enfocarPaso(); return; }
      const motivo = hay ? db.motivos.find((m) => m.id === S.reg.motivoId) : null;
      confirmar(hay ? 'Confirmar llegada CON NOVEDAD' : 'Confirmar llegada', '<dl class="resumen-reg"><dt>Sede</dt><dd>' + esc(nombreSede(v.sedeId)) + '</dd><dt>Ruta</dt><dd>' + esc(v.rutaNombre) + '</dd>' +
        '<dt>Movimiento</dt><dd>⬇ LLEGADA</dd><dt>Recibe</dt><dd><b>' + esc(sesion.nombre) + '</b> · CC ' + esc(sesion.cedula) + '</dd>' +
        (hay ? '<dt>Motivo</dt><dd>' + esc(motivo.nombre) + '</dd><dt>Observación</dt><dd>' + esc(S.reg.obs.trim()) + '</dd>' : '') + '</dl>' +
        tablaCant(v.salida, cant, mostrar) + '<p class="espacio-v">¿Los datos son correctos? Después no se pueden modificar.</p>',
      'Sí, registrar llegada', () => {
        if (!viajeLlegada()) { toast('Este despacho ya no tiene llegada pendiente', 'error'); return; }
        agregarOp('llegada', { id: v.id, llegada: cant, fechaLlegada: nowISO(), llegadaPor: quien(),
          motivoId: hay ? motivo.id : null, motivo: hay ? motivo.nombre : null, observacion: hay ? S.reg.obs.trim() : null });
        S.reg.resultado = { tipo: 'llegada', viajeId: v.id };
        render(); window.scrollTo(0, 0);
      }, hay ? 'danger' : 'primary');
    },

    // --- resumen / movimientos ---
    dia: (el) => { const d = Number(el.dataset.d); S.fecha = d === 0 ? hoy() : sumarDias(S.fecha, d); if (S.fecha > hoy()) S.fecha = hoy(); render(); },
    verViaje: (el) => {
      const v = (S.ultimaLista || []).find((x) => x.id === el.dataset.id) || db.viajes.find((x) => x.id === el.dataset.id);
      if (!v) return;
      const botones = [{ txt: 'Cerrar' }];
      if (!v.anulado && !v.pendiente) botones.unshift({ txt: 'Anular registro', cls: 'danger', fn: () => { setTimeout(() => anularViaje(v), 0); } });
      abrirModal('Despacho — ' + v.rutaNombre, detalleViaje(v), botones);
    },
    exportarCSV: () => exportarCSV(S.ultimaLista || []),

    // --- novedades ---
    novFiltro: (el) => { S.novFiltro = el.dataset.f; render(); },
    resolverNov: (el) => {
      const v = db.viajes.find((x) => x.id === el.dataset.id), estado = el.dataset.e;
      abrirModal(estado === 'recuperada' ? 'Canastas recuperadas' : 'Confirmar pérdida',
        '<p>' + (estado === 'recuperada' ? 'Las <b>' + faltantesDe(v) + '</b> canasta(s) faltantes de <b>' + esc(v.rutaNombre) + '</b> regresaron a la sede. Volverán a contar en el inventario.'
          : 'Las <b>' + faltantesDe(v) + '</b> canasta(s) faltantes de <b>' + esc(v.rutaNombre) + '</b> se dan por perdidas y se descuentan del inventario.') + '</p>' +
        '<label>Nota (opcional)<textarea name="nota" rows="2" placeholder="Ej: Las trajo el conductor el día siguiente"></textarea></label>',
      [{ txt: 'Cancelar', cls: 'ghost' }, { txt: 'Confirmar', cls: estado === 'recuperada' ? 'primary' : 'warn',
        fn: (m) => accionAdmin('novedad', { id: v.id, estado: estado, nota: $('[name=nota]', m).value.trim() }, 'Novedad actualizada') }]);
    },

    // --- inventario ---
    conteo: (el) => {
      const x = inventario().find((i) => i.t.id === el.dataset.id);
      abrirModal('Conteo físico — ' + x.t.nombre + ' — ' + nombreSede(S.sede),
        '<p>Cuente las canastas <b>' + esc(x.t.nombre) + '</b> que hay físicamente en la sede ahora.</p>' +
        '<p class="muted">Según el sistema hay <b>' + x.enSede + '</b> en sede y <b>' + x.enRuta + '</b> en ruta.</p>' +
        '<label>Canastas contadas en la sede<input name="contadas" type="number" min="0" pattern="[0-9]*" value="' + Math.max(0, x.enSede) + '"></label>' +
        '<p class="help">El inventario total quedará en: contadas + las que estén en ruta.</p>',
      [{ txt: 'Cancelar', cls: 'ghost' }, { txt: 'Guardar conteo', cls: 'primary', fn: (m) => {
        const raw = $('[name=contadas]', m).value;
        if (raw === '' || Number(raw) < 0) { toast('Digite la cantidad contada', 'error'); return false; }
        return accionAdmin('conteo', { sedeId: S.sede, tipoId: x.t.id, contadas: num(raw) }, 'Conteo guardado');
      } }]);
    },

    // --- configuración ---
    crudNuevo: (el) => abrirCrud(el.dataset.k, null),
    crudEditar: (el) => abrirCrud(el.dataset.k, db[el.dataset.k].find((x) => x.id === el.dataset.id)),
    toggleActivo: (el) => {
      const key = el.dataset.k, it = db[key].find((x) => x.id === el.dataset.id);
      el.disabled = true;
      accionAdmin('activo', { tabla: key, id: it.id, activo: !it.activo }, it.activo ? 'Desactivado' : 'Activado').catch(() => { el.disabled = false; });
    },
    usuarioNuevo: () => abrirUsuario(null),
    usuariosLote: () => abrirLote(),
    usuarioEditar: (el) => abrirUsuario(db.usuarios.find((u) => u.id === el.dataset.id)),
    recargarEquipos: () => { S.equipos = null; render(); },
    toggleEquipo: (el) => {
      el.disabled = true;
      admin('activo', { tabla: 'dispositivos', id: el.dataset.id, activo: el.dataset.a === '1' })
        .then(() => { S.equipos = null; render(); toast('Equipo actualizado'); }, (e) => { el.disabled = false; toast(e.mensaje, 'error'); });
    },
    desvincular: () => {
      const pend = pendientesCola().length;
      abrirModal('Desvincular este equipo', (pend ? '<div class="aviso err">Hay <b>' + pend + '</b> registro(s) sin enviar al servidor. Si desvincula ahora se PERDERÁN.</div>' : '') +
        '<p>Este equipo dejará de estar autorizado y para volver a usarlo un administrador deberá activarlo de nuevo.</p><label>Para confirmar escriba <b>DESVINCULAR</b><input name="conf"></label>',
      [{ txt: 'Cancelar', cls: 'ghost' }, { txt: 'Desvincular', cls: 'danger', fn: (m) => {
        if ($('[name=conf]', m).value.trim().toUpperCase() !== 'DESVINCULAR') { toast('Escriba DESVINCULAR para confirmar', 'error'); return false; }
        const tk = token;
        const limpiar = () => {
          [K.token, K.datos, K.cola, K.enviadas].forEach((k) => localStorage.removeItem(k));
          token = null; datos = null; cola = []; enviadas = []; sesion = null; sessionStorage.removeItem(K.sesion); S.act = null; render();
        };
        return admin('activo', { tabla: 'dispositivos', id: tk, activo: false }).then(limpiar, limpiar);
      } }]);
    }
  };

  function anularViaje(v) {
    abrirModal('Anular registro', '<div class="aviso warn">El registro quedará marcado como anulado (no se borra) y no contará en los totales.' +
      (v.estado === 'en_ruta' ? ' La ruta quedará libre para registrar una nueva salida.' : '') + '</div>' +
      tablaCant(v.salida, v.estado === 'cerrado' ? v.llegada : undefined) +
      '<label class="espacio-v">Motivo de la anulación *<textarea name="motivo" rows="2" placeholder="Ej: Se registró en la ruta equivocada"></textarea></label>',
    [{ txt: 'Cancelar', cls: 'ghost' }, { txt: 'Anular', cls: 'danger', fn: (m) => {
      const mot = $('[name=motivo]', m).value.trim();
      if (mot.length < 5) { toast('Escriba el motivo de la anulación', 'error'); return false; }
      return accionAdmin('anular', { id: v.id, motivo: mot }, 'Registro anulado');
    } }]);
  }

  function abrirCrud(key, item) {
    const c = CRUD[key];
    let extra = '';
    abrirModal((item ? 'Editar ' : (c.sing === 'sede' || c.sing === 'ruta' ? 'Nueva ' : 'Nuevo ')) + c.sing, extra + formCampos(c.campos, item || (key === 'tipos' ? { orden: db.tipos.length + 1 } : {})),
      [{ txt: 'Cancelar', cls: 'ghost' }, { txt: 'Guardar', cls: 'primary', fn: (m) => {
        const vals = { id: item ? item.id : null };
        for (let i = 0; i < c.campos.length; i++) {
          const f = c.campos[i], inp = $('[name=' + f.k + ']', m), val = inp.value.trim();
          if (f.req && !val) { toast('"' + f.l + '" es obligatorio', 'error'); inp.focus(); return false; }
          vals[f.k] = val;
        }
        return accionAdmin('guardar', { tabla: key, item: vals }, 'Guardado');
      } }]);
  }

  function abrirUsuario(u) {
    abrirModal(u ? 'Editar usuario' : 'Nuevo usuario', formUsuario(u), [{ txt: 'Cancelar', cls: 'ghost' }, { txt: 'Guardar', cls: 'primary', fn: (m) => {
      const cedula = limpiarCedula($('[name=cedula]', m).value), nombre = $('[name=nombre]', m).value.trim();
      const rol = $('[name=rol]', m).value, clave = $('[name=clave]', m).value;
      const q = $('[name=quitarClave]', m), quitar = !!(q && q.checked);
      if (!cedula || !nombre) { toast('Cédula y nombre son obligatorios', 'error'); return false; }
      if (clave && clave.length < 4) { toast('La clave debe tener mínimo 4 caracteres', 'error'); return false; }
      const sedeId = $('[name=sedeId]', m).value || null;
      let modulos = null;
      if (rol === 'admin') {
        const ofrecidos = MODULOS.filter((x) => tieneModulo(x[0])).map((x) => x[0]);
        modulos = ofrecidos.filter((x) => { const c = $('[name=mod_' + x + ']', m); return c && c.checked; });
        if (!modulos.length) { toast('Marque al menos un módulo para el administrador', 'error'); return false; }
        if (!sesion.modulos && modulos.length === MODULOS.length) modulos = null;   // todos
      }
      return accionAdmin('usuario', { id: u ? u.id : null, cedula: cedula, nombre: nombre, rol: rol, sedeId: sedeId, modulos: modulos,
        claveHash: clave ? hashClave(cedula, clave) : null, quitarClave: quitar }, 'Usuario guardado')
        .then((r) => {
          if (u && u.id === sesion.id && clave) { sesion.claveHash = hashClave(cedula, clave); sesion.cedula = cedula; guardarSesion(); }
          return r;
        });
    } }]);
  }

  function exportarCSV(lista) {
    const tipos = tiposPara(sumaPorTipo(lista, 'salida'), sumaPorTipo(lista, 'llegada'));
    const cab = ['Sede', 'Ruta', 'Estado', 'Fecha salida', 'Cédula salida', 'Registró salida'].concat(tipos.map((t) => 'Salieron ' + t.nombre), ['Total salieron',
      'Fecha llegada', 'Cédula llegada', 'Registró llegada'], tipos.map((t) => 'Llegaron ' + t.nombre), ['Total llegaron', 'Diferencia',
      'Motivo novedad', 'Observación', 'Estado novedad', 'Resolvió', 'Nota resolución', 'Anulado', 'Motivo anulación']);
    const estadoTxt = (v) => (v.anulado ? 'Anulado' : v.estado === 'en_ruta' ? 'En ruta' : v.novedad ? 'Con novedad' : 'Completo');
    const nv = (v) => v.novedad || {};
    const filas = lista.map((v) => [nombreSede(v.sedeId), v.rutaNombre, estadoTxt(v), fmtFecha(v.fechaSalida), (v.salidaPor || {}).cedula, (v.salidaPor || {}).nombre]
      .concat(tipos.map((t) => (v.salida && v.salida[t.id]) || 0), [sum(v.salida),
        v.fechaLlegada ? fmtFecha(v.fechaLlegada) : '', (v.llegadaPor || {}).cedula || '', (v.llegadaPor || {}).nombre || ''],
      tipos.map((t) => (v.llegada ? v.llegada[t.id] || 0 : '')), [v.llegada ? sum(v.llegada) : '', v.llegada ? sum(v.llegada) - sum(v.salida) : '',
        nv(v).motivo || '', nv(v).observacion || '', v.novedad ? { pendiente: 'Pendiente', recuperada: 'Recuperadas', perdida: 'Pérdida' }[v.novedad.estado] : '',
        (nv(v).resueltaPor || {}).nombre || '', nv(v).notaResolucion || '', v.anulado ? 'Sí' : 'No', v.motivoAnulacion || '']));
    const celda = (x) => { const s = String(x == null ? '' : x); return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    descargar('movimientos-canastas-' + S.filtro.desde + '_a_' + S.filtro.hasta + '.csv', '﻿' + [cab].concat(filas).map((f) => f.map(celda).join(';')).join('\r\n'), 'text/csv;charset=utf-8');
  }

  /* =====================================================================
     FORMULARIOS
     ===================================================================== */
  function leerForm(f) { const r = {}; $$('input, select, textarea', f).forEach((el) => { if (el.name) r[el.name] = el.type === 'checkbox' ? el.checked : el.value; }); return r; }
  function bloquear(f, si) { $$('button', f).forEach((b) => { b.disabled = si; }); }

  const FORM = {
    setup: (f) => {
      const d = leerForm(f), cedula = limpiarCedula(d.cedula);
      if (!d.sede.trim() || !cedula || !d.nombre.trim()) { toast('Complete todos los campos', 'error'); return; }
      if (d.clave.length < 4) { toast('La clave debe tener mínimo 4 caracteres', 'error'); return; }
      if (d.clave !== d.clave2) { toast('Las claves no coinciden', 'error'); return; }
      bloquear(f, true);
      rpc('cc_setup', { p_sede: d.sede.trim(), p_cedula: cedula, p_nombre: d.nombre.trim(), p_clave_hash: hashClave(cedula, d.clave), p_dispositivo: nombreEquipo() })
        .then((r) => activado(r.token, 'Sistema creado. Ingrese con su cédula y cree las rutas.'), (e) => { bloquear(f, false); toast(e.mensaje, 'error'); });
    },
    activar: (f) => {
      const d = leerForm(f), cedula = limpiarCedula(d.cedula);
      if (!cedula || !d.clave) { toast('Complete todos los campos', 'error'); return; }
      const h = hashClave(cedula, d.clave);
      const activar = (sede) => rpc('cc_activar', { p_cedula: cedula, p_clave_hash: h, p_dispositivo: nombreEquipo(), p_sede: sede || null })
        .then((r) => activado(r.token, 'Equipo activado'), (e) => { bloquear(f, false); toast(e.mensaje, 'error'); });
      bloquear(f, true);
      if (d.sedeEquipo !== undefined) { activar(d.sedeEquipo); return; }       // segundo paso: ya eligió la sede
      rpc('cc_sedes', { p_cedula: cedula, p_clave_hash: h }).then((r) => {
        if (!r.general) { activar(null); return; }                            // admin de una sede: el equipo queda en su sede
        // Administrador general: elegir la sede del equipo
        const box = $('#sedeEquipoBox');
        box.innerHTML = '<label>Sede de este equipo<select name="sedeEquipo">' +
          r.sedes.map((s) => '<option value="' + s.id + '">' + esc(s.nombre) + '</option>').join('') +
          '<option value="">Todas las sedes (equipo de administración)</option></select>' +
          '<span class="help">Las terminales de una sede solo descargan y registran datos de esa sede.</span></label>';
        box.hidden = false; bloquear(f, false);
        $('button', f).textContent = 'Activar equipo en esta sede';
      }, (e) => { bloquear(f, false); toast(e.mensaje, 'error'); });
    },
    login: (f) => {
      const cedula = limpiarCedula($('[name=cedula]', f).value);
      const claveInp = $('[name=clave]', f);
      const u = db.usuarios.find((x) => x.cedula === cedula);
      if (!u || !u.activo) { toast(u ? 'Usuario inactivo. Consulte al administrador.' : 'Cédula no registrada. Consulte al administrador.', 'error'); return; }
      const sedeOk = sedesActivas().some((s) => (!u.sedeId || s.id === u.sedeId) && (!db.dispositivoSede || s.id === db.dispositivoSede));
      if (!sedeOk) { toast('Su usuario no tiene acceso a la sede de este equipo', 'error'); return; }
      let h = null;
      if (u.claveHash) {
        const box = $('#claveBox');
        if (box.hidden) { box.hidden = false; claveInp.focus(); return; }
        h = hashClave(u.cedula, claveInp.value);
        if (h !== u.claveHash) { toast('Clave incorrecta', 'error'); claveInp.value = ''; claveInp.focus(); return; }
      }
      iniciarSesion(u, h);
    },
    general: (f) => {
      const d = leerForm(f);
      bloquear(f, true);
      accionAdmin('config', { mostrarSalida: d.mostrarSalida === '1', horasAlerta: Number(d.horasAlerta) || 0,
        minObs: Number(d.minObs) || 1, minutosInactividad: Number(d.minutosInactividad) || 0 }, 'Configuración guardada')
        .then(() => reiniciarInactividad(), () => bloquear(f, false));
    }
  };
  function activado(tk, msg) {
    token = tk; localStorage.setItem(K.token, tk);
    // Se conservan los registros pendientes: se envían con el nuevo registro del equipo
    datos = null; localStorage.removeItem(K.datos); reconstruir();
    render();
    sincronizar().then(() => { render(); toast(msg); });
  }

  const INPUT = {
    cant: (el) => { S.reg.cant[el.dataset.t] = num(el.value); actualizarConteo(); },
    // Buscador de rutas: filtra la lista sin redibujar la pantalla (no se cierra el teclado)
    buscaRuta: (el) => {
      S.reg.busca = el.value;
      const l = $('#bsLista'); if (l) l.innerHTML = listaRutas(rutasDeSede(), el.value);
      const x = $('.bs-x'); if (x) x.hidden = !el.value;
    },
    motivo: (el) => { S.reg.motivoId = el.value; },
    loteTexto: (el) => { const b = $('#lotePrev'); if (b) b.innerHTML = vistaLote(parsearLote(el.value)); },
    obs: (el) => { S.reg.obs = el.value; actualizarConteo(); },
    bitFiltro: (el) => {
      S.bitFiltro = el.value;
      clearTimeout(tBit);
      tBit = setTimeout(() => { S.bitacora = null; render(); const n = $('[data-in=bitFiltro]'); if (n) { n.focus(); n.value = n.value; } }, 500);
    }
  };
  function cambiarSede(id) {
    S.sede = id || '';
    if (S.sede) localStorage.setItem(K.sede, S.sede);
    guardarSesion(); resetReg(); remoto = {}; S.bitacora = null; S.equipos = null;
    S.filtro.ruta = ''; render(); window.scrollTo(0, 0);
  }
  const CHANGE = {
    sede: (el) => cambiarSede(el.value),
    trasladoReg: (el) => { const si = el.checked; resetReg(); S.reg.traslado = si; render(); const d = $('#selDestino'); if (d) d.focus(); },
    destinoReg: (el) => { S.reg.destinoId = el.value; S.reg.cant = {}; render(); enfocarPaso(); },
    rolUsuario: (el) => { const b = $('#modBox'); if (b) b.hidden = el.value !== 'admin'; },
    fechaResumen: (el) => { if (el.value) { S.fecha = el.value > hoy() ? hoy() : el.value; render(); } },
    filtro: (el) => { S.filtro[el.dataset.k] = el.value; if (S.filtro.desde > S.filtro.hasta) S.filtro.hasta = S.filtro.desde; render(); }
  };

  /* =====================================================================
     EVENTOS
     ===================================================================== */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const mb = t.closest && t.closest('[data-modal-btn]');
    if (mb) { e.preventDefault(); if (!mb.disabled) ejecutarBotonModal(Number(mb.getAttribute('data-modal-btn'))); return; }
    if (t.id === 'modal') { cerrarModal(); return; }
    const el = t.closest && t.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  }, false);
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.hasAttribute('data-modal-form')) {
      for (let i = botonesModal.length - 1; i >= 0; i--) if (botonesModal[i].fn) { const b = $('#modal [data-modal-btn="' + i + '"]'); if (b && !b.disabled) ejecutarBotonModal(i); break; }
      return;
    }
    const fn = FORM[f.getAttribute('data-form')];
    if (fn) fn(f);
  }, false);
  const alEscribir = (e) => {
    const el = e.target.closest && e.target.closest('[data-in]');
    if (el && INPUT[el.dataset.in]) INPUT[el.dataset.in](el, e);
  };
  document.addEventListener('input', alEscribir, false);
  document.addEventListener('change', (e) => {
    const el = e.target.closest && e.target.closest('[data-chg]');
    if (el && CHANGE[el.dataset.chg]) CHANGE[el.dataset.chg](el, e);
    if (e.target.tagName === 'SELECT') alEscribir(e);
  }, false);
  document.addEventListener('keydown', (e) => {
    const k = e.key || '', code = e.keyCode;
    if ((k === 'Escape' || k === 'Esc' || code === 27) && !$('#modal').hidden) { cerrarModal(); return; }
    // Terminales RF con teclado físico: ENTER en una cantidad pasa a la siguiente
    // ENTER en el buscador elige la primera ruta encontrada
    if ((k === 'Enter' || code === 13) && e.target.id === 'buscaRuta') {
      e.preventDefault();
      const b = $('#bsLista .bs-item'); if (b) ACT.elegirRutaB(b);
      return;
    }
    if ((k === 'Enter' || code === 13) && e.target.matches && e.target.matches('.stepper input')) {
      e.preventDefault();
      const ins = $$('.stepper input'), i = ins.indexOf(e.target);
      if (i >= 0 && i < ins.length - 1) ins[i + 1].focus();
      else { const b = $('[data-act=guardarSalida], [data-act=guardarLlegada]'); if (b) b.focus(); }
    }
  }, false);
  document.addEventListener('focusin', (e) => {
    if (e.target.matches && e.target.matches('.stepper input')) { const t = e.target; setTimeout(() => { try { t.select(); } catch (x) { /* nada */ } }, 0); }
  }, false);
  window.addEventListener('online', () => { sincronizar(); }, false);
  window.addEventListener('offline', () => { red.estado = 'offline'; red.mensaje = 'Sin conexión'; pintarEstado(); }, false);

  /* =====================================================================
     INSTALACIÓN Y ARRANQUE
     ===================================================================== */
  let eventoInstalar = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); eventoInstalar = e; const b = $('#btnInstalar'); if (b) b.hidden = false; }, false);

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').then(null, (err) => { if (window.console) console.warn('SW:', err); }); }, false);
  }
  if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) { /* nada */ } }

  reconstruir();
  if (datos) cargarSesion();
  render();
  reiniciarInactividad();
  if (token) sincronizar();
  // Sincroniza cada minuto (envía pendientes y trae lo nuevo de los otros equipos)
  setInterval(() => { if (token) sincronizar(); }, Number(CFG.segundosSync || 60) * 1000);
  setInterval(() => { if (sesion && S.view === 'resumen') refrescarSiSePuede(); }, 60000);

  window.__canastas = { sha256: sha256, get db() { return db; }, get cola() { return cola; }, sincronizar: sincronizar };
})();
