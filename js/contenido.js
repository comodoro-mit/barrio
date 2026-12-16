const CAPAS = {
  limite:     { archivo: 'limite_barrio.geojson',               nombre: 'Límite del barrio' },
  verdes:     { archivo: 'espacios_verdes.geojson',             nombre: 'Plazas y espacios verdes', icono: 'arbol',     color: '#12A150', titulo: 'nombre' },
  vecinal:    { archivo: 'asociacion_vecinal.geojson',          nombre: 'Asociación vecinal',       icono: 'casa',      color: '#3A5BFF', titulo: () => 'Asociación Vecinal Astra' },
  cultura:    { archivo: 'espacios_culturales.geojson',         nombre: 'Cultura',
                icono: p => /museo/i.test(p.tipo) ? 'museo' : /teatro|cine/i.test(p.tipo) ? 'teatro' : 'libro',
                color: p => /museo/i.test(p.tipo) ? '#7B2FF7' : /teatro|cine/i.test(p.tipo) ? '#E83F8C' : '#FF5A36',
                titulo: p => /biblioteca/i.test(p.tipo) ? 'Biblioteca Popular Astra' : String(p.nombre).trim() },
  religiosas: { archivo: 'entidades_religiosas.geojson',        nombre: 'Capilla',                  icono: 'capilla',   color: '#8E5CF0', titulo: p => 'Capilla ' + p.nombre },
  ermitas:    { archivo: 'ermitas.geojson',                     nombre: 'Ermitas',                  icono: 'vela',      color: '#B37FEB', titulo: p => 'Ermita ' + p.nombre, chico: true,
                sub: p => 'Ermita' + (p.creacion ? ' · desde ' + p.creacion.slice(0, 4) : '') },
  educacion:  { archivo: 'establecimientos_educativos.geojson', nombre: 'Escuela',                  icono: 'escuela',   color: '#FFB000', unir: 'cue',
                titulo: p => 'Escuela N° 147 "' + p.nombre + '"', sub: p => 'Nivel ' + String(p.nivel).toLowerCase() },
  salud:      { archivo: 'salud_publica.geojson',               nombre: 'Salud',                    icono: 'salud',     color: '#F03E3E', titulo: p => 'CAPS ' + p.nombre },
  deportes:   { archivo: 'playones_deportivos.geojson',         nombre: 'Playones deportivos',      icono: 'pelota',    color: '#00A3A3',
                titulo: p => 'Playón ' + (/vecinal/i.test(p.obs) ? 'de la Vecinal' : /escuela/i.test(p.obs) ? 'de la Escuela 147' : ''), sub: () => 'Playón deportivo' },
  clubes:     { archivo: 'clubes.geojson',                      nombre: 'Clubes',                   icono: p => /rugby/i.test(p.tipo) ? 'rugby' : 'pelota', color: '#0B8F6A', titulo: 'nombre' },
  parque:     { archivo: 'turismo_hoteleria.geojson',           nombre: 'Parque y camping',         icono: 'carpa',     color: '#5B8C1A', titulo: 'nombre', sub: p => [p.tipo, p.calle].filter(Boolean).join(' · ') },
  municipal:  { archivo: 'dependencias_municipales.geojson',    nombre: 'Dependencias municipales', icono: 'escudo',    color: '#134768',
                titulo: p => p.sector ? p.sector.charAt(0).toUpperCase() + p.sector.slice(1) : 'Dependencia municipal', sub: p => p.secretaria || '' },
  colectivos: { archivo: 'colectivos.geojson',                  nombre: 'Recorrido del colectivo' },
  paradas:    { archivo: 'paradas.geojson',                     nombre: 'Paradas de colectivo',     icono: 'colectivo', color: '#FF8A00', titulo: 'nombre_parada', chico: true,
                sub: p => p.refugio === 'Si' ? 'Con refugio' : 'Sin refugio' },
  naturaleza: { archivo: 'naturaleza.geojson',                  nombre: 'Senderos y paisajes',      icono: 'montana',   color: '#3E9B2F', titulo: 'nombre' },

};

const VISTAS = {
  ciudad:  { centro: [-45.835, -67.50], zoom: 11 },
  casco:   { centro: [-45.7318, -67.4895], zoom: 15 },
  historia: { centro: [-45.7326, -67.4831], zoom: 15 },
  acceso:  { centro: [-45.795, -67.49], zoom: 11.25 },
  cerros:  { centro: [-45.7200, -67.5010], zoom: 13.5 },
  barrio:  { centro: [-45.7322, -67.4920], zoom: 14.75 },
};

const FOTOS_LUGARES = {

};

const HITOS = [
  { anio: '1912', titulo: 'Nace Astra',
    texto: 'El 12 de diciembre nace Marta Egle, la primera persona nacida en el lugar. Esa fecha se toma como fundación del barrio.',
    lat: -45.733846, lng: -67.490874, lugar: 'Plaza San Martín', fuente: 'turismo' },
  { anio: '1916', titulo: 'Llega el petróleo',
    texto: 'Comienza la actividad petrolera. En su mejor momento Astra llegó a tener 1.500 obreros, llegados de distintas partes del mundo: alemanes, españoles y austríacos, entre otros.',
    fuente: 'turismo' },
  { anio: '1918', titulo: 'Ladrillos de ostras',
    texto: 'Empieza a funcionar una fábrica de ladrillos que usaba ostras marinas como materia prima. Con esos ladrillos se levantaron muchos de los edificios que siguen en pie.',
    lat: -45.736685, lng: -67.476035, lugar: 'Ex fábrica de ladrillos (ubicación aproximada)', fuente: 'turismo',
    imagen: { src: 'img/8-fabrica.jpg', epigrafe: 'La fábrica de ladrillos de Astra' } },
  { anio: 's. XX', titulo: 'Parada del tren',
    texto: 'Astra fue una parada clave del ferrocarril Comodoro Rivadavia – Colonia Sarmiento. La ex estación todavía se puede visitar.',
    fuente: 'turismo' },
  { anio: 's. XX', titulo: 'La usina eléctrica',
    texto: 'La antigua usina eléctrica es otro de los edificios emblemáticos levantados con los ladrillos de ostras.',
    lat: -45.7369204, lng: -67.4752977, lugar: 'Usina Astra', fuente: 'turismo' },
  { anio: '1922', titulo: 'La Escuela N° 147',
    texto: 'Se construye la escuela del barrio, uno de los edificios emblemáticos hechos con los ladrillos locales.',
    lat: -45.728272, lng: -67.484099, lugar: 'Escuela N° 147', fuente: 'turismo' },
  { anio: '1924', titulo: 'Se abre el Cine Teatro',
    texto: 'En septiembre se funda el Cine Teatro de Astra, cuando el campamento petrolero empezaba a crecer.',
    lat: -45.731366, lng: -67.489692, lugar: 'Cine Teatro de Astra', fuente: 'centenario',

  },
  { anio: '1985', titulo: 'La ermita de Fátima',
    texto: 'Se levanta la ermita de la Virgen de Fátima, frente a la plaza San Martín.',
    lat: -45.733675, lng: -67.490795, lugar: 'Ermita Virgen de Fátima', fuente: 'ide' },
  { anio: '2014', titulo: 'Patrimonio de la ciudad',
    texto: 'Astra es declarado patrimonio histórico y cultural de Comodoro Rivadavia.',
    fuente: 'aniv113' },
  { anio: '2016', titulo: 'El cine, bien patrimonial',
    texto: 'La Ordenanza 12.087/16 declara al Cine Teatro Bien Patrimonial de la ciudad.',
    lat: -45.731366, lng: -67.489692, lugar: 'Cine Teatro de Astra', fuente: 'centenario' },
  { anio: '2024', titulo: '100 años de cine y teatro',
    texto: 'El Cine Teatro celebra su centenario con la comunidad, colectividades y ballet folclórico.',
    lat: -45.731366, lng: -67.489692, lugar: 'Cine Teatro de Astra', fuente: 'centenario' },
  { anio: '2026', titulo: '¡114 años!',
    texto: 'El sábado 12 de diciembre el barrio festejó su 114° aniversario con un acto en la plaza San Martín.',
    lat: -45.733846, lng: -67.490874, lugar: 'Plaza San Martín', fuente: 'aniv114' },
];

const PARADAS = [
  {
    id: 'llegada', corto: 'Llegada', titulo: 'Llegamos a Astra', colores: ['#3A5BFF', '#7B2FF7'], tipo: 'intro',
    vista: 'casco', desde: 'ciudad', base: 'argenmap', capas: ['limite', 'vecinal', 'cultura', 'religiosas'],
    bajada: '114 años de historia a 20 km del centro',
    fotos: [{ src: 'img/1-llegada.jpg', epigrafe: 'Vista del barrio' }],
    html: `<p>Astra está en el norte de Comodoro Rivadavia, a unos 20 kilómetros del centro. Nació como un campamento petrolero y todavía conserva la fisonomía de aquel antiguo pueblo: calles tranquilas, edificios de ladrillo y una comunidad con mucho sentido de pertenencia.</p>
           <p>Te proponemos recorrerlo en <b>6 paradas</b>. Usá las flechas o tocá las paradas de arriba.</p>`,
  },
  {
    id: 'historia', corto: 'Historia', titulo: 'Un poco de historia', colores: ['#FF5A36', '#FFB020'], tipo: 'historia',
    vista: 'historia', base: 'argenmap', capas: ['limite'],
    bajada: 'De campamento petrolero a patrimonio de la ciudad',
    fotos: [{ src: 'img/2-historia.jpg', epigrafe: 'Foto de archivo' }],
    html: `<p>Tocá cada fecha para verla en el mapa.</p>`,
  },
  {
    id: 'lugares', corto: 'Lugares', titulo: 'El corazón del barrio', colores: ['#E83F8C', '#FF7A45'], tipo: 'lugares',
    vista: 'barrio', base: 'argenmap', capas: ['verdes', 'vecinal', 'cultura', 'religiosas', 'ermitas', 'educacion', 'salud', 'deportes', 'clubes'],
    fotosListas: { clubes: [{ src: 'img/7-crc.jpg', epigrafe: 'Cancha del Comodoro Rugby Club' }] },
    bajada: 'Las instituciones que sostienen la vida del barrio',
    fotos: [{ src: 'img/3-lugares.jpg', epigrafe: 'Cine Teatro de Astra' }],
    html: `<p>El club, la biblioteca y la vecinal son el centro de la vida comunitaria. Tocá cada lugar para ubicarlo.</p>`,
  },
  {
    id: 'llegar', corto: 'Cómo llegar', titulo: 'Cómo llegar', colores: ['#FFB000', '#FF6B00'], tipo: 'llegar',
    vista: 'acceso', base: 'argenmap', capas: ['limite', 'colectivos', 'paradas', 'municipal'],
    bajada: 'Por Ruta Nacional 3, hacia el norte',
    html: `<p>Desde el centro se llega por la Ruta Nacional 3 rumbo al norte. En colectivo, la <b>línea 11 "Astra"</b> une el barrio con la Terminal del Puerto.</p>
           <p class="nota-pendiente">Confirmar la línea vigente: el dataset de recorridos 2026 no incluye la línea 11; el trazado que se ve es el de 2019.</p>`,
  },
  {
    id: 'naturaleza', corto: 'Caminar', titulo: 'Salir a caminar', colores: ['#12A150', '#A3C93A'], tipo: 'naturaleza',
    vista: 'cerros', base: 'satelite', capas: ['limite', 'naturaleza', 'senderos', 'clubes', 'parque'],
    bajada: 'Cerros, cañadones y estepa a un paso',
    fotos: [{ src: 'img/5-senderos.jpg', epigrafe: 'Cañadones cerca de Astra', proporcion: '1 / 1',
              credito: 'Foto: @mauroesains', creditoUrl: 'https://www.instagram.com/mauroesains/' }],
    fotosAbajo: [{ src: 'img/6-senderos.jpg', epigrafe: 'Atardecer en el Pan de Azúcar', proporcion: '1 / 1',
              credito: 'Foto: @mauroesains', creditoUrl: 'https://www.instagram.com/mauroesains/' }],
    html: `<p>Alrededor del barrio hay senderos con vistas a la estepa y los cañadones. El <b>Trekking de la Luna Llena</b> de Comodoro Turismo sale del Comodoro Rugby Club y pasa por el Pan Dulce y la Ciénaga.</p>
           <p>Sobre la Ruta Provincial 26 está el <b>Parque Obreros Astra</b>, con vegetación nativa (coirones, calafate, quilimbay), mallines, árboles y espacio para acampar.</p>
           <p class="consejo">Llevá agua y abrigo, consultá el pronóstico de viento y avisá a alguien por dónde vas a caminar.</p>`,
  },
  {
    id: 'numeros', corto: 'En números', titulo: 'Astra en números', colores: ['#00A3A3', '#3A5BFF'], tipo: 'numeros',
    vista: 'barrio', base: 'argenmap', capas: ['limite', 'verdes'],
    bajada: 'Lo que cuenta el Censo 2022',
    html: '',
  },
];

const FUENTES = {
  turismo:    { txt: 'Comodoro Turismo, "Astra: historia y patrimonio petrolero"', url: 'https://comodoroturismo.gob.ar/lista/astra/' },
  centenario: { txt: 'Municipalidad de Comodoro Rivadavia, 08/09/2024', url: 'https://www.comodoro.gov.ar/2024/09/08/othar-acompano-los-festejos-por-el-centenario-del-cine-teatro-de-astra/' },
  aniv113:    { txt: 'Municipalidad de Comodoro Rivadavia, 12/12/2025', url: 'https://www.comodoro.gov.ar/2025/12/12/astra-celebro-su-113-aniversario/' },
  aniv114:    { txt: 'Municipalidad de Comodoro Rivadavia, 12/12/2026', url: 'https://www.comodoro.gov.ar/2026/12/12/othar-encabezo-los-festejos-por-el-114-aniversario-de-barrio-astra/' },
  ide:        { txt: 'IDE Comodoro, Ermitas y santuarios', url: 'https://idecomodoro.pages.dev/datasets.html' },
};

const CREDITOS = 'Datos: IDE Comodoro y Portal de Datos Abiertos (CC BY 4.0) · INDEC, Censo 2022 · Comodoro Turismo. Procesamiento: Modernización e Investigación Territorial';
