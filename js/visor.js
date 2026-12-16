(function () {
  'use strict';

  const ICONOS = {
    casa: 'M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10M10 19.5v-5h4v5',
    libro: 'M4 4.5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 4.5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z',
    teatro: 'M4 9h16v10H4zM4 9l2.5-4.5h3L7 9M11 9l2.5-4.5h3L14 9',
    museo: 'M3 20h18M5 17v-7M9.5 17v-7M14.5 17v-7M19 17v-7M3 9l9-5 9 5z',
    capilla: 'M12 2.5v5M9.5 5h5M6 21v-9l6-4 6 4v9zM10 21v-4.5a2 2 0 0 1 4 0V21',
    vela: 'M9 21h6M10 21V11h4v10M12 11V9M12 3c1.6 1.8 1.6 3.4 0 4.6-1.6-1.2-1.6-2.8 0-4.6z',
    escuela: 'M2.5 9 12 4.5 21.5 9 12 13.5zM6.5 11v5c3 2.2 8 2.2 11 0v-5M21.5 9v5',
    salud: 'M12 5v14M5 12h14',
    pelota: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5l4 2.9-1.5 4.6h-5L8 10.4zM12 3v4.5M21 10.4l-5 0M3 10.4h5M9.5 15l-3 4.2M14.5 15l3 4.2',
    rugby: 'M5 19C3 13 7 5 19 5c2 6-2 14-14 14zM8.5 15.5l7-7M10 11l3 3M12 9l3 3',
    arbol: 'M12 21v-6M12 3 6 11h3l-4 5h14l-4-5h3z',
    carpa: 'M3 20 12 5l9 15zM12 5v15M9 20l3-5 3 5M2 20h20',
    escudo: 'M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z',
    colectivo: 'M6 4h12a2 2 0 0 1 2 2v11H4V6a2 2 0 0 1 2-2zM4 12h16M7.5 20v-3M16.5 20v-3',
    montana: 'M2.5 19.5 9 8l4 7 2.5-4 6 8.5z',
    camara: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  };
  const svg = (n, grosor) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${grosor || 2.2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONOS[n] || ICONOS.casa}"/></svg>`;
  const val = (v, p) => (typeof v === 'function' ? v(p) : v);
  const colorDe = (cfg, p) => val(cfg.color, p) || '#3A5BFF';
  const icoHtml = (cfg, p, tam, demora) => {
    const n = val(cfg.icono, p);
    return `<span class="mk ico" style="width:${tam}px;height:${tam}px;background:${colorDe(cfg, p)};--d:${demora || 0}ms">${svg(n, n === 'salud' ? 3.2 : 2.2)}</span>`;
  };
  const tituloDe = (cfg, p) => String(typeof cfg.titulo === 'function' ? cfg.titulo(p) : (p[cfg.titulo] || p.nombre || '')).trim();
  const subDe = (cfg, p) => (cfg.sub ? val(cfg.sub, p) : (p.tipo || cfg.nombre));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  if (window.proj4) proj4.defs('EPSG:5344', '+proj=tmerc +lat_0=-90 +lon_0=-69 +k=1 +x_0=2500000 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs');
  function aWGS84(gj) {
    const crs = gj && gj.crs && gj.crs.properties && gj.crs.properties.name || '';
    const m = /EPSG:{1,2}(\d+)/i.exec(crs);
    const codigo = m ? m[1] : null;
    if (!codigo || codigo === '4326' || /CRS84/i.test(crs)) return gj;
    if (!window.proj4 || !proj4.defs('EPSG:' + codigo)) { console.warn('SRC no soportado:', crs); return gj; }
    const tr = proj4('EPSG:' + codigo, 'WGS84');
    const conv = c => (typeof c[0] === 'number' ? tr.forward([c[0], c[1]]) : c.map(conv));
    gj.features.forEach(f => { if (f.geometry) f.geometry.coordinates = conv(f.geometry.coordinates); });
    delete gj.crs;
    return gj;
  }

  const raiz = document.getElementById('visor');
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esCelular = () => window.matchMedia('(max-width: 760px)').matches;
  let actual = -1;
  const capas = {};
  const items = {};
  let censo = null;
  let resaltado = null;

  const mapa = L.map('mapa', { zoomControl: false, scrollWheelZoom: false, zoomSnap: 0.25 });
  L.control.zoom({ position: 'topright' }).addTo(mapa);
  mapa.on('focus click', () => mapa.scrollWheelZoom.enable());
  mapa.on('blur mouseout', () => mapa.scrollWheelZoom.disable());

  const IGN = 'https://wms.ign.gob.ar/geoserver/gwc/service/tms/1.0.0/';
  const atribIGN = '<a href="https://www.ign.gob.ar/">Instituto Geográfico Nacional</a> + OpenStreetMap';
  const BASES = {
    argenmap: L.tileLayer(IGN + 'capabaseargenmap@EPSG%3A3857@png/{z}/{x}/{-y}.png', { attribution: atribIGN, maxZoom: 18 }),
    gris: L.tileLayer(IGN + 'mapabase_gris@EPSG%3A3857@png/{z}/{x}/{-y}.png', { attribution: atribIGN, maxZoom: 18 }),
    satelite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Imágenes © Esri, Maxar, Earthstar Geographics', maxZoom: 18 }),
  };
  let baseActual = null;
  function ponerBase(n) {
    const b = BASES[n] || BASES.argenmap;
    document.getElementById('mapa').classList.toggle('sat', b === BASES.satelite);
    if (b === baseActual) return;
    if (baseActual) mapa.removeLayer(baseActual);
    b.addTo(mapa); baseActual = b;
  }
  mapa.on('baselayerchange', e => { baseActual = e.layer; document.getElementById('mapa').classList.toggle('sat', e.layer === BASES.satelite); });
  mapa.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  mapa.setView(VISTAS.ciudad.centro, VISTAS.ciudad.zoom);
  ponerBase('argenmap');

  function centrado(latlng, zoom) {
    if (esCelular()) return L.latLng(latlng);
    const panel = raiz.querySelector('.panel');
    const p = mapa.project(latlng, zoom).subtract([(panel.offsetWidth + 18) / 2, 0]);
    return mapa.unproject(p, zoom);
  }
  function volar(latlng, zoom, dur) {
    const c = centrado(latlng, zoom);
    if (reducido) mapa.setView(c, zoom, { animate: false });
    else mapa.flyTo(c, zoom, { duration: dur || 1.3 });
  }

  async function traer(archivo, opcional) {
    for (const dir of ['datos/']) {
      try {
        const r = await fetch(dir + archivo, { cache: 'no-cache' });
        if (r.ok) {
          return await r.json();
        }
      } catch (e) { }
    }
    if (!opcional) console.warn('No se encontró', archivo);
    return null;
  }

  function popupHtml(cfg, p, titulo) {
    const dir = [String(p.calle || p.direccion || '').trim(), p.altura].filter(Boolean).join(' ') + (p.interseccion ? ' y ' + p.interseccion : '');
    const foto = FOTOS_LUGARES[titulo];
    return (foto ? `<div class="pop-foto"><img src="${esc(foto.src)}" alt="" ${datosZoom(Object.assign({ epigrafe: titulo }, foto))} onerror="this.parentNode.remove()"></div>` : '') +
      `<div class="pop" style="--pc:${colorDe(cfg, p)}"><span class="tipo">${esc(subDe(cfg, p))}</span><b>${esc(titulo)}</b>` +
      (dir.trim() ? `<span class="dir">${esc(dir)}</span>` : '') + '</div>';
  }

  function unirPor(features, campo) {
    const grupos = {};
    const salida = [];
    features.forEach(f => {
      const k = f.properties && f.properties[campo];
      if (k == null) { salida.push(f); return; }
      if (!grupos[k]) { grupos[k] = JSON.parse(JSON.stringify(f)); salida.push(grupos[k]); }
      else if (f.properties.nivel && !String(grupos[k].properties.nivel).includes(f.properties.nivel)) {
        grupos[k].properties.nivel += ' y ' + String(f.properties.nivel).toLowerCase();
      }
    });
    return salida;
  }

  function armarCapa(clave, gj) {
    const cfg = CAPAS[clave];
    const grupo = L.layerGroup();
    items[clave] = [];
    capas[clave] = grupo;
    if (!gj) return;
    aWGS84(gj);

    if (clave === 'limite') {
      L.geoJSON(gj, { interactive: false, style: { color: '#3A5BFF', weight: 3, dashArray: '2 9', lineCap: 'round', fillColor: '#7B2FF7', fillOpacity: 0.05 } }).addTo(grupo);
    } else if (clave === 'colectivos') {
      L.geoJSON(gj, { interactive: false, style: { color: '#FF8A00', weight: 9, opacity: 0.25 } }).addTo(grupo);
      L.geoJSON(gj, { style: { color: '#FF6B00', weight: 4, className: 'ruta-animada' } })
        .bindTooltip(l => 'Línea ' + (l.feature.properties.linea || '') + ' · ' + (l.feature.properties.nombre || ''), { sticky: true })
        .addTo(grupo);
    } else if (clave === 'senderos') {
      L.geoJSON(gj, { style: { color: '#fff', weight: 4, lineCap: 'round', className: 'ruta-animada' } })
        .bindTooltip(l => l.feature.properties.nombre || 'Sendero', { sticky: true }).addTo(grupo);
    } else {
      const feats = cfg.unir ? unirPor(gj.features || [], cfg.unir) : (gj.features || []);
      feats.forEach((f, n) => {
        if (!f.geometry) return;
        const p = f.properties || {};
        const titulo = tituloDe(cfg, p);
        let latlng;
        if (f.geometry.type === 'Point') {
          latlng = L.latLng(f.geometry.coordinates[1], f.geometry.coordinates[0]);
        } else {
          const c = colorDe(cfg, p);
          const poli = L.geoJSON(f, { style: { color: c, weight: 2, fillColor: c, fillOpacity: 0.35 } }).bindPopup(popupHtml(cfg, p, titulo)).addTo(grupo);
          latlng = poli.getBounds().getCenter();
        }
        const tam = cfg.chico ? 26 : 36;
        const m = L.marker(latlng, {
          icon: L.divIcon({ className: '', html: icoHtml(cfg, p, tam, n * 70), iconSize: [tam, tam], iconAnchor: [tam / 2, tam / 2], popupAnchor: [0, -tam / 2] }),
          title: titulo, keyboard: true, riseOnHover: true,
        }).bindPopup(popupHtml(cfg, p, titulo)).addTo(grupo);
        items[clave].push({ titulo, sub: subDe(cfg, p), latlng, marker: m, cfg, p });
      });
    }
  }

  const capaHitos = L.layerGroup();
  const marcadoresHito = [];

  const porLugar = [];
  HITOS.forEach((h, i) => {
    if (h.lat == null) { marcadoresHito[i] = null; return; }
    const g = porLugar.find(ids => L.latLng(HITOS[ids[0]].lat, HITOS[ids[0]].lng).distanceTo([h.lat, h.lng]) < 120);
    if (g) g.push(i); else porLugar.push([i]);
  });
  porLugar.forEach((ids, n) => {
    const h0 = HITOS[ids[0]];
    const mismoLugar = ids.every(i => HITOS[i].lugar === h0.lugar);
    const anios = ids.map(i => HITOS[i].anio).join(' · ');
    const ancho = 20 + anios.length * 6.6;
    const m = L.marker([h0.lat, h0.lng], {
      icon: L.divIcon({ className: '', html: `<span class="mk hito" style="--d:${n * 90}ms">${esc(anios)}</span>`, iconSize: [ancho, 26], iconAnchor: [ancho / 2, 13], popupAnchor: [0, -12] }),
      title: h0.lugar || anios, keyboard: true, riseOnHover: true,
    }).bindPopup(`<div class="pop" style="--pc:#FF5A36">${mismoLugar ? `<span class="tipo">${esc(h0.lugar || '')}</span>` : ''}` +
      ids.map(i => `<b>${esc(HITOS[i].anio)}</b> ${esc(HITOS[i].titulo)}` + (mismoLugar ? '' : `<br><small>${esc(HITOS[i].lugar || '')}</small>`)).join('<br>') + '</div>');
    m.on('click', () => marcarHito(ids[0]));
    ids.forEach(i => { marcadoresHito[i] = m; });
    m.addTo(capaHitos);
  });

  const ul = raiz.querySelector('.recorrido');
  const gradDe = P => `linear-gradient(135deg, ${P.colores[0]}, ${P.colores[1]})`;
  ul.innerHTML = '<span class="via"></span><span class="avance"></span>' +
    `<span class="bondi" aria-hidden="true"><svg viewBox="0 0 34 24"><rect x="1" y="2" width="32" height="17" rx="5" fill="#FFB000"/><rect x="4" y="5" width="7" height="6" rx="1.5" fill="#0d1526" opacity=".75"/><rect x="13" y="5" width="7" height="6" rx="1.5" fill="#0d1526" opacity=".75"/><rect x="22" y="5" width="8" height="6" rx="1.5" fill="#0d1526" opacity=".75"/><rect x="1" y="13" width="32" height="2" fill="#FF6B00"/><circle cx="9" cy="20" r="3" fill="#0d1526" stroke="#fff" stroke-width="1.5"/><circle cx="25" cy="20" r="3" fill="#0d1526" stroke="#fff" stroke-width="1.5"/></svg></span>` +
    PARADAS.map((p, i) =>
      `<li style="--g:${gradDe(p)};--sombra-p:${p.colores[1]}"><button type="button" data-i="${i}" aria-label="Parada ${i + 1}: ${esc(p.titulo)}"><span class="punto">${i + 1}</span><span class="rotulo">${esc(p.corto)}</span></button></li>`).join('');
  ul.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) irA(+b.dataset.i); });

  function moverBondi(hasta) {
    const lis = ul.querySelectorAll('li');
    const cx = li => li.offsetLeft + li.offsetWidth / 2;
    const a = cx(lis[0]), z = cx(lis[lis.length - 1]), b = cx(lis[hasta]);
    ul.querySelector('.via').style.cssText = `left:${a}px;width:${z - a}px`;
    const av = ul.querySelector('.avance');
    av.style.left = a + 'px'; av.style.width = (b - a) + 'px';
    ul.style.setProperty('--ancho-via', (z - a) + 'px');
    const bondi = ul.querySelector('.bondi');
    bondi.style.left = b + 'px';
    bondi.classList.remove('andando'); void bondi.offsetWidth; bondi.classList.add('andando');
  }

  const panel = raiz.querySelector('.panel');
  const $ = s => panel.querySelector(s);
  $('.ant').addEventListener('click', () => irA(actual - 1));
  $('.sig').addEventListener('click', () => (actual === PARADAS.length - 1 ? explorar(true) : irA(actual + 1)));
  document.addEventListener('keydown', e => {
    if (lupa || raiz.classList.contains('explorar') || /input|textarea/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') irA(actual + 1);
    if (e.key === 'ArrowLeft') irA(actual - 1);
  });

  function fuentesHtml(claves) {
    const us = [...new Set(claves)].filter(k => FUENTES[k]);
    if (!us.length) return '';
    return '<div class="fuentes">Fuentes: ' + us.map(k => `<a href="${FUENTES[k].url}" target="_blank" rel="noopener">${esc(FUENTES[k].txt)}</a>`).join(' · ') + '</div>';
  }

  function listaHtml(claves, conTitulos, fotosListas) {
    const bloques = claves.map(c => {
      const filas = (items[c] || []).map((it, j) =>
        `<li><button type="button" data-c="${c}" data-j="${j}">${icoHtml(it.cfg, it.p, 34)}<span><b>${esc(it.titulo)}</b><small>${esc(it.sub)}</small></span></button></li>`);
      if (!filas.length) return '';
      return (conTitulos ? `<div class="lista-titulo">${esc(CAPAS[c].nombre)}</div>` : '') + `<ul class="lista">${filas.join('')}</ul>` +
        galeriaHtml((fotosListas || {})[c], 'tras-lista');
    });
    return bloques.join('');
  }

  let timersGaleria = [];
  const datosZoom = f => `data-zoom="${esc(f.src)}" data-epi="${esc(f.epigrafe || '')}" data-cred="${esc(f.credito || '')}" data-credurl="${esc(f.creditoUrl || '')}"`;
  const creditoHtml = f => (f.credito ? (f.creditoUrl ? `<small><a href="${esc(f.creditoUrl)}" target="_blank" rel="noopener">${esc(f.credito)}</a></small>` : `<small>${esc(f.credito)}</small>`) : '');
  function galeriaHtml(fotos, clase) {
    if (!fotos || !fotos.length) return '';
    const prop = fotos[0].proporcion ? ` style="aspect-ratio:${esc(fotos[0].proporcion)}"` : '';
    return `<div class="galeria${clase ? ' ' + clase : ''}"${prop}>` + fotos.map((f, k) =>
      `<figure class="foto${k === 0 ? ' on' : ''}"><img src="${esc(f.src)}" alt="${esc(f.epigrafe || '')}" data-src="${esc(f.src)}" ${datosZoom(f)}>` +
      (f.epigrafe || f.credito ? `<figcaption>${esc(f.epigrafe || '')}${creditoHtml(f)}</figcaption>` : '') +
      `<span class="lupa-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></span></figure>`).join('') +
      (fotos.length > 1 ? '<div class="puntos">' + fotos.map((f, k) => `<button type="button" data-foto="${k}" class="${k === 0 ? 'on' : ''}" aria-label="Foto ${k + 1}"></button>`).join('') + '</div>' : '') +
      '</div>';
  }
  function activarGaleria(cont) {
    timersGaleria.forEach(clearInterval); timersGaleria = [];
    cont.querySelectorAll('.galeria').forEach(g => {
      g.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
        const fig = img.parentNode;
        fig.innerHTML = `<div class="pendiente">${svg('camara', 1.8)}<span>Foto pendiente</span><code>${esc(img.dataset.src)}</code></div>`;
      }, { once: true }));
      const figs = g.querySelectorAll('.foto'), puntos = g.querySelectorAll('.puntos button');
      if (figs.length < 2) return;
      let k = 0;
      const ver = n => { k = n; figs.forEach((f, i) => f.classList.toggle('on', i === k)); puntos.forEach((p, i) => p.classList.toggle('on', i === k)); };
      puntos.forEach((p, i) => p.addEventListener('click', e => { e.stopPropagation(); ver(i); }));
      if (!reducido) timersGaleria.push(setInterval(() => ver((k + 1) % figs.length), 5500));
    });
  }

  let lupa = null, focoPrevio = null;
  function abrirFoto(img) {
    cerrarFoto();
    focoPrevio = document.activeElement;
    const d = img.dataset;
    lupa = document.createElement('div');
    lupa.className = 'lupa';
    lupa.setAttribute('role', 'dialog');
    lupa.setAttribute('aria-modal', 'true');
    lupa.setAttribute('aria-label', d.epi || 'Foto ampliada');
    lupa.innerHTML = `<button type="button" class="lupa-cerrar" aria-label="Cerrar">×</button>
      <figure><img src="${esc(d.zoom)}" alt="${esc(d.epi)}">
      ${d.epi || d.cred ? `<figcaption>${esc(d.epi)}${creditoHtml({ credito: d.cred, creditoUrl: d.credurl })}</figcaption>` : ''}</figure>`;
    lupa.addEventListener('click', e => { if (!e.target.closest('a, img')) cerrarFoto(); });
    raiz.appendChild(lupa);
    lupa.querySelector('.lupa-cerrar').focus();
  }
  function cerrarFoto() {
    if (!lupa) return;
    lupa.remove(); lupa = null;
    if (focoPrevio && focoPrevio.focus) focoPrevio.focus();
  }
  raiz.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const img = e.target.closest('figure')?.querySelector('img[data-zoom]') || (e.target.matches('img[data-zoom]') ? e.target : null);
    if (img && !e.target.closest('.lupa')) { e.stopPropagation(); abrirFoto(img); }
  }, true);
  document.addEventListener('keydown', e => { if (lupa && e.key === 'Escape') cerrarFoto(); });

  function contar(el, hasta, dec, sufijo) {
    const ini = performance.now(), dur = reducido ? 1 : 1300;
    const fmt = v => v.toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (sufijo || '');
    (function paso(t) {
      const x = Math.min(1, (t - ini) / dur), e = 1 - Math.pow(1 - x, 3);
      el.textContent = fmt(hasta * e);
      if (x < 1) requestAnimationFrame(paso);
    })(ini);
  }
  function numerosHtml() {
    if (!censo) return '<p>Cargando datos del censo…</p>';
    const c = censo;
    const tot = o => Object.values(o).reduce((a, b) => a + b, 0);
    const ta = tot(c.edad.astra), tc = tot(c.edad.ciudad);
    const max = Math.max(...Object.keys(c.edad.astra).map(k => Math.max(c.edad.astra[k] / ta, c.edad.ciudad[k] / tc)));
    const pf = x => (100 * x).toLocaleString('es-AR', { maximumFractionDigits: 1 });
    const barras = Object.keys(c.edad.astra).map(k => {
      const a = c.edad.astra[k] / ta, b = c.edad.ciudad[k] / tc;
      return `<div class="barra-grupo"><span class="g">${esc(k)}</span>
        <div class="barra" data-w="${76 * a / max}" style="background:linear-gradient(90deg,#00A3A3,#3A5BFF)"><em>${pf(a)}%</em></div>
        <div class="barra" data-w="${76 * b / max}" style="background:#c5cbe0"><em>${pf(b)}%</em></div></div>`;
    }).join('');
    const nac = [['Chubut', c.nacidos_chubut, '#3A5BFF'], ['Otra provincia', c.nacidos_otra_provincia, '#E83F8C'], ['Otro país', c.nacidos_otro_pais, '#FFB000']];
    const tn = nac.reduce((a, x) => a + x[1], 0), R = 40, C = 2 * Math.PI * R;
    let acum = 0;
    const arcos = nac.map(([, v, col]) => {
      const largo = C * v / tn;
      const s = `<circle r="${R}" cx="55" cy="55" stroke="${col}" stroke-dasharray="0 ${C}" data-d="${largo} ${C - largo}" stroke-dashoffset="${-acum}"/>`;
      acum += largo; return s;
    }).join('');
    const mujeres = 100 * c.mujeres / (c.mujeres + c.varones);
    return `<div class="cifras">
        <div class="cifra" style="--fc:linear-gradient(135deg,#3A5BFF,#7B2FF7)"><div class="v" data-n="${c.poblacion}">0</div><div class="e">habitantes</div></div>
        <div class="cifra" style="--fc:linear-gradient(135deg,#E83F8C,#FF7A45)"><div class="v" data-n="${c.viviendas}">0</div><div class="e">viviendas</div></div>
        <div class="cifra" style="--fc:linear-gradient(135deg,#FF5A36,#FFB020)"><div class="v" data-n="${mujeres}" data-dec="1" data-suf="%">0</div><div class="e">son mujeres</div></div>
        <div class="cifra" style="--fc:linear-gradient(135deg,#7B2FF7,#E83F8C)"><div class="v" data-n="${c.hogares}">0</div><div class="e">hogares</div></div>
        <div class="cifra ancha" style="--fc:linear-gradient(135deg,#12A150,#A3C93A)"><div class="v" data-n="${c.verde_m2_hab}" data-dec="1" data-suf=" m²">0</div>
          <div class="e">de espacio verde por habitante, en ${c.espacios_verdes} plazas y espacios. ¡Ocho veces el promedio de la ciudad (${c.verde_m2_hab_ciudad.toLocaleString('es-AR')} m²)!</div></div>
      </div>
      <div class="bloque"><h3>¿Dónde nacieron?</h3>
        <div class="dona-fila"><svg class="dona" viewBox="0 0 110 110">${arcos}</svg>
          <div class="leyenda" style="flex-direction:column;margin:0">${nac.map(([n, v, col]) => `<span><i style="background:${col}"></i>${esc(n)}: <b>${pf(v / tn)}%</b></span>`).join('')}</div></div></div>
      <div class="bloque"><h3>Población por edad</h3>
        <div class="leyenda"><span><i style="background:linear-gradient(90deg,#00A3A3,#3A5BFF)"></i>Astra</span><span><i style="background:#c5cbe0"></i>Comodoro Rivadavia</span></div>
        ${barras}</div>
      <p class="fuente-mini">Fuente: INDEC, Censo Nacional de Población, Hogares y Viviendas 2022. Población y viviendas por barrio (datos.comodoro.gov.ar); edad, sexo, hogares y lugar de nacimiento por radio censal (IDE Comodoro).</p>`;
  }
  function animarNumeros(cont) {
    cont.querySelectorAll('[data-n]').forEach(el => contar(el, +el.dataset.n, +(el.dataset.dec || 0), el.dataset.suf));
    setTimeout(() => {
      cont.querySelectorAll('.barra[data-w]').forEach(b => { b.style.width = b.dataset.w + '%'; });
      cont.querySelectorAll('.dona circle[data-d]').forEach(c => c.setAttribute('stroke-dasharray', c.dataset.d));
    }, 250);
  }

  function confeti() {
    if (reducido) return;
    const cols = ['#3A5BFF', '#7B2FF7', '#E83F8C', '#FF5A36', '#FFB000', '#12A150', '#00A3A3'];
    const caja = document.createElement('div');
    caja.className = 'confeti';
    let h = '';
    for (let i = 0; i < 90; i++) {
      h += `<i style="left:${Math.random() * 100}%;background:${cols[i % cols.length]};--t:${2.4 + Math.random() * 2}s;--d:${Math.random() * .8}s;--x:${(Math.random() - .5) * 220}px;--r:${(Math.random() - .5) * 1440}deg;${Math.random() < .3 ? 'border-radius:50%;width:9px;height:9px;' : ''}"></i>`;
    }
    caja.innerHTML = h;
    raiz.appendChild(caja);
    setTimeout(() => caja.remove(), 5500);
  }

  function quitarResalte() { if (resaltado) { resaltado.classList.remove('resalta'); resaltado = null; } }
  function resaltar(marker) {
    quitarResalte();
    const el = marker.getElement && marker.getElement();
    if (el) { el.classList.add('resalta'); resaltado = el; }
  }

  function irA(i, primera) {
    if (i < 0 || i >= PARADAS.length) return;
    if (raiz.classList.contains('explorar')) explorar(false);
    actual = i;
    const P = PARADAS[i];
    document.documentElement.style.setProperty('--c1', P.colores[0]);
    document.documentElement.style.setProperty('--c2', P.colores[1]);

    ul.querySelectorAll('li').forEach((li, k) => { li.className = k < i ? 'hecho' : k === i ? 'actual' : ''; });
    moverBondi(i);

    const heroe = $('.heroe');
    heroe.classList.remove('entra'); void heroe.offsetWidth; heroe.classList.add('entra');
    $('.num').textContent = `Parada ${i + 1} de ${PARADAS.length}`;
    $('.numero').textContent = String(i + 1).padStart(2, '0');
    $('h2').textContent = P.titulo;
    $('.bajada').textContent = P.bajada || '';

    let cuerpo = galeriaHtml(P.fotos) + (P.html || '');
    if (P.tipo === 'historia') {
      cuerpo += '<ol class="tiempo">' + HITOS.map((h, k) =>
        `<li data-k="${k}"><button type="button" data-h="${k}"><span class="anio${h.lat == null ? ' sin-mapa' : ''}">${esc(h.anio)}</span><span><b>${esc(h.titulo)}</b><span class="t">${esc(h.texto)}</span></span></button>` +
        (h.imagen ? `<figure class="hito-img"><img src="${esc(h.imagen.src)}" alt="${esc(h.imagen.epigrafe || h.titulo)}" loading="lazy" ${datosZoom(h.imagen)} onerror="this.parentNode.remove()">${h.imagen.epigrafe || h.imagen.credito ? `<figcaption>${esc(h.imagen.epigrafe || '')}${creditoHtml(h.imagen)}</figcaption>` : ''}</figure>` : '') +
        '</li>').join('') + '</ol>';
      cuerpo += fuentesHtml(HITOS.map(h => h.fuente));
    } else if (P.tipo === 'lugares') {
      cuerpo += listaHtml(P.capas.filter(c => c !== 'verdes').concat('verdes'), true, P.fotosListas);
    } else if (P.tipo === 'llegar') {
      const pa = items.paradas || [];
      if (pa.length) cuerpo += `<p>En el barrio hay <b>${pa.length} paradas</b>; ${pa.filter(x => x.p.refugio === 'Si').length} tienen refugio.</p>`;
      cuerpo += listaHtml(['municipal', 'paradas'], true);
    } else if (P.tipo === 'naturaleza') {
      cuerpo += listaHtml(['naturaleza', 'parque', 'clubes'], false) + fuentesHtml(['turismo']);
    } else if (P.tipo === 'numeros') {
      cuerpo += numerosHtml();
    } else if (P.tipo === 'intro') {
      cuerpo += fuentesHtml(['turismo', 'aniv113']);
    }
    cuerpo += galeriaHtml(P.fotosAbajo, 'abajo');
    const txt = $('.panel-txt');
    txt.innerHTML = cuerpo;
    [...txt.children].forEach((el, k) => el.style.setProperty('--i', Math.min(k, 8)));
    txt.classList.remove('entra'); void txt.offsetWidth; txt.classList.add('entra');
    txt.scrollTop = 0;
    activarGaleria(txt);
    if (P.tipo === 'numeros') animarNumeros(txt);
    $('.ant').disabled = i === 0;
    $('.sig').innerHTML = i === PARADAS.length - 1 ? 'Explorar el mapa <span class="flecha">✦</span>' : 'Siguiente <span class="flecha">→</span>';

    quitarResalte();
    Object.entries(capas).forEach(([k, g]) => (P.capas.includes(k) ? g.addTo(mapa) : mapa.removeLayer(g)));
    if (P.tipo === 'historia') capaHitos.addTo(mapa); else mapa.removeLayer(capaHitos);
    ponerBase(P.base);
    mapa.closePopup();

    const v = VISTAS[P.vista];
    const z = v.zoom - (esCelular() ? 0.75 : 0);
    if (primera && P.desde && !reducido) {
      mapa.setView(VISTAS[P.desde].centro, VISTAS[P.desde].zoom, { animate: false });
      confeti();
      setTimeout(() => volar(v.centro, z, 3.2), 700);
    } else {
      volar(v.centro, z);
    }
    try { history.replaceState(null, '', '#parada-' + (i + 1)); } catch (e) { }
  }

  function marcarHito(k) {
    panel.querySelectorAll('.tiempo li').forEach(li => {
      const on = +li.dataset.k === k;
      li.classList.toggle('activo', on);
      const viejo = li.querySelector('.hito-foto');
      if (viejo && !on) viejo.remove();
      const h = HITOS[+li.dataset.k];
      if (on && h.foto && !viejo) {
        li.querySelector('span > span.t').insertAdjacentHTML('afterend',
          `<span class="hito-foto"><img src="${esc(h.foto.src)}" alt="" ${datosZoom(Object.assign({ epigrafe: h.anio + ' · ' + h.titulo }, h.foto))} onerror="this.parentNode.remove()"></span>`);
      }
    });
    const li = panel.querySelector(`.tiempo li[data-k="${k}"]`);
    if (li) li.scrollIntoView({ block: 'nearest', behavior: reducido ? 'auto' : 'smooth' });
  }

  panel.addEventListener('click', e => {
    const h = e.target.closest('button[data-h]');
    if (h) {
      const k = +h.dataset.h, m = marcadoresHito[k];
      marcarHito(k);
      if (m) { volar(m.getLatLng(), 17); mapa.once('moveend', () => { m.openPopup(); resaltar(m); }); }
      return;
    }
    const it = e.target.closest('button[data-c]');
    if (it) {
      const x = items[it.dataset.c][+it.dataset.j];
      volar(x.latlng, 17);
      mapa.once('moveend', () => { x.marker.openPopup(); resaltar(x.marker); });
    }
  });

  let control = null;
  const volver = L.control({ position: 'topleft' });
  volver.onAdd = () => {
    const d = L.DomUtil.create('div');
    d.innerHTML = '<button type="button" class="btn-volver">← Volver al recorrido</button>';
    L.DomEvent.disableClickPropagation(d);
    d.firstChild.addEventListener('click', () => irA(0));
    return d;
  };
  function explorar(si) {
    raiz.classList.toggle('explorar', si);
    if (si) {
      const capasCtl = {};
      Object.keys(CAPAS).forEach(k => { if (capas[k] && capas[k].getLayers().length) { capasCtl[CAPAS[k].nombre] = capas[k]; capas[k].addTo(mapa); } });
      capasCtl['Hitos históricos'] = capaHitos; capaHitos.addTo(mapa);
      ponerBase('satelite');
      control = L.control.layers({ 'Argenmap': BASES.argenmap, 'Argenmap gris': BASES.gris, 'Satélite': BASES.satelite }, capasCtl, { position: 'topright', collapsed: esCelular() }).addTo(mapa);
      volver.addTo(mapa);
      ul.querySelectorAll('li').forEach(li => { li.className = 'hecho'; });
      moverBondi(PARADAS.length - 1);
      document.documentElement.style.setProperty('--c1', '#3A5BFF'); document.documentElement.style.setProperty('--c2', '#E83F8C');
      setTimeout(() => { mapa.invalidateSize(); mapa.flyTo(VISTAS.barrio.centro, 14, { animate: !reducido }); }, 50);
    } else {
      if (control) { mapa.removeControl(control); control = null; }
      mapa.removeControl(volver);
      setTimeout(() => mapa.invalidateSize(), 50);
    }
  }

  (async function () {
    const claves = Object.keys(CAPAS);
    const datos = await Promise.all(claves.map(k => traer(CAPAS[k].archivo, CAPAS[k].opcional)));
    claves.forEach((k, n) => armarCapa(k, datos[n]));
    censo = await traer('censo.json');
    const m = /parada-(\d)/.exec(location.hash);
    irA(m ? Math.min(+m[1], PARADAS.length) - 1 : 0, !m);
  })();

  window.addEventListener('resize', () => { if (actual >= 0) { mapa.invalidateSize(); moverBondi(raiz.classList.contains('explorar') ? PARADAS.length - 1 : actual); } });
})();
