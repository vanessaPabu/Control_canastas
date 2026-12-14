/* ARCHIVO GENERADO por build.js — no editar. El código fuente está en src/ */
/* Complementos para Chrome antiguo (terminales de radiofrecuencia, Android 4.x/5.x).
   Escrito directamente en ES5. Solo se activan si el navegador no trae la función. */
(function () {
  'use strict';
  var AP = Array.prototype, OP = Object.prototype;

  if (!AP.find) AP.find = function (fn, t) { for (var i = 0; i < this.length; i++) if (fn.call(t, this[i], i, this)) return this[i]; return undefined; };
  if (!AP.findIndex) AP.findIndex = function (fn, t) { for (var i = 0; i < this.length; i++) if (fn.call(t, this[i], i, this)) return i; return -1; };
  if (!AP.includes) AP.includes = function (x) { return this.indexOf(x) !== -1; };
  if (!Array.from) Array.from = function (a) { return AP.slice.call(a); };
  if (!String.prototype.includes) String.prototype.includes = function (s) { return this.indexOf(s) !== -1; };
  if (!String.prototype.startsWith) String.prototype.startsWith = function (s) { return this.lastIndexOf(s, 0) === 0; };
  if (!Object.keys) Object.keys = function (o) { var r = []; for (var k in o) if (OP.hasOwnProperty.call(o, k)) r.push(k); return r; };
  if (!Object.assign) {
    Object.assign = function (t) {
      for (var i = 1; i < arguments.length; i++) { var s = arguments[i]; if (s) for (var k in s) if (OP.hasOwnProperty.call(s, k)) t[k] = s[k]; }
      return t;
    };
  }
  if (!Object.values) Object.values = function (o) { return Object.keys(o).map(function (k) { return o[k]; }); };
  if (!Object.entries) Object.entries = function (o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }); };
  if (!Date.now) Date.now = function () { return new Date().getTime(); };

  // DOM
  var EP = window.Element && Element.prototype;
  if (EP && !EP.matches) EP.matches = EP.webkitMatchesSelector || EP.msMatchesSelector || EP.mozMatchesSelector;
  if (EP && !EP.closest) {
    EP.closest = function (sel) {
      var el = this;
      while (el && el.nodeType === 1) { if (el.matches(sel)) return el; el = el.parentNode; }
      return null;
    };
  }
  if (EP && !('dataset' in document.documentElement)) {
    Object.defineProperty(EP, 'dataset', { get: function () {
      var r = {}, a = this.attributes;
      for (var i = 0; i < a.length; i++) if (a[i].name.indexOf('data-') === 0) r[a[i].name.slice(5).replace(/-(.)/g, function (m, c) { return c.toUpperCase(); })] = a[i].value;
      return r;
    } });
  }
  if (EP && !('hidden' in document.documentElement)) {
    Object.defineProperty(EP, 'hidden', {
      get: function () { return this.hasAttribute('hidden'); },
      set: function (v) { if (v) this.setAttribute('hidden', ''); else this.removeAttribute('hidden'); }
    });
  }
  if (EP && !('firstElementChild' in document.documentElement)) {
    Object.defineProperty(EP, 'firstElementChild', { get: function () { var c = this.firstChild; while (c && c.nodeType !== 1) c = c.nextSibling; return c; } });
  }

  // Promise mínima (Chrome < 33)
  if (typeof window.Promise !== 'function') {
    var P = function (fn) {
      var self = this; self._s = 0; self._v = undefined; self._cb = [];
      function fin(s, v) {
        if (self._s) return;
        if (s === 1 && v && typeof v.then === 'function') { try { v.then(function (x) { fin(1, x); }, function (x) { fin(2, x); }); } catch (e) { fin(2, e); } return; }
        self._s = s; self._v = v;
        setTimeout(function () { for (var i = 0; i < self._cb.length; i++) self._cb[i](); self._cb = []; }, 0);
      }
      try { fn(function (v) { fin(1, v); }, function (e) { fin(2, e); }); } catch (e) { fin(2, e); }
    };
    P.prototype.then = function (ok, ko) {
      var self = this;
      return new P(function (res, rej) {
        function run() {
          var h = self._s === 1 ? ok : ko;
          if (typeof h !== 'function') { (self._s === 1 ? res : rej)(self._v); return; }
          try { res(h(self._v)); } catch (e) { rej(e); }
        }
        if (self._s) setTimeout(run, 0); else self._cb.push(run);
      });
    };
    P.prototype['catch'] = function (ko) { return this.then(null, ko); };
    P.resolve = function (v) { return new P(function (r) { r(v); }); };
    P.reject = function (e) { return new P(function (r, j) { j(e); }); };
    P.all = function (arr) {
      return new P(function (res, rej) {
        var r = [], n = arr.length; if (!n) { res(r); return; }
        arr.forEach(function (p, i) { P.resolve(p).then(function (v) { r[i] = v; if (--n === 0) res(r); }, rej); });
      });
    };
    window.Promise = P;
  }
})();

(function () {
  'use strict';

  var CFG = window.CANASTAS_CONFIG || {};
  var $ = function $(s, r) {
    return (r || document).querySelector(s);
  };
  var $$ = function $$(s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  };
  var esc = function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[c];
    });
  };
  var nowISO = function nowISO() {
    return new Date().toISOString();
  };
  var pad = function pad(n) {
    return (n < 10 ? '0' : '') + n;
  };
  var dayKey = function dayKey(d) {
    d = new Date(d);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  };
  var hoy = function hoy() {
    return dayKey(new Date());
  };
  var parseDia = function parseDia(key) {
    var p = key.split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  };
  var sumarDias = function sumarDias(key, n) {
    var d = parseDia(key);
    d.setDate(d.getDate() + n);
    return dayKey(d);
  };
  var fmtFecha = function fmtFecha(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  };
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var fmtDia = function fmtDia(key) {
    var d = parseDia(key);
    var s = DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear();
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  var sum = function sum(o) {
    return Object.keys(o || {}).reduce(function (a, k) {
      return a + (Number(o[k]) || 0);
    }, 0);
  };
  var num = function num(v) {
    var n = Math.floor(Number(v));
    return isFinite(n) && n > 0 ? n : 0;
  };
  var horasDesde = function horasDesde(iso) {
    return (Date.now() - new Date(iso).getTime()) / 3600000;
  };
  var duracion = function duracion(h) {
    return h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : h < 48 ? Math.floor(h) + ' h ' + Math.round(h % 1 * 60) + ' min' : Math.floor(h / 24) + ' días';
  };
  var porNombre = function porNombre(a, b) {
    return String(a.nombre).localeCompare(String(b.nombre), 'es', {
      numeric: true
    });
  };
  var limpiarCedula = function limpiarCedula(s) {
    return String(s || '').replace(/[\s.]/g, '');
  };
  var mapa = function mapa(lista) {
    var m = {};
    lista.forEach(function (k) {
      m[k] = true;
    });
    return m;
  };
  function uuid() {
    var b = new Array(16);
    var cr = window.crypto || window.msCrypto;
    if (cr && cr.getRandomValues) {
      var a = new Uint8Array(16);
      cr.getRandomValues(a);
      for (var i = 0; i < 16; i++) b[i] = a[i];
    } else for (var _i = 0; _i < 16; _i++) b[_i] = Math.floor(Math.random() * 256);
    b[6] = b[6] & 0x0f | 0x40;
    b[8] = b[8] & 0x3f | 0x80;
    var h = b.map(function (x) {
      return (x < 16 ? '0' : '') + x.toString(16);
    }).join('');
    return h.substr(0, 8) + '-' + h.substr(8, 4) + '-' + h.substr(12, 4) + '-' + h.substr(16, 4) + '-' + h.substr(20, 12);
  }
  function sha256(texto) {
    var ascii = unescape(encodeURIComponent(texto));
    var rr = function rr(v, a) {
      return v >>> a | v << 32 - a;
    };
    var maxWord = Math.pow(2, 32);
    var result = '';
    var words = [];
    var bitLen = ascii.length * 8;
    var hash = [];
    var k = [];
    var pc = 0;
    var comp = {};
    for (var cand = 2; pc < 64; cand++) {
      if (!comp[cand]) {
        for (var i = 0; i < 313; i += cand) comp[i] = cand;
        hash[pc] = Math.pow(cand, 0.5) * maxWord | 0;
        k[pc++] = Math.pow(cand, 1 / 3) * maxWord | 0;
      }
    }
    var s = ascii + '\x80';
    while (s.length % 64 - 56) s += '\x00';
    for (var _i2 = 0; _i2 < s.length; _i2++) words[_i2 >> 2] |= s.charCodeAt(_i2) << (3 - _i2) % 4 * 8;
    words[words.length] = bitLen / maxWord | 0;
    words[words.length] = bitLen;
    for (var j = 0; j < words.length;) {
      var w = words.slice(j, j += 16);
      var old = hash;
      hash = hash.slice(0, 8);
      for (var _i3 = 0; _i3 < 64; _i3++) {
        var w15 = w[_i3 - 15],
          w2 = w[_i3 - 2];
        var a = hash[0],
          e = hash[4];
        var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + (e & hash[5] ^ ~e & hash[6]) + k[_i3] + (w[_i3] = _i3 < 16 ? w[_i3] : w[_i3 - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ w15 >>> 3) + w[_i3 - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ w2 >>> 10) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + (a & hash[1] ^ a & hash[2] ^ hash[1] & hash[2]);
        hash = [t1 + t2 | 0].concat(hash);
        hash[4] = hash[4] + t1 | 0;
      }
      for (var _i4 = 0; _i4 < 8; _i4++) hash[_i4] = hash[_i4] + old[_i4] | 0;
    }
    for (var _i5 = 0; _i5 < 8; _i5++) for (var _j = 3; _j + 1; _j--) {
      var b = hash[_i5] >> _j * 8 & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
    return result;
  }
  var hashClave = function hashClave(cedula, clave) {
    return sha256('canastas|' + cedula + '|' + clave);
  };
  function leerJSON(clave, defecto) {
    try {
      var v = JSON.parse(localStorage.getItem(clave));
      return v == null ? defecto : v;
    } catch (e) {
      return defecto;
    }
  }
  function escribirJSON(clave, valor) {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch (e) {
      toast('No se pudo guardar en el equipo: almacenamiento lleno', 'error');
    }
  }
  function descargar(nombre, contenido, mime) {
    var blob = new Blob([contenido], {
      type: mime
    });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      document.body.removeChild(a);
    }, 1500);
  }
  var URL_API = String(CFG.supabaseUrl || '').replace(/\/+$/, '');
  var CLAVE_API = String(CFG.supabaseKey || '');
  var configurado = function configurado() {
    return /^https?:\/\//.test(URL_API) && CLAVE_API.length > 20;
  };
  function rpc(fn, params, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var xhr;
      try {
        xhr = new XMLHttpRequest();
        xhr.open('POST', URL_API + '/rest/v1/rpc/' + fn, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader('apikey', CLAVE_API);
        if (CLAVE_API.indexOf('eyJ') === 0) xhr.setRequestHeader('Authorization', 'Bearer ' + CLAVE_API);
        xhr.timeout = timeoutMs || 20000;
      } catch (e) {
        reject({
          tipo: 'red',
          mensaje: 'No se pudo conectar'
        });
        return;
      }
      xhr.onload = function () {
        var cuerpo = null;
        try {
          cuerpo = xhr.responseText ? JSON.parse(xhr.responseText) : null;
        } catch (e) {
          cuerpo = null;
        }
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(cuerpo);
          return;
        }
        if (xhr.status === 0 || xhr.status >= 500 || xhr.status === 408 || xhr.status === 429) {
          reject({
            tipo: 'red',
            mensaje: 'El servidor no responde (' + xhr.status + ')'
          });
          return;
        }
        var msg = cuerpo && cuerpo.message || 'Error ' + xhr.status;
        if (xhr.status === 404 || cuerpo && cuerpo.code === 'PGRST202') msg = 'Falta instalar el esquema en Supabase (supabase/esquema.sql)';
        if (xhr.status === 401) msg = 'La clave de Supabase de js/config.js no es válida';
        reject({
          tipo: 'negocio',
          mensaje: msg,
          codigo: cuerpo && cuerpo.hint || ''
        });
      };
      xhr.onerror = function () {
        return reject({
          tipo: 'red',
          mensaje: 'Sin conexión'
        });
      };
      xhr.ontimeout = function () {
        return reject({
          tipo: 'red',
          mensaje: 'La conexión tardó demasiado'
        });
      };
      xhr.send(JSON.stringify(params || {}));
    });
  }
  var K = {
    token: 'cc2.token',
    datos: 'cc2.datos',
    cola: 'cc2.cola',
    enviadas: 'cc2.enviadas',
    sesion: 'cc2.sesion',
    sede: 'cc2.sede'
  };
  var token = localStorage.getItem(K.token) || null;
  var datos = leerJSON(K.datos, null);
  var cola = leerJSON(K.cola, []);
  var enviadas = leerJSON(K.enviadas, []);
  var seqEnvio = enviadas.reduce(function (m, op) {
    return Math.max(m, op.seq || 0);
  }, 0);
  var db = null;
  var red = {
    estado: 'desconocido',
    mensaje: '',
    ultimaSync: datos ? datos.syncAt : null
  };
  var configBase = function configBase() {
    return {
      sede: '',
      mostrarSalida: true,
      horasAlerta: 24,
      minObs: 10,
      minutosInactividad: 5
    };
  };
  function reconstruir() {
    var b = datos || {};
    db = {
      config: Object.assign(configBase(), b.config || {}),
      sedes: b.sedes || [],
      inventario: b.inventario || [],
      usuarios: b.usuarios || [],
      rutas: b.rutas || [],
      tipos: b.tipos || [],
      motivos: b.motivos || [],
      viajes: (b.viajes || []).map(function (v) {
        return Object.assign({}, v);
      }),
      dispositivo: b.dispositivo || '',
      dispositivoSede: b.dispositivoSede || null
    };
    enviadas.concat(cola).forEach(function (op) {
      if (op.error) return;
      var d = op.datos;
      if (op.tipo === 'salida') {
        if (!db.viajes.some(function (v) {
          return v.id === d.id;
        })) {
          db.viajes.push({
            id: d.id,
            sedeId: d.sedeId,
            rutaId: d.rutaId,
            rutaNombre: d.rutaNombre,
            estado: 'en_ruta',
            fechaSalida: d.fechaSalida,
            salidaPor: d.salidaPor,
            salida: d.salida,
            fechaLlegada: null,
            llegadaPor: null,
            llegada: null,
            novedad: null,
            anulado: false,
            pendiente: true
          });
        }
      } else if (op.tipo === 'llegada') {
        var v = db.viajes.find(function (x) {
          return x.id === d.id;
        });
        if (v && v.estado === 'en_ruta' && !v.anulado) {
          v.estado = 'cerrado';
          v.fechaLlegada = d.fechaLlegada;
          v.llegadaPor = d.llegadaPor;
          v.llegada = d.llegada;
          v.novedad = d.motivoId ? {
            estado: 'pendiente',
            motivoId: d.motivoId,
            motivo: d.motivo,
            observacion: d.observacion
          } : null;
          v.pendiente = true;
        }
      }
    });
  }
  var guardarCola = function guardarCola() {
    return escribirJSON(K.cola, cola);
  };
  var pendientesCola = function pendientesCola() {
    return cola.filter(function (op) {
      return !op.error && op.tipo !== 'log';
    });
  };
  var erroresCola = function erroresCola() {
    return cola.filter(function (op) {
      return op.error;
    });
  };
  function agregarOp(tipo, d) {
    cola.push({
      id: uuid(),
      tipo: tipo,
      cedula: sesion ? sesion.cedula : '',
      datos: d,
      creado: nowISO()
    });
    guardarCola();
    if (tipo !== 'log') reconstruir();
    setTimeout(function () {
      _sincronizar();
    }, 30);
  }
  var registrarEvento = function registrarEvento(accion, detalle) {
    return agregarOp('log', {
      accion: accion,
      detalle: detalle || '',
      fecha: nowISO()
    });
  };
  var tiposOrden = function tiposOrden(lista) {
    return lista.slice().sort(function (a, b) {
      return (Number(a.orden) || 0) - (Number(b.orden) || 0) || porNombre(a, b);
    });
  };
  var tiposActivos = function tiposActivos() {
    return tiposOrden(db.tipos.filter(function (t) {
      return t.activo;
    }));
  };
  var rutaPorId = function rutaPorId(id) {
    return db.rutas.find(function (r) {
      return r.id === id;
    });
  };
  var sedesActivas = function sedesActivas() {
    return db.sedes.filter(function (s) {
      return s.activo;
    }).sort(porNombre);
  };
  function sedesPermitidas() {
    var l = sedesActivas();
    if (db.dispositivoSede) l = l.filter(function (s) {
      return s.id === db.dispositivoSede;
    });
    if (sesion && sesion.sedeId) l = l.filter(function (s) {
      return s.id === sesion.sedeId;
    });
    return l;
  }
  var multiSede = function multiSede() {
    return sedesPermitidas().length > 1;
  };
  var esGeneral = function esGeneral() {
    return esAdmin() && !sesion.sedeId;
  };
  var nombreSede = function nombreSede(id) {
    return (db.sedes.find(function (s) {
      return s.id === id;
    }) || {}).nombre || '';
  };
  var enSede = function enSede(o) {
    return !S.sede || o.sedeId === S.sede;
  };
  var MODULOS = [['registrar', 'Registrar'], ['resumen', 'Resumen del día'], ['movimientos', 'Movimientos'], ['novedades', 'Novedades'], ['inventario', 'Inventario'], ['configuracion', 'Configuración'], ['bitacora', 'Bitácora']];
  function tieneModulo(m) {
    if (!sesion) return false;
    if (sesion.rol !== 'admin') return m === 'registrar';
    return !sesion.modulos || sesion.modulos.indexOf(m) >= 0;
  }
  var viajesValidos = function viajesValidos() {
    return db.viajes.filter(function (v) {
      return !v.anulado && enSede(v);
    });
  };
  var abiertos = function abiertos() {
    return viajesValidos().filter(function (v) {
      return v.estado === 'en_ruta';
    });
  };
  var abiertoDeRuta = function abiertoDeRuta(rutaId) {
    return db.viajes.find(function (v) {
      return !v.anulado && v.estado === 'en_ruta' && v.rutaId === rutaId;
    });
  };
  var quien = function quien() {
    return {
      id: sesion.id,
      cedula: sesion.cedula,
      nombre: sesion.nombre
    };
  };
  var motivosActivos = function motivosActivos() {
    return db.motivos.filter(function (m) {
      return m.activo;
    }).sort(porNombre);
  };
  function tiposPara() {
    var ids = mapa(tiposActivos().map(function (t) {
      return t.id;
    }));
    Array.prototype.slice.call(arguments).forEach(function (o) {
      return Object.keys(o || {}).forEach(function (id) {
        ids[id] = true;
      });
    });
    return tiposOrden(db.tipos.filter(function (t) {
      return ids[t.id];
    }));
  }
  function diferencia(v) {
    var r = {};
    var ids = mapa(Object.keys(v.salida || {}).concat(Object.keys(v.llegada || {})));
    Object.keys(ids).forEach(function (id) {
      r[id] = (v.llegada && v.llegada[id] || 0) - (v.salida && v.salida[id] || 0);
    });
    return r;
  }
  var valores = function valores(o) {
    return Object.keys(o).map(function (k) {
      return o[k];
    });
  };
  var faltantesDe = function faltantesDe(v) {
    return valores(diferencia(v)).reduce(function (a, d) {
      return a + (d < 0 ? -d : 0);
    }, 0);
  };
  var sobrantesDe = function sobrantesDe(v) {
    return valores(diferencia(v)).reduce(function (a, d) {
      return a + (d > 0 ? d : 0);
    }, 0);
  };
  var tieneNovedad = function tieneNovedad(v) {
    return v.estado === 'cerrado' && !!v.novedad;
  };
  var novedadesPendientes = function novedadesPendientes() {
    return viajesValidos().filter(function (v) {
      return tieneNovedad(v) && v.novedad.estado === 'pendiente';
    });
  };
  function sumaPorTipo(viajes, campo) {
    var r = {};
    viajes.forEach(function (v) {
      var o = v[campo] || {};
      Object.keys(o).forEach(function (id) {
        r[id] = (r[id] || 0) + o[id];
      });
    });
    return r;
  }
  function faltantesPorTipo(viajes) {
    var r = {};
    viajes.forEach(function (v) {
      var d = diferencia(v);
      Object.keys(d).forEach(function (id) {
        if (d[id] < 0) r[id] = (r[id] || 0) - d[id];
      });
    });
    return r;
  }
  function cantTexto(o) {
    var partes = tiposPara(o).filter(function (t) {
      return o && o[t.id];
    }).map(function (t) {
      return (t.abrev || t.nombre) + ' ' + o[t.id];
    });
    return partes.length ? partes.join(' · ') : '0';
  }
  function inventario(sedeId) {
    var filtro = sedeId === undefined ? enSede : function (o) {
      return o.sedeId === sedeId;
    };
    var enRuta = sumaPorTipo(db.viajes.filter(function (v) {
      return !v.anulado && v.estado === 'en_ruta' && filtro(v);
    }), 'salida');
    var filas = db.inventario.filter(filtro);
    return tiposPara(enRuta).map(function (t) {
      var ft = filas.filter(function (i) {
        return i.tipoId === t.id;
      });
      var tot = function tot(c) {
        return ft.reduce(function (a, i) {
          return a + (Number(i[c]) || 0);
        }, 0);
      };
      var base = tot('cantidad'),
        perdidas = tot('perdidas'),
        sobrantes = tot('sobrantes');
      var fechas = ft.map(function (i) {
        return i.fecha;
      }).filter(Boolean).sort();
      var total = base - perdidas + sobrantes,
        ruta = enRuta[t.id] || 0;
      return {
        t: t,
        base: base,
        perdidas: perdidas,
        sobrantes: sobrantes,
        total: total,
        enRuta: ruta,
        enSede: total - ruta,
        fecha: ft.length === 1 ? ft[0].fecha : null,
        sinConteo: ft.length === 0 || fechas.length < ft.length
      };
    });
  }
  function ventanaDesde() {
    if (!datos || !datos.ahora) return null;
    return sumarDias(dayKey(datos.ahora), -((Number(CFG.diasHistorial) || 40) - 1));
  }
  function filtrarLocal(desde, hasta) {
    var enRango = function enRango(iso) {
      if (!iso) return false;
      var d = dayKey(iso);
      return d >= desde && d <= hasta;
    };
    return db.viajes.filter(function (v) {
      return enSede(v) && (enRango(v.fechaSalida) || enRango(v.fechaLlegada));
    });
  }
  var remoto = {};
  function rangoViajes(desde, hasta) {
    var vent = ventanaDesde();
    if (!esAdmin() || vent && desde >= vent) return {
      lista: filtrarLocal(desde, hasta)
    };
    var key = desde + '|' + hasta + '|' + S.sede;
    var r = remoto[key];
    if (r && r.estado === 'ok') return {
      lista: r.lista
    };
    if (r && r.estado === 'error') return {
      lista: filtrarLocal(desde, hasta),
      aviso: 'Sin conexión: se muestran solo los datos guardados en este equipo (desde ' + (vent || '—') + ').'
    };
    if (!r) {
      remoto[key] = {
        estado: 'cargando'
      };
      admin('viajes', {
        sedeId: S.sede || null,
        desde: parseDia(desde).toISOString(),
        hasta: new Date(parseDia(sumarDias(hasta, 1)).getTime() - 1).toISOString()
      }).then(function (lista) {
        remoto[key] = {
          estado: 'ok',
          lista: lista || []
        };
        render();
      }, function () {
        remoto[key] = {
          estado: 'error'
        };
        render();
      });
    }
    return {
      lista: [],
      cargando: true
    };
  }
  var sincronizando = null,
    otraVez = false;
  function _sincronizar() {
    if (!token || !configurado()) return Promise.resolve();
    if (sincronizando) {
      otraVez = true;
      return sincronizando.then(function () {
        if (otraVez) {
          otraVez = false;
          return _sincronizar();
        }
      });
    }
    red.estado = 'sincronizando';
    pintarEstado();
    var hasta = 0;
    sincronizando = enviarCola().then(function () {
      hasta = seqEnvio;
      return rpc('cc_sync', {
        p_disp: token,
        p_dias: Number(CFG.diasHistorial) || 40
      }, 30000);
    }).then(function (res) {
      datos = res;
      datos.syncAt = nowISO();
      escribirJSON(K.datos, datos);
      enviadas = enviadas.filter(function (op) {
        return op.seq > hasta;
      });
      escribirJSON(K.enviadas, enviadas);
      red.estado = 'ok';
      red.mensaje = '';
      red.ultimaSync = datos.syncAt;
      reconstruir();
      if (sesion && !db.usuarios.some(function (u) {
        return u.id === sesion.id && u.activo;
      })) {
        cerrarSesion('Usuario desactivado');
        return;
      }
      if (sesion) {
        var u = db.usuarios.find(function (x) {
          return x.id === sesion.id;
        });
        sesion.nombre = u.nombre;
        sesion.rol = u.rol;
        sesion.sedeId = u.sedeId || null;
        sesion.modulos = u.modulos || null;
        validarSede();
      }
      refrescarSiSePuede();
    }).catch(function (e) {
      red.estado = e.tipo === 'red' ? 'offline' : 'error';
      red.mensaje = e.mensaje;
      if (e.codigo === 'DISPOSITIVO') desautorizar(e.mensaje);
    }).then(function () {
      sincronizando = null;
      pintarEstado();
    });
    return sincronizando;
  }
  function enviarCola() {
    return cola.filter(function (op) {
      return !op.error;
    }).reduce(function (p, op) {
      return p.then(function () {
        return enviarOp(op);
      });
    }, Promise.resolve());
  }
  function enviarOp(op) {
    var fn, params;
    if (op.tipo === 'salida') {
      fn = 'cc_salida';
      params = {
        p_disp: token,
        p_cedula: op.cedula,
        p_viaje: op.datos
      };
    } else if (op.tipo === 'llegada') {
      fn = 'cc_llegada';
      params = {
        p_disp: token,
        p_cedula: op.cedula,
        p_viaje: op.datos
      };
    } else {
      fn = 'cc_log';
      params = {
        p_disp: token,
        p_cedula: op.cedula,
        p_accion: op.datos.accion,
        p_detalle: op.datos.detalle,
        p_fecha: op.datos.fecha
      };
    }
    return rpc(fn, params).then(function () {
      cola = cola.filter(function (x) {
        return x.id !== op.id;
      });
      guardarCola();
      if (op.tipo !== 'log') {
        op.seq = ++seqEnvio;
        enviadas.push(op);
        escribirJSON(K.enviadas, enviadas);
      }
    }, function (e) {
      if (e.tipo === 'red' || e.codigo === 'DISPOSITIVO') throw e;
      if (op.tipo === 'log') {
        cola = cola.filter(function (x) {
          return x.id !== op.id;
        });
        guardarCola();
        return;
      }
      op.error = e.mensaje;
      guardarCola();
      reconstruir();
      toast('Un registro fue rechazado por el servidor: ' + e.mensaje, 'error');
    });
  }
  function desautorizar(msg) {
    token = null;
    localStorage.removeItem(K.token);
    sesion = null;
    sessionStorage.removeItem(K.sesion);
    S.act = null;
    cerrarModal();
    render();
    toast(msg || 'Este equipo ya no está autorizado', 'error');
  }
  function refrescarSiSePuede() {
    var activo = document.activeElement;
    var escribiendo = activo && /^(INPUT|TEXTAREA|SELECT)$/.test(activo.tagName);
    if (escribiendo || !$('#modal').hidden) return;
    if (S.view === 'registrar' && S.reg.rutaId && !S.reg.resultado) return;
    render();
  }
  function pintarEstado() {
    var el = $('#estadoRed');
    if (!el) return;
    var pend = pendientesCola().length,
      errs = erroresCola().length;
    var cls = 'ok',
      txt = 'Conectado';
    if (red.estado === 'sincronizando') {
      cls = 'info';
      txt = 'Sincronizando…';
    } else if (red.estado === 'offline') {
      cls = 'warn';
      txt = 'Sin conexión';
    } else if (red.estado === 'error') {
      cls = 'err';
      txt = 'Error del servidor';
    } else if (red.estado === 'desconocido') {
      cls = 'gris';
      txt = 'Conectando…';
    }
    if (pend) txt += ' · ' + pend + ' por enviar';
    if (errs) {
      cls = 'err';
      txt += ' · ' + errs + ' con error';
    }
    el.className = 'estado-red ' + cls;
    el.textContent = '● ' + txt;
    el.title = (red.mensaje ? red.mensaje + ' — ' : '') + 'Última sincronización: ' + (red.ultimaSync ? fmtFecha(red.ultimaSync) : 'nunca') + '. Toque para sincronizar.';
  }
  var sesion = null;
  function cargarSesion() {
    var s = function () {
      try {
        return JSON.parse(sessionStorage.getItem(K.sesion));
      } catch (e) {
        return null;
      }
    }();
    var u = s && db.usuarios.find(function (x) {
      return x.id === s.id && x.activo;
    });
    if (u) {
      sesion = datosSesion(u, s.claveHash);
      S.sede = s.sede != null ? s.sede : sedeInicial();
      validarSede();
    }
  }
  var datosSesion = function datosSesion(u, claveHash) {
    return {
      id: u.id,
      cedula: u.cedula,
      nombre: u.nombre,
      rol: u.rol,
      sedeId: u.sedeId || null,
      modulos: u.modulos || null,
      claveHash: claveHash || null
    };
  };
  function guardarSesion() {
    sessionStorage.setItem(K.sesion, JSON.stringify({
      id: sesion.id,
      claveHash: sesion.claveHash,
      sede: S.sede
    }));
  }
  function sedeInicial() {
    var l = sedesPermitidas();
    if (l.length === 1) return l[0].id;
    var ult = localStorage.getItem(K.sede);
    if (ult && l.some(function (s) {
      return s.id === ult;
    })) return ult;
    return '';
  }
  function validarSede() {
    var l = sedesPermitidas();
    if (S.sede && !l.some(function (s) {
      return s.id === S.sede;
    })) S.sede = l.length === 1 ? l[0].id : '';
    if (!S.sede && l.length === 1) S.sede = l[0].id;
  }
  function primeraVista() {
    var m = MODULOS.find(function (x) {
      return tieneModulo(x[0]);
    });
    return m ? m[0] : 'registrar';
  }
  function iniciarSesion(u, claveHash) {
    sesion = datosSesion(u, claveHash);
    S.sede = sedeInicial();
    guardarSesion();
    registrarEvento('Inicio de sesión', db.dispositivo);
    S.view = tieneModulo('resumen') ? 'resumen' : primeraVista();
    resetReg();
    reiniciarInactividad();
    render();
  }
  function cerrarSesion(motivo) {
    if (sesion) registrarEvento('Cierre de sesión', motivo || '');
    sesion = null;
    sessionStorage.removeItem(K.sesion);
    cerrarModal();
    render();
  }
  var tInactividad = null;
  function reiniciarInactividad() {
    clearTimeout(tInactividad);
    var min = db ? Number(db.config.minutosInactividad) || 0 : 0;
    if (sesion && min > 0) tInactividad = setTimeout(function () {
      cerrarSesion('Por inactividad');
      toast('Sesión cerrada por inactividad', 'info');
    }, min * 60000);
  }
  ['click', 'keydown', 'touchstart'].forEach(function (ev) {
    return document.addEventListener(ev, reiniciarInactividad, false);
  });
  function admin(accion, d) {
    return rpc('cc_admin', {
      p_disp: token,
      p_cedula: sesion.cedula,
      p_clave_hash: sesion.claveHash,
      p_accion: accion,
      p_datos: d || {}
    }).catch(function (e) {
      if (e.codigo === 'DISPOSITIVO') desautorizar(e.mensaje);
      throw {
        tipo: e.tipo,
        codigo: e.codigo,
        mensaje: e.tipo === 'red' ? 'Esta acción necesita internet. Verifique la conexión e intente de nuevo.' : e.mensaje
      };
    });
  }
  function accionAdmin(accion, d, msgOk) {
    return admin(accion, d).then(function (r) {
      remoto = {};
      return _sincronizar().then(function () {
        render();
        if (msgOk) toast(msgOk);
        return r;
      });
    }, function (e) {
      toast(e.mensaje, 'error');
      throw e;
    });
  }
  var S = {
    view: 'registrar',
    reg: null,
    fecha: hoy(),
    sede: '',
    filtro: {
      desde: sumarDias(hoy(), -6),
      hasta: hoy(),
      ruta: '',
      estado: '',
      usuario: ''
    },
    novFiltro: 'pendiente',
    cfg: 'rutas',
    bitFiltro: '',
    bitacora: null,
    equipos: null,
    act: null
  };
  function resetReg() {
    S.reg = {
      rutaId: null,
      busca: '',
      mov: null,
      cant: {},
      avisoDif: false,
      motivoId: '',
      obs: '',
      resultado: null
    };
  }
  resetReg();
  var botonesModal = [];
  function abrirModal(titulo, cuerpo, botones) {
    botones = botones || [{
      txt: 'Cerrar'
    }];
    var m = $('#modal');
    botonesModal = botones;
    m.innerHTML = '<form class="modal-card" data-modal-form novalidate><h3>' + esc(titulo) + '</h3><div class="modal-body">' + cuerpo + '</div>' + '<div class="modal-actions">' + botones.map(function (b, i) {
      return '<button type="button" class="btn ' + (b.cls || '') + '" data-modal-btn="' + i + '">' + esc(b.txt) + '</button>';
    }).join('') + '</div></form>';
    m.hidden = false;
    var primero = $('.modal-body input, .modal-body select, .modal-body textarea', m) || $('.modal-actions .btn:last-child', m);
    if (primero) primero.focus();
  }
  function cerrarModal() {
    var m = $('#modal');
    m.hidden = true;
    m.innerHTML = '';
    botonesModal = [];
  }
  function ejecutarBotonModal(i) {
    var b = botonesModal[i];
    if (!b) return;
    if (!b.fn) {
      cerrarModal();
      return;
    }
    var r = b.fn($('#modal'));
    if (r && typeof r.then === 'function') {
      var btns = $$('#modal .btn');
      btns.forEach(function (x) {
        x.disabled = true;
      });
      var btn = $('#modal [data-modal-btn="' + i + '"]');
      var txt = btn ? btn.textContent : '';
      if (btn) btn.textContent = 'Guardando…';
      r.then(function (v) {
        if (v !== false) cerrarModal();
      }, function () {
        btns.forEach(function (x) {
          x.disabled = false;
        });
        if (btn) btn.textContent = txt;
      });
      return;
    }
    if (r !== false) cerrarModal();
  }
  function confirmar(titulo, html, txtOk, fn, cls) {
    abrirModal(titulo, html, [{
      txt: 'Cancelar',
      cls: 'ghost'
    }, {
      txt: txtOk,
      cls: cls || 'primary',
      fn: fn
    }]);
  }
  function toast(msg, tipo) {
    tipo = tipo || 'ok';
    var t = document.createElement('div');
    t.className = 'toast ' + tipo;
    t.textContent = msg;
    var c = $('#toasts');
    c.appendChild(t);
    while (c.children.length > 3) c.removeChild(c.firstElementChild);
    setTimeout(function () {
      if (t.parentNode) t.parentNode.removeChild(t);
    }, tipo === 'error' ? 5000 : 3500);
  }
  var vacio = function vacio(ico, titulo, texto) {
    return '<div class="vacio"><div class="ico">' + ico + '</div><h3>' + esc(titulo) + '</h3><p>' + esc(texto || '') + '</p></div>';
  };
  var cargando = function cargando(txt) {
    return '<div class="vacio"><div class="girando"></div><p>' + esc(txt || 'Cargando…') + '</p></div>';
  };
  var esAdmin = function esAdmin() {
    return !!sesion && sesion.rol === 'admin';
  };
  var enLinea = function enLinea() {
    return red.estado === 'ok' || red.estado === 'sincronizando';
  };
  function render() {
    var app = $('#app');
    if (!configurado()) {
      app.innerHTML = vSinConfig();
      return;
    }
    if (!token) {
      app.innerHTML = vActivacion();
      return;
    }
    if (!datos) {
      app.innerHTML = pantallaCentro('<h1>Descargando datos…</h1>' + (red.estado === 'offline' || red.estado === 'error' ? '<div class="aviso err">' + esc(red.mensaje || 'Sin conexión') + '</div><p>La primera vez el equipo necesita internet para descargar rutas y usuarios.</p><button class="btn primary big block" data-act="sincronizar">Reintentar</button>' : cargando('Conectando con el servidor…')));
      return;
    }
    if (!sesion) {
      app.innerHTML = vLogin();
      pintarEstado();
      setTimeout(function () {
        var i = $('#app input[name=cedula]');
        if (i) i.focus();
      }, 30);
      return;
    }
    var tabs = MODULOS.filter(function (m) {
      return tieneModulo(m[0]);
    });
    if (!tabs.some(function (t) {
      return t[0] === S.view;
    })) S.view = tabs.length ? tabs[0][0] : 'registrar';
    var pend = novedadesPendientes().length;
    var permitidas = sedesPermitidas();
    var selSede = permitidas.length > 1 ? '<select class="sel-sede" data-chg="sede" aria-label="Sede">' + (esAdmin() ? '<option value="">Todas las sedes</option>' : '<option value="">— Elija sede —</option>') + permitidas.map(function (s) {
      return '<option value="' + s.id + '"' + (S.sede === s.id ? ' selected' : '') + '>' + esc(s.nombre) + '</option>';
    }).join('') + '</select>' : esc(permitidas.length ? permitidas[0].nombre : 'Sin sede asignada');
    app.innerHTML = '<header class="top">' + '<div class="marca"><img src="icons/icon.svg" alt=""><div>Control de Canastas<small>' + selSede + '</small></div></div>' + '<button type="button" id="estadoRed" class="estado-red" data-act="sincronizar"></button>' + '<div class="usuario">' + esc(sesion.nombre) + '<small>CC ' + esc(sesion.cedula) + ' · ' + (esAdmin() ? 'Administrador' : 'Operador') + '</small></div>' + '<div class="top-btns"><button class="btn small" data-act="instalar" id="btnInstalar"' + (eventoInstalar ? '' : ' hidden') + '>Instalar</button>' + '<button class="btn small" data-act="salir">Salir</button></div>' + '</header>' + (tabs.length > 1 ? '<nav class="tabs">' + tabs.map(function (t) {
      return '<button class="' + (S.view === t[0] ? 'activo' : '') + '" data-act="vista" data-v="' + t[0] + '">' + t[1] + (t[0] === 'novedades' && pend ? '<span class="badge">' + pend + '</span>' : '') + '</button>';
    }).join('') + '</nav>' : '') + '<main class="main">' + avisoCola() + VISTAS[S.view]() + '</main>';
    pintarEstado();
    if (S.view === 'registrar' && S.reg.mov && !S.reg.resultado) actualizarConteo();
  }
  var pantallaCentro = function pantallaCentro(html) {
    return '<div class="login-wrap"><div class="card login-card"><img class="logo" src="icons/icon.svg" alt="">' + html + '</div></div>';
  };
  function avisoCola() {
    var errs = erroresCola();
    if (!errs.length) return '';
    return '<div class="aviso err"><b>⚠ ' + errs.length + ' registro(s) de este equipo fueron rechazados por el servidor</b>' + errs.map(function (op) {
      var ruta = op.datos.rutaNombre || (db.viajes.find(function (v) {
        return v.id === op.datos.id;
      }) || {}).rutaNombre || '';
      return '<div class="op-error"><span>' + (op.tipo === 'salida' ? 'Salida' : 'Llegada') + ' ' + esc(ruta) + ' · ' + fmtFecha(op.creado) + ' · ' + cantTexto(op.datos.salida || op.datos.llegada) + '<br><small>' + esc(op.error) + '</small></span>' + '<button class="btn small" data-act="descartarOp" data-id="' + op.id + '">Descartar</button></div>';
    }).join('') + '<small>Revise con el administrador y vuelva a registrar si es necesario.</small></div>';
  }
  function vSinConfig() {
    return pantallaCentro('<h1>Falta configurar</h1><p>Edite el archivo <b>js/config.js</b> y escriba la URL y la clave pública (anon) de su proyecto de Supabase.</p>');
  }
  function vActivacion() {
    if (!S.act) {
      S.act = {
        estado: 'cargando'
      };
      rpc('cc_estado', {}).then(function (r) {
        S.act = {
          estado: 'listo',
          configurado: r.configurado,
          sede: r.sede
        };
        render();
      }, function (e) {
        S.act = {
          estado: 'error',
          mensaje: e.mensaje
        };
        render();
      });
    }
    var a = S.act;
    if (a.estado === 'cargando') return pantallaCentro('<h1>Control de Canastas</h1>' + cargando('Conectando con el servidor…'));
    if (a.estado === 'error') {
      return pantallaCentro('<h1>Sin conexión</h1><div class="aviso err">' + esc(a.mensaje) + '</div>' + '<p>Para activar este equipo por primera vez se necesita internet.</p><button class="btn primary big block" data-act="reintentarActivacion">Reintentar</button>');
    }
    if (!a.configurado) {
      return '<div class="login-wrap"><div class="card login-card setup-card"><img class="logo" src="icons/icon.svg" alt="">' + '<h1>Bienvenido</h1><p class="muted">Configuración inicial: cree la sede y el usuario administrador.</p>' + '<form data-form="setup" autocomplete="off">' + '<label>Nombre de la primera sede<input name="sede" placeholder="Ej: Sede Principal"><span class="help">Luego podrá crear más sedes en Configuración.</span></label>' + '<label>Cédula del administrador<input name="cedula" type="tel"></label>' + '<label>Nombre completo<input name="nombre"></label>' + '<label>Clave (mínimo 4)<input name="clave" type="password"></label>' + '<label>Repita la clave<input name="clave2" type="password"></label>' + '<label>Nombre de este equipo<input name="equipo" placeholder="Ej: PC oficina"></label>' + '<button class="btn primary big block">Crear y empezar</button></form></div></div>';
    }
    return pantallaCentro('<h1>Activar este equipo</h1>' + '<p>Un <b>administrador</b> debe autorizar este celular o terminal una sola vez.</p>' + '<form data-form="activar" autocomplete="off">' + '<label>Nombre de este equipo<input name="equipo" placeholder="Ej: Terminal RF portería"></label>' + '<label>Cédula del administrador<input name="cedula" type="tel"></label>' + '<label>Clave del administrador<input name="clave" type="password"></label>' + '<div id="sedeEquipoBox" hidden></div>' + '<button class="btn primary big block">Activar equipo</button></form>');
  }
  function vLogin() {
    return pantallaCentro('<h1>Control de Canastas</h1><p class="muted">' + esc(db.dispositivoSede ? nombreSede(db.dispositivoSede) : 'Todas las sedes') + '</p>' + '<form data-form="login" autocomplete="off">' + '<label>Número de cédula<input name="cedula" type="tel" placeholder="Digite su cédula"></label>' + '<div id="claveBox" hidden><label>Clave<input name="clave" type="password"></label></div>' + '<button class="btn primary big block">Ingresar</button></form>' + '<p class="estado-login"><button type="button" id="estadoRed" class="estado-red" data-act="sincronizar"></button></p>' + '<p class="muted pie">Equipo: ' + esc(db.dispositivo) + '</p>');
  }
  function vRegistrar() {
    var r = S.reg;
    if (r.resultado) return vComprobante();
    var permitidas = sedesPermitidas();
    if (!permitidas.length) return '<section class="card">' + vacio('🏢', 'Sin sede disponible', 'Su usuario o este equipo no tienen una sede activa asignada. Consulte al administrador.') + '</section>';
    if (!tiposActivos().length) return '<section class="card">' + vacio('🧺', 'No hay tipos de canasta activos', 'El administrador debe activar al menos uno.') + '</section>';
    var n = 0;
    var lbl = function lbl(txt) {
      return '<span class="lbl"><span class="n">' + ++n + '</span>' + txt + '</span>';
    };
    var fin = '</div></section>';
    var h = '<section class="card form-reg"><h2>Registro de canastas</h2>' + '<p class="quien">Registra: <b>' + esc(sesion.nombre) + '</b> · CC ' + esc(sesion.cedula) + '</p><div class="campos">';
    if (!S.sede) {
      return h + '<label class="campo">' + lbl('Sede *') + '<select data-chg="sede"><option value="">— Seleccione la sede —</option>' + permitidas.map(function (s) {
        return '<option value="' + s.id + '">' + esc(s.nombre) + '</option>';
      }).join('') + '</select></label>' + fin;
    }
    var rutas = db.rutas.filter(function (x) {
      return x.activo && x.sedeId === S.sede;
    }).sort(porNombre);
    if (!rutas.length) {
      return h + '</div>' + vacio('🛣', 'No hay rutas creadas', tieneModulo('configuracion') ? 'Cree las rutas de esta sede en Configuración → Rutas.' : 'Pida al administrador que cree las rutas de esta sede.') + (tieneModulo('configuracion') ? '<div class="acciones centro"><button class="btn primary" data-act="irConfig" data-c="rutas">Crear rutas</button></div>' : '') + '</section>';
    }
    var ruta = r.rutaId ? rutaPorId(r.rutaId) : null;
    if (!ruta) {
      return h + '<div class="campo">' + lbl('Ruta *') + '<div class="buscador"><input type="text" id="buscaRuta" data-in="buscaRuta" value="' + esc(r.busca) + '" placeholder="🔍 Escriba para buscar la ruta…" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Buscar ruta">' + '<button type="button" class="bs-x" data-act="borrarBusca" aria-label="Borrar búsqueda"' + (r.busca ? '' : ' hidden') + '>×</button></div>' + '<div class="bs-lista" id="bsLista">' + listaRutas(rutas, r.busca) + '</div></div>' + fin;
    }
    var ab = abiertoDeRuta(ruta.id);
    h += '<div class="campo">' + lbl('Ruta *') + '<div class="ruta-elegida"><div class="re-txt"><strong>' + esc(ruta.nombre) + '</strong>' + (ruta.codigo || ruta.descripcion ? '<small>' + esc([ruta.codigo, ruta.descripcion].filter(Boolean).join(' · ')) + '</small>' : '') + '<span class="chip ' + (ab ? 'warn' : 'ok') + '">' + (ab ? 'En ruta' : 'En sede') + '</span></div>' + '<button type="button" class="btn small" data-act="cambiarRutaB">Cambiar</button></div></div>';
    if (r.mov === 'salida' && ab || r.mov === 'llegada' && !ab) r.mov = null;
    var botonMov = function botonMov(m, ico, tit, sub, subNo, habil) {
      return '<button type="button" class="mov-opc ' + m + (r.mov === m ? ' sel' : '') + '" data-act="elegirMovB" data-mov="' + m + '"' + (habil ? '' : ' disabled') + ' aria-pressed="' + (r.mov === m) + '">' + '<span class="mo-ico">' + (r.mov === m ? '✓' : ico) + '</span><span class="mo-tit">' + tit + '</span><span class="mo-sub">' + (habil ? sub : subNo) + '</span></button>';
    };
    h += '<div class="campo">' + lbl('Movimiento *') + '<div class="mov-opciones">' + botonMov('salida', '↑', 'SALIDA', 'Sale a la ruta', 'Ya está en ruta', !ab) + botonMov('llegada', '↓', 'LLEGADA', 'Entra a la sede', 'Primero la salida', !!ab) + '</div>' + '<span class="help">' + (ab ? 'Esta ruta salió ' + fmtFecha(ab.fechaSalida) + ' (registró ' + esc(ab.salidaPor.nombre) + '). Registre su llegada.' : 'Esta ruta está en la sede. Registre su salida.') + '</span></div>';
    if (!r.mov) return h + fin;
    var mostrar = !!db.config.mostrarSalida;
    if (r.mov === 'salida') {
      h += '<div class="campo">' + lbl('Cantidad EXACTA de canastas que salen *') + '<table class="cant-tabla"><tbody>' + tiposActivos().map(function (t) {
        return '<tr><td class="tipo">' + esc(t.nombre) + '</td><td class="num">' + stepper(t.id, r.cant[t.id]) + '</td></tr>';
      }).join('') + '</tbody></table>' + '<div class="total-bar"><span>Total que sale</span><span><strong id="totalCant">' + sum(limpiarCant(r.cant)) + '</strong> canastas</span></div></div>';
    } else {
      var tipos = tiposPara(ab.salida);
      var verNov = r.avisoDif || mostrar && hayDiferenciaActual(ab) && sum(limpiarCant(r.cant)) > 0;
      h += '<div class="campo">' + lbl('Canastas que LLEGARON *') + (mostrar ? '<span class="help">Salieron ' + sum(ab.salida) + ' canastas.</span>' : '<span class="help">Cuéntelas y digite lo que llegó.</span>') + '<table class="cant-tabla"><thead><tr><th>Tipo</th>' + (mostrar ? '<th class="num">Salieron</th>' : '') + '<th class="num">Llegaron</th>' + (mostrar ? '<th class="num">Dif.</th>' : '') + '</tr></thead><tbody>' + tipos.map(function (t) {
        return '<tr><td class="tipo">' + esc(t.nombre) + '</td>' + (mostrar ? '<td class="num salieron">' + (ab.salida[t.id] || 0) + '</td>' : '') + '<td class="num">' + stepper(t.id, r.cant[t.id]) + '</td>' + (mostrar ? '<td class="num"><span class="dif" id="dif-' + t.id + '"></span></td>' : '') + '</tr>';
      }).join('') + '</tbody></table>' + '<div class="total-bar"><span>Total que llegó: <strong id="totalCant">' + sum(limpiarCant(r.cant)) + '</strong></span><span id="difResumen"></span></div></div>' + '<div class="nov-box" id="novBox"' + (verNov ? '' : ' hidden') + '>' + '<p class="alerta">⚠ ' + (mostrar ? 'Hay diferencia entre lo que salió y lo que llegó. Explique por qué.' : 'El conteo NO coincide con lo que salió. Vuelva a contar. Si el conteo es correcto, explique la novedad.') + '</p>' + '<label class="campo">' + lbl('Motivo de la novedad *') + '<select data-in="motivo"><option value="">— Seleccione el motivo —</option>' + motivosActivos().map(function (m) {
        return '<option value="' + m.id + '"' + (r.motivoId === m.id ? ' selected' : '') + '>' + esc(m.nombre) + '</option>';
      }).join('') + '</select></label>' + '<label class="campo">' + lbl('Observación: ¿por qué no llegaron? *') + '<textarea data-in="obs" rows="3" placeholder="Ej: El cliente Tienda La 14 se quedó con 2 canastas grandes">' + esc(r.obs) + '</textarea>' + '<span class="help" id="obsCont"></span></label>' + '</div>';
    }
    return h + '</div><div class="acciones"><button class="btn ghost" data-act="nuevoRegistro">Limpiar</button>' + '<button class="btn primary big" data-act="' + (r.mov === 'salida' ? 'guardarSalida' : 'guardarLlegada') + '">' + (r.mov === 'salida' ? 'Registrar salida' : 'Registrar llegada') + '</button></div></section>';
  }
  function stepper(tid, val) {
    return '<div class="stepper"><button type="button" class="st-btn" data-act="step" data-t="' + tid + '" data-d="-1" aria-label="Restar uno">−</button>' + '<input type="number" min="0" max="99999" step="1" pattern="[0-9]*" data-in="cant" data-t="' + tid + '" value="' + (val || 0) + '" aria-label="Cantidad">' + '<button type="button" class="st-btn" data-act="step" data-t="' + tid + '" data-d="1" aria-label="Sumar uno">+</button></div>';
  }
  var TILDES = {
    'á': 'a',
    'é': 'e',
    'í': 'i',
    'ó': 'o',
    'ú': 'u',
    'ü': 'u',
    'ñ': 'n'
  };
  function normal(t) {
    return String(t || '').toLowerCase().replace(/[áéíóúüñ]/g, function (c) {
      return TILDES[c];
    }).replace(/\s+/g, ' ').trim();
  }
  function rutasFiltradas(rutas, q) {
    var pal = normal(q).split(' ').filter(Boolean);
    return rutas.filter(function (ru) {
      var t = normal([ru.nombre, ru.codigo, ru.descripcion].join(' '));
      return pal.every(function (p) {
        return t.indexOf(p) >= 0;
      });
    });
  }
  function listaRutas(rutas, q) {
    var l = rutasFiltradas(rutas, q);
    if (!l.length) return '<p class="bs-nada">No se encontró ninguna ruta con «' + esc(q) + '».</p>';
    return (q ? '<p class="bs-cuenta">' + l.length + ' de ' + rutas.length + ' rutas</p>' : '') + l.map(function (ru, i) {
      var ab = abiertoDeRuta(ru.id);
      return '<button type="button" class="bs-item' + (i === 0 && q ? ' primero' : '') + '" data-act="elegirRutaB" data-id="' + ru.id + '">' + '<span class="bs-nom">' + esc(ru.nombre) + (ru.codigo || ru.descripcion ? '<small>' + esc([ru.codigo, ru.descripcion].filter(Boolean).join(' · ')) + '</small>' : '') + '</span>' + '<span class="chip ' + (ab ? 'warn' : 'ok') + '">' + (ab ? 'En ruta' : 'En sede') + '</span></button>';
    }).join('');
  }
  function rutasDeSede() {
    return db.rutas.filter(function (x) {
      return x.activo && x.sedeId === S.sede;
    }).sort(porNombre);
  }
  function enfocarPaso() {
    var el = $('.stepper input');
    if (el) el.focus();
  }
  function limpiarCant(c) {
    var r = {};
    Object.keys(c || {}).forEach(function (id) {
      var x = num(c[id]);
      if (x > 0) r[id] = x;
    });
    return r;
  }
  function hayDiferenciaActual(v) {
    var d = diferencia({
      salida: v.salida,
      llegada: limpiarCant(S.reg.cant)
    });
    return Object.keys(d).some(function (k) {
      return d[k] !== 0;
    });
  }
  function actualizarConteo() {
    var tot = $('#totalCant');
    if (tot) tot.textContent = sum(limpiarCant(S.reg.cant));
    if (S.reg.mov !== 'llegada') return;
    var v = abiertoDeRuta(S.reg.rutaId);
    if (!v) return;
    var mostrar = !!db.config.mostrarSalida;
    var dif = diferencia({
      salida: v.salida,
      llegada: limpiarCant(S.reg.cant)
    });
    var falt = 0,
      sobr = 0;
    Object.keys(dif).forEach(function (id) {
      var d = dif[id];
      if (d < 0) falt -= d;else sobr += d;
      var el = $('#dif-' + id);
      if (el) {
        el.textContent = d === 0 ? '✓ 0' : d > 0 ? '+' + d : String(d);
        el.className = 'dif ' + (d < 0 ? 'neg' : d > 0 ? 'pos' : 'cero');
      }
    });
    var res = $('#difResumen');
    if (res) {
      res.innerHTML = !mostrar ? '' : falt || sobr ? '<span class="chip err">' + [falt ? 'Faltan ' + falt : '', sobr ? 'Sobran ' + sobr : ''].filter(Boolean).join(' · ') + '</span>' : '<span class="chip ok">✓ Completo</span>';
    }
    var box = $('#novBox');
    if (mostrar && box) box.hidden = !((falt || sobr) && (S.reg.avisoDif || sum(limpiarCant(S.reg.cant)) > 0));
    var cont = $('#obsCont');
    if (cont) {
      var min = Number(db.config.minObs) || 0,
        n = S.reg.obs.trim().length;
      cont.textContent = n < min ? 'Faltan ' + (min - n) + ' caracteres (mínimo ' + min + ')' : '✓';
    }
  }
  function tablaCant(salida, llegada, mostrarSalida) {
    if (mostrarSalida === undefined) mostrarSalida = true;
    var conLlegada = llegada !== undefined && llegada !== null;
    var tipos = tiposPara(salida, llegada);
    var cel = function cel(d) {
      return '<span class="dif ' + (d < 0 ? 'neg' : d > 0 ? 'pos' : 'cero') + '">' + (d > 0 ? '+' : '') + d + '</span>';
    };
    return '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Tipo</th>' + (mostrarSalida ? '<th class="n">Salieron</th>' : '') + (conLlegada ? '<th class="n">Llegaron</th>' : '') + (conLlegada && mostrarSalida ? '<th class="n">Dif.</th>' : '') + '</tr></thead><tbody>' + tipos.map(function (t) {
      var s = salida && salida[t.id] || 0,
        l = llegada && llegada[t.id] || 0;
      return '<tr><td>' + esc(t.nombre) + '</td>' + (mostrarSalida ? '<td class="n">' + s + '</td>' : '') + (conLlegada ? '<td class="n">' + l + '</td>' : '') + (conLlegada && mostrarSalida ? '<td class="n">' + cel(l - s) + '</td>' : '') + '</tr>';
    }).join('') + '</tbody><tfoot><tr><td>Total</td>' + (mostrarSalida ? '<td class="n">' + sum(salida) + '</td>' : '') + (conLlegada ? '<td class="n">' + sum(llegada) + '</td>' : '') + (conLlegada && mostrarSalida ? '<td class="n">' + (sum(llegada) - sum(salida)) + '</td>' : '') + '</tr></tfoot></table></div>';
  }
  function vComprobante() {
    var res = S.reg.resultado;
    var v = db.viajes.find(function (x) {
      return x.id === res.viajeId;
    });
    if (!v) {
      resetReg();
      return vRegistrar();
    }
    var esSalida = res.tipo === 'salida';
    var nov = !esSalida && v.novedad;
    var enviado = !cola.some(function (op) {
      return op.datos && op.datos.id === v.id && op.tipo === res.tipo;
    });
    return '<section class="card comprobante"><div class="check-ico' + (nov ? ' warn' : '') + '">' + (nov ? '!' : '✓') + '</div>' + '<h2>' + (esSalida ? 'Salida registrada' : nov ? 'Llegada registrada CON NOVEDAD' : 'Llegada registrada sin novedad') + '</h2>' + '<p>' + (enviado ? '<span class="chip ok">✓ Enviado al servidor</span>' : '<span class="chip warn">⏳ Guardado en el equipo. Se enviará cuando haya conexión.</span>') + '</p>' + '<dl><dt>Sede</dt><dd>' + esc(nombreSede(v.sedeId)) + '</dd><dt>Ruta</dt><dd>' + esc(v.rutaNombre) + '</dd><dt>Fecha</dt><dd>' + fmtFecha(esSalida ? v.fechaSalida : v.fechaLlegada) + '</dd>' + '<dt>Registró</dt><dd>' + esc(sesion.nombre) + ' · CC ' + esc(sesion.cedula) + '</dd>' + (nov ? '<dt>Motivo</dt><dd>' + esc(v.novedad.motivo) + '</dd><dt>Observación</dt><dd>' + esc(v.novedad.observacion) + '</dd>' : '') + '</dl>' + '<div class="espacio-v">' + (esSalida ? tablaCant(v.salida) : tablaCant(v.salida, v.llegada, !!db.config.mostrarSalida || esAdmin())) + '</div>' + '<div class="acciones centro"><button class="btn" data-act="salir">Cerrar sesión</button><button class="btn primary big" data-act="nuevoRegistro">Registrar otro movimiento</button></div></section>';
  }
  function eventosDe(viajes) {
    var ev = [];
    viajes.forEach(function (v) {
      ev.push({
        v: v,
        tipo: 'salida',
        fecha: v.fechaSalida,
        quien: v.salidaPor,
        cant: v.salida
      });
      if (v.estado === 'cerrado') ev.push({
        v: v,
        tipo: 'llegada',
        fecha: v.fechaLlegada,
        quien: v.llegadaPor,
        cant: v.llegada
      });
    });
    return ev.sort(function (a, b) {
      return a.fecha < b.fecha ? 1 : -1;
    });
  }
  function tablaEventos(eventos, conQuien) {
    return '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Fecha</th><th>Ruta</th><th>Movimiento</th>' + (conQuien ? '<th>Registró</th>' : '') + '<th>Canastas</th><th class="n">Total</th><th>Novedad</th></tr></thead><tbody>' + eventos.map(function (e) {
      return '<tr><td class="nowrap">' + fmtFecha(e.fecha) + (e.v.pendiente ? ' <span title="Pendiente por enviar">⏳</span>' : '') + '</td><td>' + esc(e.v.rutaNombre) + '</td>' + '<td>' + (e.tipo === 'salida' ? '<span class="chip info">⬆ Salida</span>' : '<span class="chip ok">⬇ Llegada</span>') + '</td>' + (conQuien ? '<td>' + esc(e.quien && e.quien.nombre) + '<br><small>CC ' + esc(e.quien && e.quien.cedula) + '</small></td>' : '') + '<td>' + cantTexto(e.cant) + '</td><td class="n"><b>' + sum(e.cant) + '</b></td>' + '<td>' + (e.tipo === 'llegada' && e.v.novedad ? '<span class="chip err">Faltan ' + faltantesDe(e.v) + (sobrantesDe(e.v) ? ' · sobran ' + sobrantesDe(e.v) : '') + '</span>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function vResumen() {
    var f = S.fecha;
    var rg = rangoViajes(f, f);
    var esHoy = f === hoy();
    var cab = '<div class="card no-print"><div class="card-head"><div><h2>' + esc(fmtDia(f)) + '</h2><span class="muted">' + (esHoy ? 'Hoy' : '') + '</span></div>' + '<div class="fecha-nav"><button class="btn small" data-act="dia" data-d="-1" aria-label="Día anterior">◀</button>' + '<input type="date" value="' + f + '" data-chg="fechaResumen" max="' + hoy() + '">' + '<button class="btn small" data-act="dia" data-d="1"' + (esHoy ? ' disabled' : '') + ' aria-label="Día siguiente">▶</button>' + '<button class="btn small" data-act="dia" data-d="0">Hoy</button><button class="btn small" data-act="imprimir">Imprimir</button></div></div></div>' + '<div class="solo-print"><h2>' + esc(S.sede ? nombreSede(S.sede) : 'Todas las sedes') + ' — Resumen de canastas del ' + esc(fmtDia(f)) + '</h2></div>';
    if (rg.cargando) return cab + '<section class="card">' + cargando('Consultando el servidor…') + '</section>';
    var validos = rg.lista.filter(function (v) {
      return !v.anulado;
    });
    var salieron = validos.filter(function (v) {
      return dayKey(v.fechaSalida) === f;
    });
    var llegaron = validos.filter(function (v) {
      return v.estado === 'cerrado' && dayKey(v.fechaLlegada) === f;
    });
    var ab = abiertos().sort(function (a, b) {
      return a.fechaSalida < b.fechaSalida ? -1 : 1;
    });
    var tSal = sumaPorTipo(salieron, 'salida'),
      tLle = sumaPorTipo(llegaron, 'llegada'),
      tFal = faltantesPorTipo(llegaron);
    var inv = inventario();
    var sumar = function sumar(campo) {
      return inv.reduce(function (a, x) {
        return a + x[campo];
      }, 0);
    };
    var pend = novedadesPendientes();
    var horasAlerta = Number(db.config.horasAlerta) || 0;
    var idsRuta = mapa(salieron.concat(llegaron).map(function (v) {
      return v.rutaId;
    }));
    var porRuta = Object.keys(idsRuta).map(function (id) {
      var s = salieron.filter(function (v) {
          return v.rutaId === id;
        }),
        l = llegaron.filter(function (v) {
          return v.rutaId === id;
        });
      return {
        nombre: (rutaPorId(id) || s.concat(l)[0]).nombre || s.concat(l)[0].rutaNombre,
        despachos: s.length,
        sal: sum(sumaPorTipo(s, 'salida')),
        lle: sum(sumaPorTipo(l, 'llegada')),
        falt: l.reduce(function (a, v) {
          return a + faltantesDe(v);
        }, 0),
        abierta: !!abiertoDeRuta(id)
      };
    }).sort(porNombre);
    var rojo = function rojo(n) {
      return n ? '<b class="rojo">' + n + '</b>' : '0';
    };
    var ev = eventosDe(validos).filter(function (e) {
      return dayKey(e.fecha) === f;
    });
    return cab + (rg.aviso ? '<div class="aviso warn">' + esc(rg.aviso) + '</div>' : '') + '<div class="kpis">' + '<div class="kpi azul"><div class="lbl">Salieron este día</div><div class="val">' + sum(tSal) + '</div><div class="det">' + salieron.length + ' despacho(s) · ' + cantTexto(tSal) + '</div></div>' + '<div class="kpi verde"><div class="lbl">Llegaron este día</div><div class="val">' + sum(tLle) + '</div><div class="det">' + llegaron.length + ' recepción(es) · ' + cantTexto(tLle) + '</div></div>' + '<div class="kpi rojo"><div class="lbl">No llegaron (faltantes)</div><div class="val">' + sum(tFal) + '</div><div class="det">' + (sum(tFal) ? cantTexto(tFal) : 'Sin faltantes') + '</div></div>' + '<div class="kpi ambar"><div class="lbl">En ruta ahora</div><div class="val">' + sumar('enRuta') + '</div><div class="det">' + ab.length + ' ruta(s) sin regresar</div></div>' + '<div class="kpi"><div class="lbl">En sede ahora</div><div class="val">' + sumar('enSede') + '</div><div class="det">de ' + sumar('total') + ' en inventario</div></div>' + '</div>' + (pend.length ? '<div class="aviso err fila"><span>⚠ Hay <b>' + pend.length + '</b> novedad(es) pendiente(s) por revisar.</span><span class="espacio"></span><button class="btn small no-print" data-act="vista" data-v="novedades">Ver novedades</button></div>' : '') + (!S.sede && multiSede() ? vPorSede(salieron, llegaron) : '') + '<section class="card"><div class="card-head"><h3>Canastas por tipo</h3></div><div class="tabla-wrap"><table class="tabla"><thead><tr><th>Tipo</th><th class="n">Inventario</th><th class="n">En sede</th><th class="n">En ruta</th><th class="n">Salieron</th><th class="n">Llegaron</th><th class="n">Faltantes</th></tr></thead><tbody>' + inv.map(function (x) {
      return '<tr><td><b>' + esc(x.t.nombre) + '</b></td><td class="n">' + x.total + '</td><td class="n">' + x.enSede + '</td><td class="n">' + x.enRuta + '</td><td class="n">' + (tSal[x.t.id] || 0) + '</td><td class="n">' + (tLle[x.t.id] || 0) + '</td><td class="n">' + rojo(tFal[x.t.id] || 0) + '</td></tr>';
    }).join('') + '</tbody><tfoot><tr><td>Total</td><td class="n">' + sumar('total') + '</td><td class="n">' + sumar('enSede') + '</td><td class="n">' + sumar('enRuta') + '</td><td class="n">' + sum(tSal) + '</td><td class="n">' + sum(tLle) + '</td><td class="n">' + sum(tFal) + '</td></tr></tfoot></table></div>' + (inv.every(function (x) {
      return !x.base;
    }) ? '<p class="muted espacio-v">Registre el conteo inicial en la pestaña <b>Inventario</b> para ver el total en sede.</p>' : '') + '</section>' + '<section class="card"><div class="card-head"><h3>Rutas que aún no regresan</h3><span class="chip ' + (ab.length ? 'warn' : 'ok') + '">' + ab.length + ' en ruta</span></div>' + (ab.length ? '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Ruta</th><th>Salió</th><th>Tiempo fuera</th><th>Registró la salida</th><th>Canastas</th><th class="n">Total</th></tr></thead><tbody>' + ab.map(function (v) {
      var h = horasDesde(v.fechaSalida),
        alerta = horasAlerta && h > horasAlerta;
      return '<tr class="' + (alerta ? 'alerta' : '') + '"><td><b>' + esc(v.rutaNombre) + '</b></td><td class="nowrap">' + fmtFecha(v.fechaSalida) + '</td><td>' + (alerta ? '<span class="chip err">' + duracion(h) + '</span>' : duracion(h)) + '</td>' + '<td>' + esc(v.salidaPor.nombre) + '<br><small>CC ' + esc(v.salidaPor.cedula) + '</small></td><td>' + cantTexto(v.salida) + '</td><td class="n"><b>' + sum(v.salida) + '</b></td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="muted">Todas las rutas están en la sede.</p>') + '</section>' + '<section class="card"><div class="card-head"><h3>Resumen por ruta</h3></div>' + (porRuta.length ? '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Ruta</th><th class="n">Despachos</th><th class="n">Salieron</th><th class="n">Llegaron</th><th class="n">Faltantes</th><th>Estado</th></tr></thead><tbody>' + porRuta.map(function (r) {
      return '<tr><td><b>' + esc(r.nombre) + '</b></td><td class="n">' + r.despachos + '</td><td class="n">' + r.sal + '</td><td class="n">' + r.lle + '</td><td class="n">' + rojo(r.falt) + '</td><td>' + (r.abierta ? '<span class="chip warn">En ruta</span>' : '<span class="chip ok">En sede</span>') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="muted">No hubo movimientos este día.</p>') + '</section>' + '<section class="card"><div class="card-head"><h3>Movimientos del día (quién registró cada uno)</h3></div>' + (ev.length ? tablaEventos(ev, true) : '<p class="muted">Sin movimientos.</p>') + '</section>';
  }
  function vPorSede(salieron, llegaron) {
    var filas = sedesPermitidas().map(function (s) {
      var de = function de(l) {
        return l.filter(function (v) {
          return v.sedeId === s.id;
        });
      };
      var inv = inventario(s.id);
      var t = function t(c) {
        return inv.reduce(function (a, x) {
          return a + x[c];
        }, 0);
      };
      return {
        s: s,
        sal: sum(sumaPorTipo(de(salieron), 'salida')),
        lle: sum(sumaPorTipo(de(llegaron), 'llegada')),
        falt: de(llegaron).reduce(function (a, v) {
          return a + faltantesDe(v);
        }, 0),
        enRuta: t('enRuta'),
        enSede: t('enSede'),
        total: t('total'),
        nov: db.viajes.filter(function (v) {
          return v.sedeId === s.id && !v.anulado && tieneNovedad(v) && v.novedad.estado === 'pendiente';
        }).length
      };
    });
    var tot = function tot(c) {
      return filas.reduce(function (a, f) {
        return a + f[c];
      }, 0);
    };
    return '<section class="card"><div class="card-head"><h3>Por sede</h3></div><div class="tabla-wrap"><table class="tabla"><thead><tr><th>Sede</th>' + '<th class="n">Salieron</th><th class="n">Llegaron</th><th class="n">Faltantes</th><th class="n">En ruta</th><th class="n">En sede</th><th class="n">Inventario</th><th class="n">Novedades</th><th></th></tr></thead><tbody>' + filas.map(function (f) {
      return '<tr><td><b>' + esc(f.s.nombre) + '</b></td><td class="n">' + f.sal + '</td><td class="n">' + f.lle + '</td><td class="n">' + (f.falt ? '<b class="rojo">' + f.falt + '</b>' : 0) + '</td>' + '<td class="n">' + f.enRuta + '</td><td class="n">' + f.enSede + '</td><td class="n">' + f.total + '</td><td class="n">' + (f.nov ? '<span class="chip err">' + f.nov + '</span>' : 0) + '</td>' + '<td class="acc no-print"><button class="btn small" data-act="elegirSede" data-id="' + f.s.id + '">Ver</button></td></tr>';
    }).join('') + '</tbody><tfoot><tr><td>Total</td><td class="n">' + tot('sal') + '</td><td class="n">' + tot('lle') + '</td><td class="n">' + tot('falt') + '</td><td class="n">' + tot('enRuta') + '</td><td class="n">' + tot('enSede') + '</td><td class="n">' + tot('total') + '</td><td class="n">' + tot('nov') + '</td><td></td></tr></tfoot></table></div></section>';
  }
  function viajesFiltrados(lista) {
    var f = S.filtro;
    return lista.filter(function (v) {
      if (f.ruta && v.rutaId !== f.ruta) return false;
      if (f.usuario && (v.salidaPor || {}).id !== f.usuario && (v.llegadaPor || {}).id !== f.usuario) return false;
      if (f.estado === 'en_ruta') return !v.anulado && v.estado === 'en_ruta';
      if (f.estado === 'cerrado') return !v.anulado && v.estado === 'cerrado' && !v.novedad;
      if (f.estado === 'novedad') return !v.anulado && !!v.novedad;
      if (f.estado === 'anulado') return !!v.anulado;
      return true;
    }).sort(function (a, b) {
      return a.fechaSalida < b.fechaSalida ? 1 : -1;
    });
  }
  function estadoChip(v) {
    if (v.anulado) return '<span class="chip gris">Anulado</span>';
    if (v.estado === 'en_ruta') return '<span class="chip warn">En ruta</span>';
    if (v.novedad) {
      var e = v.novedad.estado;
      return e === 'pendiente' ? '<span class="chip err">Con novedad</span>' : e === 'recuperada' ? '<span class="chip ok">Recuperadas</span>' : '<span class="chip gris">Pérdida</span>';
    }
    return '<span class="chip ok">Completo</span>';
  }
  function vMovimientos() {
    var f = S.filtro;
    var rg = rangoViajes(f.desde || hoy(), f.hasta || hoy());
    var lista = rg.cargando ? [] : viajesFiltrados(rg.lista);
    S.ultimaLista = lista;
    var opt = function opt(v, l, sel) {
      return '<option value="' + v + '"' + (sel ? ' selected' : '') + '>' + esc(l) + '</option>';
    };
    return '<section class="card no-print"><div class="card-head"><h2>Movimientos</h2><div class="fila">' + '<button class="btn small" data-act="exportarCSV"' + (rg.cargando ? ' disabled' : '') + '>Exportar a Excel</button><button class="btn small" data-act="imprimir">Imprimir</button></div></div>' + '<div class="filtros">' + '<label>Desde<input type="date" data-chg="filtro" data-k="desde" value="' + f.desde + '"></label>' + '<label>Hasta<input type="date" data-chg="filtro" data-k="hasta" value="' + f.hasta + '"></label>' + '<label>Ruta<select data-chg="filtro" data-k="ruta">' + opt('', 'Todas') + db.rutas.filter(enSede).sort(porNombre).map(function (r) {
      return opt(r.id, r.nombre + (S.sede ? '' : ' — ' + nombreSede(r.sedeId)), f.ruta === r.id);
    }).join('') + '</select></label>' + '<label>Estado<select data-chg="filtro" data-k="estado">' + [['', 'Todos'], ['en_ruta', 'En ruta (no han llegado)'], ['cerrado', 'Completos'], ['novedad', 'Con novedad'], ['anulado', 'Anulados']].map(function (o) {
      return opt(o[0], o[1], f.estado === o[0]);
    }).join('') + '</select></label>' + '<label>Usuario<select data-chg="filtro" data-k="usuario">' + opt('', 'Todos') + usuariosVisibles().map(function (u) {
      return opt(u.id, u.nombre + ' (' + u.cedula + ')', f.usuario === u.id);
    }).join('') + '</select></label>' + '</div></section>' + (rg.aviso ? '<div class="aviso warn">' + esc(rg.aviso) + '</div>' : '') + '<section class="card">' + (rg.cargando ? cargando('Consultando el servidor…') : '<p class="muted">' + lista.length + ' registro(s)</p>' + (lista.length ? '<div class="tabla-wrap"><table class="tabla"><thead><tr>' + (S.sede ? '' : '<th>Sede</th>') + '<th>Ruta</th><th>Salida</th><th>Salieron</th><th>Llegada</th><th>Llegaron</th><th class="n">Dif.</th><th>Estado</th><th></th></tr></thead><tbody>' + lista.map(function (v) {
      var d = v.estado === 'cerrado' ? sum(v.llegada) - sum(v.salida) : null;
      return '<tr class="' + (v.anulado ? 'anulado' : '') + '">' + (S.sede ? '' : '<td>' + esc(nombreSede(v.sedeId)) + '</td>') + '<td><b>' + esc(v.rutaNombre) + '</b>' + (v.pendiente ? ' ⏳' : '') + '</td>' + '<td class="nowrap">' + fmtFecha(v.fechaSalida) + '<br><small>' + esc((v.salidaPor || {}).nombre) + '</small></td>' + '<td>' + cantTexto(v.salida) + '<br><b>' + sum(v.salida) + '</b></td>' + '<td class="nowrap">' + (v.fechaLlegada ? fmtFecha(v.fechaLlegada) + '<br><small>' + esc((v.llegadaPor || {}).nombre) + '</small>' : '—') + '</td>' + '<td>' + (v.llegada ? cantTexto(v.llegada) + '<br><b>' + sum(v.llegada) + '</b>' : '—') + '</td>' + '<td class="n">' + (d === null ? '—' : d === 0 ? '0' : '<span class="dif ' + (d < 0 ? 'neg' : 'pos') + '">' + (d > 0 ? '+' : '') + d + '</span>') + '</td>' + '<td>' + estadoChip(v) + '</td><td class="acc"><button class="btn small" data-act="verViaje" data-id="' + v.id + '">Ver</button></td></tr>';
    }).join('') + '</tbody></table></div>' : vacio('🔍', 'No hay movimientos con esos filtros'))) + '</section>';
  }
  function detalleViaje(v) {
    var nov = v.novedad;
    var p = function p(x) {
      return x ? esc(x.nombre) + ' · CC ' + esc(x.cedula) : '';
    };
    return '<div class="nov-grid"><div><small>Sede · Ruta</small><br><b>' + esc(nombreSede(v.sedeId)) + ' · ' + esc(v.rutaNombre) + '</b></div><div><small>Estado</small><br>' + estadoChip(v) + '</div>' + '<div><small>Salida</small><br><b>' + fmtFecha(v.fechaSalida) + '</b><br>' + p(v.salidaPor) + '</div>' + '<div><small>Llegada</small><br>' + (v.fechaLlegada ? '<b>' + fmtFecha(v.fechaLlegada) + '</b><br>' + p(v.llegadaPor) : '<b>Aún en ruta</b>') + '</div></div>' + tablaCant(v.salida, v.estado === 'cerrado' ? v.llegada || {} : undefined) + (nov ? '<div class="nov-card ' + nov.estado + ' espacio-v"><b>Novedad:</b> ' + esc(nov.motivo) + '<div class="obs">' + esc(nov.observacion) + '</div>' + (nov.estado !== 'pendiente' ? '<small>Resuelta como <b>' + (nov.estado === 'recuperada' ? 'canastas recuperadas' : 'pérdida confirmada') + '</b> por ' + esc((nov.resueltaPor || {}).nombre) + ' el ' + fmtFecha(nov.fechaResolucion) + (nov.notaResolucion ? ': ' + esc(nov.notaResolucion) : '') + '</small>' : '') + '</div>' : '') + (v.anulado ? '<div class="aviso err espacio-v">Anulado por ' + esc((v.anuladoPor || {}).nombre) + ' el ' + fmtFecha(v.fechaAnulacion) + ': ' + esc(v.motivoAnulacion) + '</div>' : '') + (v.pendiente ? '<div class="aviso warn espacio-v">⏳ Este registro aún no se ha enviado al servidor.</div>' : '');
  }
  function vNovedades() {
    var filtro = S.novFiltro;
    var todas = viajesValidos().filter(tieneNovedad);
    var lista = todas.filter(function (v) {
      return filtro === 'todas' || v.novedad.estado === filtro;
    }).sort(function (a, b) {
      return a.fechaLlegada < b.fechaLlegada ? 1 : -1;
    });
    var cuenta = function cuenta(e) {
      return todas.filter(function (v) {
        return e === 'todas' || v.novedad.estado === e;
      }).length;
    };
    return '<section class="card"><div class="card-head"><h2>Novedades (canastas que no llegaron)</h2></div>' + '<div class="subtabs">' + [['pendiente', 'Pendientes'], ['recuperada', 'Recuperadas'], ['perdida', 'Pérdida confirmada'], ['todas', 'Todas']].map(function (o) {
      return '<button class="' + (filtro === o[0] ? 'activo' : '') + '" data-act="novFiltro" data-f="' + o[0] + '">' + o[1] + ' (' + cuenta(o[0]) + ')</button>';
    }).join('') + '</div>' + (lista.length ? lista.map(function (v) {
      var n = v.novedad,
        falt = faltantesDe(v),
        sobr = sobrantesDe(v);
      return '<div class="nov-card ' + n.estado + '"><div class="card-head"><h3>' + (S.sede ? '' : esc(nombreSede(v.sedeId)) + ' · ') + esc(v.rutaNombre) + ' · ' + (falt ? 'faltan ' + falt : '') + (falt && sobr ? ' · ' : '') + (sobr ? 'sobran ' + sobr : '') + '</h3>' + estadoChip(v) + '</div>' + '<div class="nov-grid">' + '<div><small>Salida:</small> ' + fmtFecha(v.fechaSalida) + ' — <b>' + esc(v.salidaPor.nombre) + '</b> (CC ' + esc(v.salidaPor.cedula) + ')</div>' + '<div><small>Llegada:</small> ' + fmtFecha(v.fechaLlegada) + ' — <b>' + esc(v.llegadaPor.nombre) + '</b> (CC ' + esc(v.llegadaPor.cedula) + ')</div>' + '<div><small>Salieron:</small> ' + cantTexto(v.salida) + ' (' + sum(v.salida) + ')</div>' + '<div><small>Llegaron:</small> ' + cantTexto(v.llegada) + ' (' + sum(v.llegada) + ')</div>' + '<div><small>Faltantes:</small> <b class="rojo">' + cantTexto(faltantesPorTipo([v])) + '</b></div>' + '<div><small>Motivo:</small> <b>' + esc(n.motivo) + '</b></div></div>' + '<div class="obs">' + esc(n.observacion) + '</div>' + (n.estado !== 'pendiente' ? '<small>Resuelta por ' + esc((n.resueltaPor || {}).nombre) + ' el ' + fmtFecha(n.fechaResolucion) + (n.notaResolucion ? ' — ' + esc(n.notaResolucion) : '') + '</small>' : v.pendiente ? '<small>⏳ Aún no se ha enviado al servidor.</small>' : '<div class="fila no-print"><button class="btn small primary" data-act="resolverNov" data-id="' + v.id + '" data-e="recuperada">✓ Canastas recuperadas</button>' + '<button class="btn small" data-act="resolverNov" data-id="' + v.id + '" data-e="perdida">Confirmar pérdida</button></div>') + '</div>';
    }).join('') : vacio('✅', filtro === 'pendiente' ? 'No hay novedades pendientes' : 'No hay novedades en esta lista')) + '<p class="muted espacio-v">Se muestran todas las pendientes y las de los últimos ' + (Number(CFG.diasHistorial) || 40) + ' días.</p></section>';
  }
  function vInventario() {
    var inv = inventario();
    var s = function s(c) {
      return inv.reduce(function (a, x) {
        return a + x[c];
      }, 0);
    };
    return '<section class="card"><div class="card-head"><h2>Inventario de canastas' + (S.sede ? ' — ' + esc(nombreSede(S.sede)) : '') + '</h2></div>' + (S.sede ? '' : '<div class="aviso info">Está viendo el total de todas las sedes. Para registrar un conteo físico elija una sede arriba.</div>') + '<p class="muted">Parte del último <b>conteo físico</b> de cada tipo. Desde ese conteo se restan las canastas que no llegaron (salvo las recuperadas) y se suman las que llegaron de más.</p>' + '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Tipo</th><th>Último conteo</th><th class="n">Contado</th><th class="n">Faltantes</th><th class="n">Sobrantes</th><th class="n">Inventario</th><th class="n">En ruta</th><th class="n">En sede</th><th></th></tr></thead><tbody>' + inv.map(function (x) {
      return '<tr><td><b>' + esc(x.t.nombre) + '</b>' + (x.t.activo ? '' : ' <span class="chip gris">inactivo</span>') + '</td>' + '<td class="nowrap">' + (x.sinConteo ? '<span class="chip warn">Sin conteo</span>' : x.fecha ? fmtFecha(x.fecha) : 'Varias sedes') + '</td>' + '<td class="n">' + x.base + '</td><td class="n">' + (x.perdidas ? '<b class="rojo">−' + x.perdidas + '</b>' : 0) + '</td><td class="n">' + (x.sobrantes ? '+' + x.sobrantes : 0) + '</td>' + '<td class="n"><b>' + x.total + '</b></td><td class="n">' + x.enRuta + '</td><td class="n"><b>' + x.enSede + '</b></td>' + '<td class="acc">' + (S.sede ? '<button class="btn small" data-act="conteo" data-id="' + x.t.id + '">Registrar conteo</button>' : '') + '</td></tr>';
    }).join('') + '</tbody><tfoot><tr><td colspan="2">Total</td><td class="n">' + s('base') + '</td><td class="n">−' + s('perdidas') + '</td><td class="n">+' + s('sobrantes') + '</td><td class="n">' + s('total') + '</td><td class="n">' + s('enRuta') + '</td><td class="n">' + s('enSede') + '</td><td></td></tr></tfoot></table></div></section>';
  }
  var CRUD = {
    sedes: {
      titulo: 'Sedes',
      sing: 'sede',
      campos: [{
        k: 'nombre',
        l: 'Nombre de la sede',
        req: true,
        ph: 'Ej: Sede Norte'
      }],
      cols: [['nombre', 'Sede']]
    },
    rutas: {
      titulo: 'Rutas',
      sing: 'ruta',
      campos: [{
        k: 'nombre',
        l: 'Nombre de la ruta',
        req: true,
        ph: 'Ej: Ruta Norte'
      }, {
        k: 'codigo',
        l: 'Código (opcional)',
        ph: 'Ej: R01'
      }, {
        k: 'descripcion',
        l: 'Zona / barrios (opcional)'
      }, {
        k: 'responsable',
        l: 'Vehículo o conductor (opcional)'
      }],
      cols: [['nombre', 'Nombre'], ['codigo', 'Código'], ['descripcion', 'Zona'], ['responsable', 'Vehículo / conductor']]
    },
    tipos: {
      titulo: 'Tipos de canasta',
      sing: 'tipo de canasta',
      campos: [{
        k: 'nombre',
        l: 'Nombre',
        req: true,
        ph: 'Ej: Grande'
      }, {
        k: 'abrev',
        l: 'Abreviatura para reportes',
        req: true,
        max: 4,
        ph: 'Ej: G'
      }, {
        k: 'orden',
        l: 'Orden en pantalla',
        tipo: 'number'
      }],
      cols: [['nombre', 'Nombre'], ['abrev', 'Abreviatura'], ['orden', 'Orden']]
    },
    motivos: {
      titulo: 'Motivos de novedad',
      sing: 'motivo',
      campos: [{
        k: 'nombre',
        l: 'Motivo',
        req: true
      }],
      cols: [['nombre', 'Motivo']]
    }
  };
  function vConfig() {
    var sub = esGeneral() ? [['sedes', 'Sedes'], ['rutas', 'Rutas'], ['usuarios', 'Usuarios'], ['tipos', 'Tipos de canasta'], ['motivos', 'Motivos'], ['general', 'General'], ['equipos', 'Equipos autorizados']] : [['rutas', 'Rutas'], ['usuarios', 'Usuarios'], ['equipos', 'Equipos autorizados']];
    if (!sub.some(function (o) {
      return o[0] === S.cfg;
    })) S.cfg = sub[0][0];
    var cuerpo;
    if (CRUD[S.cfg]) cuerpo = vCrud(S.cfg);else if (S.cfg === 'usuarios') cuerpo = vUsuarios();else if (S.cfg === 'general') cuerpo = vGeneral();else cuerpo = vEquipos();
    return (enLinea() ? '' : '<div class="aviso warn">Sin conexión: puede ver la configuración, pero para guardar cambios necesita internet.</div>') + '<div class="subtabs">' + sub.map(function (o) {
      return '<button class="' + (S.cfg === o[0] ? 'activo' : '') + '" data-act="irConfig" data-c="' + o[0] + '">' + o[1] + '</button>';
    }).join('') + '</div>' + cuerpo;
  }
  var chipActivo = function chipActivo(a) {
    return a ? '<span class="chip ok">Activo</span>' : '<span class="chip gris">Inactivo</span>';
  };
  function vCrud(key) {
    var c = CRUD[key];
    var esRutas = key === 'rutas',
      conSede = esRutas && !S.sede;
    var items = key === 'tipos' ? tiposOrden(db[key]) : db[key].slice().sort(porNombre);
    if (esRutas) items = items.filter(function (r) {
      return enSede(r) && sedesPermitidas().some(function (s) {
        return s.id === r.sedeId;
      });
    });
    return '<section class="card"><div class="card-head"><h2>' + c.titulo + (esRutas && S.sede ? ' — ' + esc(nombreSede(S.sede)) : '') + '</h2>' + '<button class="btn primary" data-act="crudNuevo" data-k="' + key + '">+ Nuev' + (c.sing === 'sede' || c.sing === 'ruta' ? 'a ' : 'o ') + c.sing + '</button></div>' + (items.length ? '<div class="tabla-wrap"><table class="tabla"><thead><tr>' + (conSede ? '<th>Sede</th>' : '') + c.cols.map(function (x) {
      return '<th>' + x[1] + '</th>';
    }).join('') + '<th>Estado</th><th></th></tr></thead><tbody>' + items.map(function (it) {
      return '<tr class="' + (it.activo ? '' : 'anulado') + '">' + (conSede ? '<td>' + esc(nombreSede(it.sedeId)) + '</td>' : '') + c.cols.map(function (x) {
        return '<td>' + esc(it[x[0]] == null ? '' : it[x[0]]) + '</td>';
      }).join('') + '<td>' + chipActivo(it.activo) + '</td><td class="acc"><button class="btn small" data-act="crudEditar" data-k="' + key + '" data-id="' + it.id + '">Editar</button> ' + '<button class="btn small" data-act="toggleActivo" data-k="' + key + '" data-id="' + it.id + '">' + (it.activo ? 'Desactivar' : 'Activar') + '</button></td></tr>';
    }).join('') + '</tbody></table></div>' : vacio('📭', 'Aún no hay ' + c.titulo.toLowerCase(), 'Use el botón "Nuevo ' + c.sing + '".')) + '<p class="muted espacio-v">Los registros no se borran para conservar el historial: desactívelos si ya no se usan.</p></section>';
  }
  function formCampos(campos, item) {
    item = item || {};
    return campos.map(function (f) {
      return '<label>' + esc(f.l) + (f.req ? ' *' : '') + '<input name="' + f.k + '" type="' + (f.tipo || 'text') + '" value="' + esc(item[f.k] == null ? '' : item[f.k]) + '"' + (f.max ? ' maxlength="' + f.max + '"' : '') + ' placeholder="' + esc(f.ph || '') + '"></label>';
    }).join('');
  }
  function usuariosVisibles() {
    return db.usuarios.filter(function (u) {
      return esGeneral() || sesion && u.sedeId === sesion.sedeId;
    }).sort(porNombre);
  }
  var textoModulos = function textoModulos(u) {
    return u.rol !== 'admin' ? 'Solo registrar' : !u.modulos ? 'Todos' : MODULOS.filter(function (m) {
      return u.modulos.indexOf(m[0]) >= 0;
    }).map(function (m) {
      return m[1];
    }).join(', ');
  };
  function vUsuarios() {
    var lista = usuariosVisibles().filter(function (u) {
      return !S.sede || !u.sedeId || u.sedeId === S.sede;
    });
    return '<section class="card"><div class="card-head"><h2>Usuarios</h2><button class="btn primary" data-act="usuarioNuevo">+ Nuevo usuario</button></div>' + '<p class="muted">Cada persona entra con su cédula; así queda registrado quién dio cada salida y llegada. ' + 'El <b>operador</b> solo puede registrar salidas y llegadas. Al <b>administrador</b> se le asignan los módulos que puede usar.</p>' + '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Cédula</th><th>Nombre</th><th>Rol</th><th>Sede</th><th>Módulos</th><th>Clave</th><th>Estado</th><th></th></tr></thead><tbody>' + lista.map(function (u) {
      return '<tr class="' + (u.activo ? '' : 'anulado') + '"><td>' + esc(u.cedula) + '</td><td>' + esc(u.nombre) + '</td>' + '<td>' + (u.rol === 'admin' ? '<span class="chip info">Administrador</span>' : 'Operador') + '</td>' + '<td>' + (u.sedeId ? esc(nombreSede(u.sedeId)) : '<span class="chip ok">Todas</span>') + '</td><td><small>' + esc(textoModulos(u)) + '</small></td>' + '<td>' + (u.claveHash ? 'Sí' : 'No') + '</td><td>' + chipActivo(u.activo) + '</td>' + '<td class="acc"><button class="btn small" data-act="usuarioEditar" data-id="' + u.id + '">Editar</button> <button class="btn small" data-act="toggleActivo" data-k="usuarios" data-id="' + u.id + '">' + (u.activo ? 'Desactivar' : 'Activar') + '</button></td></tr>';
    }).join('') + '</tbody></table></div></section>';
  }
  function formUsuario(u) {
    var nuevo = !u;
    u = u || {
      rol: 'operador',
      sedeId: S.sede || sesion.sedeId || ''
    };
    var sedeSel = u.sedeId || '';
    var opcionesSede = (esGeneral() ? '<option value=""' + (sedeSel ? '' : ' selected') + '>Todas las sedes</option>' : '') + sedesActivas().filter(function (s) {
      return esGeneral() || s.id === sesion.sedeId;
    }).map(function (s) {
      return '<option value="' + s.id + '"' + (sedeSel === s.id ? ' selected' : '') + '>' + esc(s.nombre) + '</option>';
    }).join('');
    var mods = u.modulos || MODULOS.map(function (m) {
      return m[0];
    });
    return '<label>Cédula *<input name="cedula" type="tel" value="' + esc(u.cedula || '') + '"></label>' + '<label>Nombre completo *<input name="nombre" value="' + esc(u.nombre || '') + '"></label>' + '<label>Rol<select name="rol" data-chg="rolUsuario"><option value="operador"' + (u.rol === 'operador' ? ' selected' : '') + '>Operador (solo registra salidas y llegadas)</option>' + '<option value="admin"' + (u.rol === 'admin' ? ' selected' : '') + '>Administrador (usa los módulos que se le asignen)</option></select></label>' + '<label>Sede<select name="sedeId">' + opcionesSede + '</select>' + '<span class="help">' + (esGeneral() ? '"Todas las sedes": puede entrar a cualquier sede.' : 'Solo puede crear usuarios de su sede.') + '</span></label>' + '<div id="modBox" class="modulos-box"' + (u.rol === 'admin' ? '' : ' hidden') + '><b>Módulos que puede usar</b>' + MODULOS.filter(function (m) {
      return tieneModulo(m[0]);
    }).map(function (m) {
      return '<label class="check"><input type="checkbox" name="mod_' + m[0] + '"' + (mods.indexOf(m[0]) >= 0 ? ' checked' : '') + '> ' + m[1] + '</label>';
    }).join('') + '</div>' + '<label>' + (nuevo ? 'Clave' : 'Nueva clave') + '<input name="clave" type="password"><span class="help">' + (nuevo ? 'Obligatoria para administradores. Opcional para operadores.' : 'Déjela vacía para no cambiarla.') + '</span></label>' + (!nuevo && u.claveHash ? '<label class="check"><input type="checkbox" name="quitarClave"> Quitar la clave (solo operadores)</label>' : '');
  }
  function vGeneral() {
    var c = db.config;
    return '<section class="card"><h2>Configuración general (todas las sedes)</h2><form data-form="general">' + '<label>Al registrar la llegada, ¿mostrar cuántas canastas salieron?<select name="mostrarSalida">' + '<option value="1"' + (c.mostrarSalida ? ' selected' : '') + '>Sí, mostrar y calcular la diferencia</option>' + '<option value="0"' + (c.mostrarSalida ? '' : ' selected') + '>No, conteo a ciegas (más control)</option></select>' + '<span class="help">En conteo a ciegas quien recibe no ve lo que salió; la app solo avisa si no coincide.</span></label>' + '<label>Alertar si una ruta lleva más de (horas) sin regresar<input name="horasAlerta" type="number" min="0" value="' + esc(c.horasAlerta) + '"><span class="help">0 = sin alerta</span></label>' + '<label>Mínimo de caracteres de la observación<input name="minObs" type="number" min="1" value="' + esc(c.minObs) + '"></label>' + '<label>Cerrar sesión tras minutos sin uso<input name="minutosInactividad" type="number" min="0" value="' + esc(c.minutosInactividad) + '"><span class="help">0 = nunca. Recomendado en equipos compartidos.</span></label>' + '<div class="acciones"><button class="btn primary">Guardar cambios</button></div></form></section>';
  }
  function vEquipos() {
    if (!S.equipos) {
      S.equipos = {
        estado: 'cargando'
      };
      admin('dispositivos').then(function (l) {
        S.equipos = {
          estado: 'ok',
          lista: l
        };
        render();
      }, function (e) {
        S.equipos = {
          estado: 'error',
          mensaje: e.mensaje
        };
        render();
      });
    }
    var q = S.equipos;
    return '<section class="card"><div class="card-head"><h2>Equipos autorizados</h2><button class="btn small" data-act="recargarEquipos">Actualizar</button></div>' + '<p class="muted">Celulares, terminales de radiofrecuencia y computadores que pueden usar la aplicación. Si se pierde un equipo, desactívelo aquí.</p>' + (q.estado === 'cargando' ? cargando() : q.estado === 'error' ? '<div class="aviso err">' + esc(q.mensaje) + '</div>' : '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Equipo</th><th>Sede</th><th>Autorizado</th><th>Último uso</th><th>Estado</th><th></th></tr></thead><tbody>' + q.lista.map(function (d) {
      return '<tr class="' + (d.activo ? '' : 'anulado') + '"><td><b>' + esc(d.nombre) + '</b>' + (d.esEste ? ' <span class="chip info">este equipo</span>' : '') + '</td>' + '<td>' + (d.sedeId ? esc(nombreSede(d.sedeId)) : 'Todas') + '</td>' + '<td class="nowrap">' + fmtFecha(d.creado) + '</td><td class="nowrap">' + fmtFecha(d.ultimoUso) + '</td><td>' + chipActivo(d.activo) + '</td>' + '<td class="acc">' + (d.esEste ? '' : '<button class="btn small" data-act="toggleEquipo" data-id="' + d.id + '" data-a="' + (d.activo ? '0' : '1') + '">' + (d.activo ? 'Desactivar' : 'Activar') + '</button>') + '</td></tr>';
    }).join('') + '</tbody></table></div>') + '<hr><h3>Este equipo</h3><p class="muted">Nombre: <b>' + esc(db.dispositivo) + '</b>. Desvincularlo borra los datos guardados aquí (no los del servidor).</p>' + '<button class="btn danger" data-act="desvincular">Desvincular este equipo</button></section>';
  }
  var tBit = null;
  function vBitacora() {
    if (!S.bitacora) {
      S.bitacora = {
        estado: 'cargando'
      };
      admin('bitacora', {
        sedeId: S.sede || null,
        q: S.bitFiltro.trim()
      }).then(function (l) {
        S.bitacora = {
          estado: 'ok',
          lista: l
        };
        render();
      }, function (e) {
        S.bitacora = {
          estado: 'error',
          mensaje: e.mensaje
        };
        render();
      });
    }
    var b = S.bitacora;
    return '<section class="card"><div class="card-head"><h2>Bitácora de actividad</h2>' + '<input type="search" placeholder="Buscar usuario, acción, equipo…" data-in="bitFiltro" value="' + esc(S.bitFiltro) + '" class="buscar"></div>' + '<p class="muted">Todo lo que se hace en la aplicación (últimos 500 registros).</p>' + (b.estado === 'cargando' ? cargando() : b.estado === 'error' ? '<div class="aviso err">' + esc(b.mensaje) + '</div>' : b.lista.length ? '<div class="tabla-wrap"><table class="tabla"><thead><tr><th>Fecha</th><th>Sede</th><th>Usuario</th><th>Acción</th><th>Detalle</th><th>Equipo</th></tr></thead><tbody>' + b.lista.map(function (x) {
      return '<tr><td class="nowrap">' + fmtFecha(x.fecha) + '</td><td>' + esc(nombreSede(x.sedeId)) + '</td><td>' + esc(x.usuario) + '</td><td>' + esc(x.accion) + '</td><td>' + esc(x.detalle) + '</td><td>' + esc(x.dispositivo) + '</td></tr>';
    }).join('') + '</tbody></table></div>' : vacio('📒', 'Sin resultados')) + '</section>';
  }
  var VISTAS = {
    registrar: vRegistrar,
    resumen: vResumen,
    movimientos: vMovimientos,
    novedades: vNovedades,
    inventario: vInventario,
    configuracion: vConfig,
    bitacora: vBitacora
  };
  var ACT = {
    vista: function vista(el) {
      S.view = el.dataset.v;
      if (S.view === 'registrar' && S.reg.resultado) resetReg();
      if (S.view === 'bitacora') S.bitacora = null;
      if (S.view === 'configuracion' && S.cfg === 'equipos') S.equipos = null;
      render();
      window.scrollTo(0, 0);
    },
    salir: function salir() {
      return cerrarSesion();
    },
    sincronizar: function sincronizar() {
      remoto = {};
      _sincronizar().then(function () {
        if (red.estado === 'ok') toast('Datos actualizados');else toast(red.mensaje || 'Sin conexión', 'warn');
        render();
      });
    },
    reintentarActivacion: function reintentarActivacion() {
      S.act = null;
      render();
    },
    irConfig: function irConfig(el) {
      S.view = 'configuracion';
      S.cfg = el.dataset.c;
      if (S.cfg === 'equipos') S.equipos = null;
      render();
    },
    imprimir: function imprimir() {
      return window.print();
    },
    instalar: function instalar() {
      if (!eventoInstalar) return;
      eventoInstalar.prompt();
      eventoInstalar = null;
      var b = $('#btnInstalar');
      if (b) b.hidden = true;
    },
    descartarOp: function descartarOp(el) {
      confirmar('Descartar registro', '<p>Este registro fue rechazado por el servidor y se eliminará de este equipo. ¿Continuar?</p>', 'Descartar', function () {
        cola = cola.filter(function (op) {
          return op.id !== el.dataset.id;
        });
        guardarCola();
        reconstruir();
        render();
      }, 'danger');
    },
    elegirSede: function elegirSede(el) {
      cambiarSede(el.dataset.id);
    },
    nuevoRegistro: function nuevoRegistro() {
      resetReg();
      render();
    },
    elegirRutaB: function elegirRutaB(el) {
      resetReg();
      S.reg.rutaId = el.dataset.id;
      render();
      var m = $('.mov-opc:not([disabled])');
      if (m) {
        m.focus();
        m.scrollIntoView && m.scrollIntoView(false);
      }
    },
    elegirMovB: function elegirMovB(el) {
      if (el.disabled) return;
      S.reg.mov = el.dataset.mov;
      S.reg.cant = {};
      S.reg.avisoDif = false;
      S.reg.motivoId = '';
      S.reg.obs = '';
      render();
      enfocarPaso();
    },
    cambiarRutaB: function cambiarRutaB() {
      resetReg();
      render();
      var i = $('#buscaRuta');
      if (i) i.focus();
    },
    borrarBusca: function borrarBusca() {
      var i = $('#buscaRuta');
      if (!i) return;
      i.value = '';
      INPUT.buscaRuta(i);
      i.focus();
    },
    step: function step(el) {
      var id = el.dataset.t;
      var v = Math.max(0, num(S.reg.cant[id]) + Number(el.dataset.d));
      S.reg.cant[id] = v;
      var inp = $('.stepper input[data-t="' + id + '"]');
      if (inp) inp.value = v;
      actualizarConteo();
    },
    guardarSalida: function guardarSalida() {
      var ruta = rutaPorId(S.reg.rutaId);
      if (!ruta) {
        toast('Seleccione la ruta', 'error');
        return;
      }
      var cant = limpiarCant(S.reg.cant);
      if (!sum(cant)) {
        toast('Digite la cantidad de canastas que salen', 'error');
        enfocarPaso();
        return;
      }
      if (abiertoDeRuta(ruta.id)) {
        toast('Esta ruta ya tiene una salida sin llegada', 'error');
        render();
        return;
      }
      confirmar('Confirmar salida', '<dl class="resumen-reg"><dt>Sede</dt><dd>' + esc(nombreSede(ruta.sedeId)) + '</dd><dt>Ruta</dt><dd>' + esc(ruta.nombre) + '</dd>' + '<dt>Movimiento</dt><dd>⬆ SALIDA</dd><dt>Registra</dt><dd><b>' + esc(sesion.nombre) + '</b> · CC ' + esc(sesion.cedula) + '</dd></dl>' + tablaCant(cant) + '<p class="espacio-v">¿Los datos son correctos? Después no se pueden modificar.</p>', 'Sí, registrar salida', function () {
        if (abiertoDeRuta(ruta.id)) {
          toast('Esta ruta ya tiene una salida sin llegada', 'error');
          return;
        }
        var id = uuid();
        agregarOp('salida', {
          id: id,
          sedeId: ruta.sedeId,
          rutaId: ruta.id,
          rutaNombre: ruta.nombre,
          salida: cant,
          fechaSalida: nowISO(),
          salidaPor: quien()
        });
        S.reg.resultado = {
          tipo: 'salida',
          viajeId: id
        };
        render();
        window.scrollTo(0, 0);
      });
    },
    guardarLlegada: function guardarLlegada() {
      var v = abiertoDeRuta(S.reg.rutaId);
      if (!v) {
        toast('Esta ruta ya no tiene salida pendiente', 'error');
        resetReg();
        render();
        return;
      }
      var mostrar = !!db.config.mostrarSalida;
      var cant = limpiarCant(S.reg.cant);
      var hay = hayDiferenciaActual(v);
      var box = $('#novBox');
      if (hay) {
        if (box.hidden || !mostrar && !S.reg.avisoDif) {
          S.reg.avisoDif = true;
          box.hidden = false;
          box.scrollIntoView();
          toast('El conteo no coincide con lo que salió. Verifique y, si es correcto, explique la novedad.', 'warn');
          return;
        }
        var min = Number(db.config.minObs) || 1;
        if (!S.reg.motivoId) {
          toast('Seleccione el motivo de la novedad', 'error');
          $('#novBox select').focus();
          return;
        }
        if (S.reg.obs.trim().length < min) {
          toast('La observación es obligatoria (mínimo ' + min + ' caracteres)', 'error');
          $('#novBox textarea').focus();
          return;
        }
      } else if (!sum(cant)) {
        toast('Digite las canastas que llegaron', 'error');
        enfocarPaso();
        return;
      }
      var motivo = hay ? db.motivos.find(function (m) {
        return m.id === S.reg.motivoId;
      }) : null;
      confirmar(hay ? 'Confirmar llegada CON NOVEDAD' : 'Confirmar llegada', '<dl class="resumen-reg"><dt>Sede</dt><dd>' + esc(nombreSede(v.sedeId)) + '</dd><dt>Ruta</dt><dd>' + esc(v.rutaNombre) + '</dd>' + '<dt>Movimiento</dt><dd>⬇ LLEGADA</dd><dt>Recibe</dt><dd><b>' + esc(sesion.nombre) + '</b> · CC ' + esc(sesion.cedula) + '</dd>' + (hay ? '<dt>Motivo</dt><dd>' + esc(motivo.nombre) + '</dd><dt>Observación</dt><dd>' + esc(S.reg.obs.trim()) + '</dd>' : '') + '</dl>' + tablaCant(v.salida, cant, mostrar) + '<p class="espacio-v">¿Los datos son correctos? Después no se pueden modificar.</p>', 'Sí, registrar llegada', function () {
        if (!abiertoDeRuta(S.reg.rutaId)) {
          toast('Esta ruta ya no tiene salida pendiente', 'error');
          return;
        }
        agregarOp('llegada', {
          id: v.id,
          llegada: cant,
          fechaLlegada: nowISO(),
          llegadaPor: quien(),
          motivoId: hay ? motivo.id : null,
          motivo: hay ? motivo.nombre : null,
          observacion: hay ? S.reg.obs.trim() : null
        });
        S.reg.resultado = {
          tipo: 'llegada',
          viajeId: v.id
        };
        render();
        window.scrollTo(0, 0);
      }, hay ? 'danger' : 'primary');
    },
    dia: function dia(el) {
      var d = Number(el.dataset.d);
      S.fecha = d === 0 ? hoy() : sumarDias(S.fecha, d);
      if (S.fecha > hoy()) S.fecha = hoy();
      render();
    },
    verViaje: function verViaje(el) {
      var v = (S.ultimaLista || []).find(function (x) {
        return x.id === el.dataset.id;
      }) || db.viajes.find(function (x) {
        return x.id === el.dataset.id;
      });
      if (!v) return;
      var botones = [{
        txt: 'Cerrar'
      }];
      if (!v.anulado && !v.pendiente) botones.unshift({
        txt: 'Anular registro',
        cls: 'danger',
        fn: function fn() {
          setTimeout(function () {
            return anularViaje(v);
          }, 0);
        }
      });
      abrirModal('Despacho — ' + v.rutaNombre, detalleViaje(v), botones);
    },
    exportarCSV: function exportarCSV() {
      return _exportarCSV(S.ultimaLista || []);
    },
    novFiltro: function novFiltro(el) {
      S.novFiltro = el.dataset.f;
      render();
    },
    resolverNov: function resolverNov(el) {
      var v = db.viajes.find(function (x) {
          return x.id === el.dataset.id;
        }),
        estado = el.dataset.e;
      abrirModal(estado === 'recuperada' ? 'Canastas recuperadas' : 'Confirmar pérdida', '<p>' + (estado === 'recuperada' ? 'Las <b>' + faltantesDe(v) + '</b> canasta(s) faltantes de <b>' + esc(v.rutaNombre) + '</b> regresaron a la sede. Volverán a contar en el inventario.' : 'Las <b>' + faltantesDe(v) + '</b> canasta(s) faltantes de <b>' + esc(v.rutaNombre) + '</b> se dan por perdidas y se descuentan del inventario.') + '</p>' + '<label>Nota (opcional)<textarea name="nota" rows="2" placeholder="Ej: Las trajo el conductor el día siguiente"></textarea></label>', [{
        txt: 'Cancelar',
        cls: 'ghost'
      }, {
        txt: 'Confirmar',
        cls: estado === 'recuperada' ? 'primary' : 'warn',
        fn: function fn(m) {
          return accionAdmin('novedad', {
            id: v.id,
            estado: estado,
            nota: $('[name=nota]', m).value.trim()
          }, 'Novedad actualizada');
        }
      }]);
    },
    conteo: function conteo(el) {
      var x = inventario().find(function (i) {
        return i.t.id === el.dataset.id;
      });
      abrirModal('Conteo físico — ' + x.t.nombre + ' — ' + nombreSede(S.sede), '<p>Cuente las canastas <b>' + esc(x.t.nombre) + '</b> que hay físicamente en la sede ahora.</p>' + '<p class="muted">Según el sistema hay <b>' + x.enSede + '</b> en sede y <b>' + x.enRuta + '</b> en ruta.</p>' + '<label>Canastas contadas en la sede<input name="contadas" type="number" min="0" pattern="[0-9]*" value="' + Math.max(0, x.enSede) + '"></label>' + '<p class="help">El inventario total quedará en: contadas + las que estén en ruta.</p>', [{
        txt: 'Cancelar',
        cls: 'ghost'
      }, {
        txt: 'Guardar conteo',
        cls: 'primary',
        fn: function fn(m) {
          var raw = $('[name=contadas]', m).value;
          if (raw === '' || Number(raw) < 0) {
            toast('Digite la cantidad contada', 'error');
            return false;
          }
          return accionAdmin('conteo', {
            sedeId: S.sede,
            tipoId: x.t.id,
            contadas: num(raw)
          }, 'Conteo guardado');
        }
      }]);
    },
    crudNuevo: function crudNuevo(el) {
      return abrirCrud(el.dataset.k, null);
    },
    crudEditar: function crudEditar(el) {
      return abrirCrud(el.dataset.k, db[el.dataset.k].find(function (x) {
        return x.id === el.dataset.id;
      }));
    },
    toggleActivo: function toggleActivo(el) {
      var key = el.dataset.k,
        it = db[key].find(function (x) {
          return x.id === el.dataset.id;
        });
      el.disabled = true;
      accionAdmin('activo', {
        tabla: key,
        id: it.id,
        activo: !it.activo
      }, it.activo ? 'Desactivado' : 'Activado').catch(function () {
        el.disabled = false;
      });
    },
    usuarioNuevo: function usuarioNuevo() {
      return abrirUsuario(null);
    },
    usuarioEditar: function usuarioEditar(el) {
      return abrirUsuario(db.usuarios.find(function (u) {
        return u.id === el.dataset.id;
      }));
    },
    recargarEquipos: function recargarEquipos() {
      S.equipos = null;
      render();
    },
    toggleEquipo: function toggleEquipo(el) {
      el.disabled = true;
      admin('activo', {
        tabla: 'dispositivos',
        id: el.dataset.id,
        activo: el.dataset.a === '1'
      }).then(function () {
        S.equipos = null;
        render();
        toast('Equipo actualizado');
      }, function (e) {
        el.disabled = false;
        toast(e.mensaje, 'error');
      });
    },
    desvincular: function desvincular() {
      var pend = pendientesCola().length;
      abrirModal('Desvincular este equipo', (pend ? '<div class="aviso err">Hay <b>' + pend + '</b> registro(s) sin enviar al servidor. Si desvincula ahora se PERDERÁN.</div>' : '') + '<p>Este equipo dejará de estar autorizado y para volver a usarlo un administrador deberá activarlo de nuevo.</p><label>Para confirmar escriba <b>DESVINCULAR</b><input name="conf"></label>', [{
        txt: 'Cancelar',
        cls: 'ghost'
      }, {
        txt: 'Desvincular',
        cls: 'danger',
        fn: function fn(m) {
          if ($('[name=conf]', m).value.trim().toUpperCase() !== 'DESVINCULAR') {
            toast('Escriba DESVINCULAR para confirmar', 'error');
            return false;
          }
          var tk = token;
          var limpiar = function limpiar() {
            [K.token, K.datos, K.cola, K.enviadas].forEach(function (k) {
              return localStorage.removeItem(k);
            });
            token = null;
            datos = null;
            cola = [];
            enviadas = [];
            sesion = null;
            sessionStorage.removeItem(K.sesion);
            S.act = null;
            render();
          };
          return admin('activo', {
            tabla: 'dispositivos',
            id: tk,
            activo: false
          }).then(limpiar, limpiar);
        }
      }]);
    }
  };
  function anularViaje(v) {
    abrirModal('Anular registro', '<div class="aviso warn">El registro quedará marcado como anulado (no se borra) y no contará en los totales.' + (v.estado === 'en_ruta' ? ' La ruta quedará libre para registrar una nueva salida.' : '') + '</div>' + tablaCant(v.salida, v.estado === 'cerrado' ? v.llegada : undefined) + '<label class="espacio-v">Motivo de la anulación *<textarea name="motivo" rows="2" placeholder="Ej: Se registró en la ruta equivocada"></textarea></label>', [{
      txt: 'Cancelar',
      cls: 'ghost'
    }, {
      txt: 'Anular',
      cls: 'danger',
      fn: function fn(m) {
        var mot = $('[name=motivo]', m).value.trim();
        if (mot.length < 5) {
          toast('Escriba el motivo de la anulación', 'error');
          return false;
        }
        return accionAdmin('anular', {
          id: v.id,
          motivo: mot
        }, 'Registro anulado');
      }
    }]);
  }
  function abrirCrud(key, item) {
    var c = CRUD[key];
    var extra = '';
    if (key === 'rutas') {
      var actual = item ? item.sedeId : S.sede;
      var opciones = sedesPermitidas();
      extra = '<label>Sede *<select name="sedeId">' + (opciones.length > 1 && !actual ? '<option value="">— Seleccione —</option>' : '') + opciones.map(function (s) {
        return '<option value="' + s.id + '"' + (actual === s.id ? ' selected' : '') + '>' + esc(s.nombre) + '</option>';
      }).join('') + '</select></label>';
    }
    abrirModal((item ? 'Editar ' : c.sing === 'sede' || c.sing === 'ruta' ? 'Nueva ' : 'Nuevo ') + c.sing, extra + formCampos(c.campos, item || (key === 'tipos' ? {
      orden: db.tipos.length + 1
    } : {})), [{
      txt: 'Cancelar',
      cls: 'ghost'
    }, {
      txt: 'Guardar',
      cls: 'primary',
      fn: function fn(m) {
        var vals = {
          id: item ? item.id : null
        };
        if (key === 'rutas') {
          vals.sedeId = $('[name=sedeId]', m).value;
          if (!vals.sedeId) {
            toast('Seleccione la sede de la ruta', 'error');
            return false;
          }
        }
        for (var i = 0; i < c.campos.length; i++) {
          var f = c.campos[i],
            inp = $('[name=' + f.k + ']', m),
            val = inp.value.trim();
          if (f.req && !val) {
            toast('"' + f.l + '" es obligatorio', 'error');
            inp.focus();
            return false;
          }
          vals[f.k] = val;
        }
        return accionAdmin('guardar', {
          tabla: key,
          item: vals
        }, 'Guardado');
      }
    }]);
  }
  function abrirUsuario(u) {
    abrirModal(u ? 'Editar usuario' : 'Nuevo usuario', formUsuario(u), [{
      txt: 'Cancelar',
      cls: 'ghost'
    }, {
      txt: 'Guardar',
      cls: 'primary',
      fn: function fn(m) {
        var cedula = limpiarCedula($('[name=cedula]', m).value),
          nombre = $('[name=nombre]', m).value.trim();
        var rol = $('[name=rol]', m).value,
          clave = $('[name=clave]', m).value;
        var q = $('[name=quitarClave]', m),
          quitar = !!(q && q.checked);
        if (!cedula || !nombre) {
          toast('Cédula y nombre son obligatorios', 'error');
          return false;
        }
        if (clave && clave.length < 4) {
          toast('La clave debe tener mínimo 4 caracteres', 'error');
          return false;
        }
        var sedeId = $('[name=sedeId]', m).value || null;
        var modulos = null;
        if (rol === 'admin') {
          var ofrecidos = MODULOS.filter(function (x) {
            return tieneModulo(x[0]);
          }).map(function (x) {
            return x[0];
          });
          modulos = ofrecidos.filter(function (x) {
            var c = $('[name=mod_' + x + ']', m);
            return c && c.checked;
          });
          if (!modulos.length) {
            toast('Marque al menos un módulo para el administrador', 'error');
            return false;
          }
          if (!sesion.modulos && modulos.length === MODULOS.length) modulos = null;
        }
        return accionAdmin('usuario', {
          id: u ? u.id : null,
          cedula: cedula,
          nombre: nombre,
          rol: rol,
          sedeId: sedeId,
          modulos: modulos,
          claveHash: clave ? hashClave(cedula, clave) : null,
          quitarClave: quitar
        }, 'Usuario guardado').then(function (r) {
          if (u && u.id === sesion.id && clave) {
            sesion.claveHash = hashClave(cedula, clave);
            sesion.cedula = cedula;
            guardarSesion();
          }
          return r;
        });
      }
    }]);
  }
  function _exportarCSV(lista) {
    var tipos = tiposPara(sumaPorTipo(lista, 'salida'), sumaPorTipo(lista, 'llegada'));
    var cab = ['Sede', 'Ruta', 'Estado', 'Fecha salida', 'Cédula salida', 'Registró salida'].concat(tipos.map(function (t) {
      return 'Salieron ' + t.nombre;
    }), ['Total salieron', 'Fecha llegada', 'Cédula llegada', 'Registró llegada'], tipos.map(function (t) {
      return 'Llegaron ' + t.nombre;
    }), ['Total llegaron', 'Diferencia', 'Motivo novedad', 'Observación', 'Estado novedad', 'Resolvió', 'Nota resolución', 'Anulado', 'Motivo anulación']);
    var estadoTxt = function estadoTxt(v) {
      return v.anulado ? 'Anulado' : v.estado === 'en_ruta' ? 'En ruta' : v.novedad ? 'Con novedad' : 'Completo';
    };
    var nv = function nv(v) {
      return v.novedad || {};
    };
    var filas = lista.map(function (v) {
      return [nombreSede(v.sedeId), v.rutaNombre, estadoTxt(v), fmtFecha(v.fechaSalida), (v.salidaPor || {}).cedula, (v.salidaPor || {}).nombre].concat(tipos.map(function (t) {
        return v.salida && v.salida[t.id] || 0;
      }), [sum(v.salida), v.fechaLlegada ? fmtFecha(v.fechaLlegada) : '', (v.llegadaPor || {}).cedula || '', (v.llegadaPor || {}).nombre || ''], tipos.map(function (t) {
        return v.llegada ? v.llegada[t.id] || 0 : '';
      }), [v.llegada ? sum(v.llegada) : '', v.llegada ? sum(v.llegada) - sum(v.salida) : '', nv(v).motivo || '', nv(v).observacion || '', v.novedad ? {
        pendiente: 'Pendiente',
        recuperada: 'Recuperadas',
        perdida: 'Pérdida'
      }[v.novedad.estado] : '', (nv(v).resueltaPor || {}).nombre || '', nv(v).notaResolucion || '', v.anulado ? 'Sí' : 'No', v.motivoAnulacion || '']);
    });
    var celda = function celda(x) {
      var s = String(x == null ? '' : x);
      return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    descargar('movimientos-canastas-' + S.filtro.desde + '_a_' + S.filtro.hasta + '.csv', '﻿' + [cab].concat(filas).map(function (f) {
      return f.map(celda).join(';');
    }).join('\r\n'), 'text/csv;charset=utf-8');
  }
  function leerForm(f) {
    var r = {};
    $$('input, select, textarea', f).forEach(function (el) {
      if (el.name) r[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return r;
  }
  function bloquear(f, si) {
    $$('button', f).forEach(function (b) {
      b.disabled = si;
    });
  }
  var FORM = {
    setup: function setup(f) {
      var d = leerForm(f),
        cedula = limpiarCedula(d.cedula);
      if (!d.sede.trim() || !cedula || !d.nombre.trim() || !d.equipo.trim()) {
        toast('Complete todos los campos', 'error');
        return;
      }
      if (d.clave.length < 4) {
        toast('La clave debe tener mínimo 4 caracteres', 'error');
        return;
      }
      if (d.clave !== d.clave2) {
        toast('Las claves no coinciden', 'error');
        return;
      }
      bloquear(f, true);
      rpc('cc_setup', {
        p_sede: d.sede.trim(),
        p_cedula: cedula,
        p_nombre: d.nombre.trim(),
        p_clave_hash: hashClave(cedula, d.clave),
        p_dispositivo: d.equipo.trim()
      }).then(function (r) {
        return activado(r.token, 'Sistema creado. Ingrese con su cédula y cree las rutas.');
      }, function (e) {
        bloquear(f, false);
        toast(e.mensaje, 'error');
      });
    },
    activar: function activar(f) {
      var d = leerForm(f),
        cedula = limpiarCedula(d.cedula);
      if (!d.equipo.trim() || !cedula || !d.clave) {
        toast('Complete todos los campos', 'error');
        return;
      }
      var h = hashClave(cedula, d.clave);
      var activar = function activar(sede) {
        return rpc('cc_activar', {
          p_cedula: cedula,
          p_clave_hash: h,
          p_dispositivo: d.equipo.trim(),
          p_sede: sede || null
        }).then(function (r) {
          return activado(r.token, 'Equipo activado');
        }, function (e) {
          bloquear(f, false);
          toast(e.mensaje, 'error');
        });
      };
      bloquear(f, true);
      if (d.sedeEquipo !== undefined) {
        activar(d.sedeEquipo);
        return;
      }
      rpc('cc_sedes', {
        p_cedula: cedula,
        p_clave_hash: h
      }).then(function (r) {
        if (!r.general) {
          activar(null);
          return;
        }
        var box = $('#sedeEquipoBox');
        box.innerHTML = '<label>Sede de este equipo<select name="sedeEquipo">' + r.sedes.map(function (s) {
          return '<option value="' + s.id + '">' + esc(s.nombre) + '</option>';
        }).join('') + '<option value="">Todas las sedes (equipo de administración)</option></select>' + '<span class="help">Las terminales de una sede solo descargan y registran datos de esa sede.</span></label>';
        box.hidden = false;
        bloquear(f, false);
        $('button', f).textContent = 'Activar equipo en esta sede';
      }, function (e) {
        bloquear(f, false);
        toast(e.mensaje, 'error');
      });
    },
    login: function login(f) {
      var cedula = limpiarCedula($('[name=cedula]', f).value);
      var claveInp = $('[name=clave]', f);
      var u = db.usuarios.find(function (x) {
        return x.cedula === cedula;
      });
      if (!u || !u.activo) {
        toast(u ? 'Usuario inactivo. Consulte al administrador.' : 'Cédula no registrada en esta sede. Consulte al administrador.', 'error');
        return;
      }
      var sedeOk = sedesActivas().some(function (s) {
        return (!u.sedeId || s.id === u.sedeId) && (!db.dispositivoSede || s.id === db.dispositivoSede);
      });
      if (!sedeOk) {
        toast('Su usuario no tiene acceso a la sede de este equipo', 'error');
        return;
      }
      var h = null;
      if (u.claveHash) {
        var box = $('#claveBox');
        if (box.hidden) {
          box.hidden = false;
          claveInp.focus();
          return;
        }
        h = hashClave(u.cedula, claveInp.value);
        if (h !== u.claveHash) {
          toast('Clave incorrecta', 'error');
          claveInp.value = '';
          claveInp.focus();
          return;
        }
      }
      iniciarSesion(u, h);
    },
    general: function general(f) {
      var d = leerForm(f);
      bloquear(f, true);
      accionAdmin('config', {
        mostrarSalida: d.mostrarSalida === '1',
        horasAlerta: Number(d.horasAlerta) || 0,
        minObs: Number(d.minObs) || 1,
        minutosInactividad: Number(d.minutosInactividad) || 0
      }, 'Configuración guardada').then(function () {
        return reiniciarInactividad();
      }, function () {
        return bloquear(f, false);
      });
    }
  };
  function activado(tk, msg) {
    token = tk;
    localStorage.setItem(K.token, tk);
    datos = null;
    cola = [];
    guardarCola();
    localStorage.removeItem(K.datos);
    enviadas = [];
    localStorage.removeItem(K.enviadas);
    render();
    _sincronizar().then(function () {
      render();
      toast(msg);
    });
  }
  var INPUT = {
    cant: function cant(el) {
      S.reg.cant[el.dataset.t] = num(el.value);
      actualizarConteo();
    },
    buscaRuta: function buscaRuta(el) {
      S.reg.busca = el.value;
      var l = $('#bsLista');
      if (l) l.innerHTML = listaRutas(rutasDeSede(), el.value);
      var x = $('.bs-x');
      if (x) x.hidden = !el.value;
    },
    motivo: function motivo(el) {
      S.reg.motivoId = el.value;
    },
    obs: function obs(el) {
      S.reg.obs = el.value;
      actualizarConteo();
    },
    bitFiltro: function bitFiltro(el) {
      S.bitFiltro = el.value;
      clearTimeout(tBit);
      tBit = setTimeout(function () {
        S.bitacora = null;
        render();
        var n = $('[data-in=bitFiltro]');
        if (n) {
          n.focus();
          n.value = n.value;
        }
      }, 500);
    }
  };
  function cambiarSede(id) {
    S.sede = id || '';
    if (S.sede) localStorage.setItem(K.sede, S.sede);
    guardarSesion();
    resetReg();
    remoto = {};
    S.bitacora = null;
    S.equipos = null;
    S.filtro.ruta = '';
    render();
    window.scrollTo(0, 0);
  }
  var CHANGE = {
    sede: function sede(el) {
      return cambiarSede(el.value);
    },
    rolUsuario: function rolUsuario(el) {
      var b = $('#modBox');
      if (b) b.hidden = el.value !== 'admin';
    },
    fechaResumen: function fechaResumen(el) {
      if (el.value) {
        S.fecha = el.value > hoy() ? hoy() : el.value;
        render();
      }
    },
    filtro: function filtro(el) {
      S.filtro[el.dataset.k] = el.value;
      if (S.filtro.desde > S.filtro.hasta) S.filtro.hasta = S.filtro.desde;
      render();
    }
  };
  document.addEventListener('click', function (e) {
    var t = e.target;
    var mb = t.closest && t.closest('[data-modal-btn]');
    if (mb) {
      e.preventDefault();
      if (!mb.disabled) ejecutarBotonModal(Number(mb.getAttribute('data-modal-btn')));
      return;
    }
    if (t.id === 'modal') {
      cerrarModal();
      return;
    }
    var el = t.closest && t.closest('[data-act]');
    if (!el || el.disabled) return;
    var fn = ACT[el.dataset.act];
    if (fn) {
      e.preventDefault();
      fn(el, e);
    }
  }, false);
  document.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (f.hasAttribute('data-modal-form')) {
      for (var i = botonesModal.length - 1; i >= 0; i--) if (botonesModal[i].fn) {
        var b = $('#modal [data-modal-btn="' + i + '"]');
        if (b && !b.disabled) ejecutarBotonModal(i);
        break;
      }
      return;
    }
    var fn = FORM[f.getAttribute('data-form')];
    if (fn) fn(f);
  }, false);
  var alEscribir = function alEscribir(e) {
    var el = e.target.closest && e.target.closest('[data-in]');
    if (el && INPUT[el.dataset.in]) INPUT[el.dataset.in](el, e);
  };
  document.addEventListener('input', alEscribir, false);
  document.addEventListener('change', function (e) {
    var el = e.target.closest && e.target.closest('[data-chg]');
    if (el && CHANGE[el.dataset.chg]) CHANGE[el.dataset.chg](el, e);
    if (e.target.tagName === 'SELECT') alEscribir(e);
  }, false);
  document.addEventListener('keydown', function (e) {
    var k = e.key || '',
      code = e.keyCode;
    if ((k === 'Escape' || k === 'Esc' || code === 27) && !$('#modal').hidden) {
      cerrarModal();
      return;
    }
    if ((k === 'Enter' || code === 13) && e.target.id === 'buscaRuta') {
      e.preventDefault();
      var b = $('#bsLista .bs-item');
      if (b) ACT.elegirRutaB(b);
      return;
    }
    if ((k === 'Enter' || code === 13) && e.target.matches && e.target.matches('.stepper input')) {
      e.preventDefault();
      var ins = $$('.stepper input'),
        i = ins.indexOf(e.target);
      if (i >= 0 && i < ins.length - 1) ins[i + 1].focus();else {
        var _b = $('[data-act=guardarSalida], [data-act=guardarLlegada]');
        if (_b) _b.focus();
      }
    }
  }, false);
  document.addEventListener('focusin', function (e) {
    if (e.target.matches && e.target.matches('.stepper input')) {
      var t = e.target;
      setTimeout(function () {
        try {
          t.select();
        } catch (x) {}
      }, 0);
    }
  }, false);
  window.addEventListener('online', function () {
    _sincronizar();
  }, false);
  window.addEventListener('offline', function () {
    red.estado = 'offline';
    red.mensaje = 'Sin conexión';
    pintarEstado();
  }, false);
  var eventoInstalar = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    eventoInstalar = e;
    var b = $('#btnInstalar');
    if (b) b.hidden = false;
  }, false);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(null, function (err) {
        if (window.console) console.warn('SW:', err);
      });
    }, false);
  }
  if (navigator.storage && navigator.storage.persist) {
    try {
      navigator.storage.persist();
    } catch (e) {}
  }
  reconstruir();
  if (datos) cargarSesion();
  render();
  reiniciarInactividad();
  if (token) _sincronizar();
  setInterval(function () {
    if (token) _sincronizar();
  }, Number(CFG.segundosSync || 60) * 1000);
  setInterval(function () {
    if (sesion && S.view === 'resumen') refrescarSiSePuede();
  }, 60000);
  window.__canastas = {
    sha256: sha256,
    get db() {
      return db;
    },
    get cola() {
      return cola;
    },
    sincronizar: _sincronizar
  };
})();
