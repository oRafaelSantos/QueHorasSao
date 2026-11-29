(() => {
  'use strict';

  const STORAGE_KEY = 'que_horas_sao_cities_v1';
  const THEME_STORAGE_KEY = 'que_horas_sao_theme_v1';
  const BRASILIA_TZ = 'America/Sao_Paulo';
  const MAX_SAVED_CITIES = 30;
  const MAX_SEARCH_LENGTH = 60;

  const THEME_META_COLORS = {
    light: '#F5F1E8',
    dark: '#191916'
  };

  function loadSavedTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' || saved === 'light' ? saved : 'light';
    } catch {
      return 'light';
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Falha silenciosa caso o armazenamento esteja indisponível
    }
  }

  function applyTheme(theme) {
    const validTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', validTheme);

    const metaThemeEl = document.querySelector('meta[name="theme-color"]');
    if (metaThemeEl) {
      metaThemeEl.setAttribute('content', THEME_META_COLORS[validTheme]);
    }

    const toggleBtn = document.getElementById('theme-toggle-btn');
    if (toggleBtn) {
      const isDark = validTheme === 'dark';
      const label = isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro';
      toggleBtn.setAttribute('aria-label', label);
      toggleBtn.setAttribute('title', label);
      toggleBtn.setAttribute('aria-pressed', String(isDark));
    }
  }

  let currentTheme = loadSavedTheme();
  applyTheme(currentTheme);

  const DEFAULT_CITY_IDS = [
    'london',
    'new-york',
    'tokyo',
    'paris',
    'sydney'
  ];

  // Catálogo curado de cidades com fusos IANA oficiais
  const CITIES_CATALOG = [
    // Padrão inicial
    { id: 'london', name: 'Londres', country: 'Reino Unido', timeZone: 'Europe/London', keywords: 'london uk inglaterra' },
    { id: 'new-york', name: 'Nova York', country: 'Estados Unidos', timeZone: 'America/New_York', keywords: 'new york nyc eua usa' },
    { id: 'tokyo', name: 'Tóquio', country: 'Japão', timeZone: 'Asia/Tokyo', keywords: 'tokyo japan' },
    { id: 'paris', name: 'Paris', country: 'França', timeZone: 'Europe/Paris', keywords: 'france' },
    { id: 'sydney', name: 'Sydney', country: 'Austrália', timeZone: 'Australia/Sydney', keywords: 'australia' },

    // Brasil (outros fusos)
    { id: 'manaus', name: 'Manaus', country: 'Brasil (AM)', timeZone: 'America/Manaus', keywords: 'amazonas brasil' },
    { id: 'cuiaba', name: 'Cuiabá', country: 'Brasil (MT)', timeZone: 'America/Cuiaba', keywords: 'mato grosso brasil' },
    { id: 'rio-branco', name: 'Rio Branco', country: 'Brasil (AC)', timeZone: 'America/Rio_Branco', keywords: 'acre brasil' },
    { id: 'noronha', name: 'Fernando de Noronha', country: 'Brasil (PE)', timeZone: 'America/Noronha', keywords: 'pernambuco brasil' },

    // Américas
    { id: 'buenos-aires', name: 'Buenos Aires', country: 'Argentina', timeZone: 'America/Argentina/Buenos_Aires', keywords: 'argentina' },
    { id: 'santiago', name: 'Santiago', country: 'Chile', timeZone: 'America/Santiago', keywords: 'chile' },
    { id: 'montevideo', name: 'Montevidéu', country: 'Uruguai', timeZone: 'America/Montevideo', keywords: 'montevideo uruguay' },
    { id: 'asuncion', name: 'Assunção', country: 'Paraguai', timeZone: 'America/Asuncion', keywords: 'asuncion paraguay' },
    { id: 'la-paz', name: 'La Paz', country: 'Bolívia', timeZone: 'America/La_Paz', keywords: 'bolivia' },
    { id: 'lima', name: 'Lima', country: 'Peru', timeZone: 'America/Lima', keywords: 'peru' },
    { id: 'bogota', name: 'Bogotá', country: 'Colômbia', timeZone: 'America/Bogota', keywords: 'colombia' },
    { id: 'caracas', name: 'Caracas', country: 'Venezuela', timeZone: 'America/Caracas', keywords: 'venezuela' },
    { id: 'mexico-city', name: 'Cidade do México', country: 'México', timeZone: 'America/Mexico_City', keywords: 'mexico cdmx' },
    { id: 'miami', name: 'Miami', country: 'Estados Unidos', timeZone: 'America/New_York', keywords: 'florida eua usa' },
    { id: 'chicago', name: 'Chicago', country: 'Estados Unidos', timeZone: 'America/Chicago', keywords: 'illinois eua usa' },
    { id: 'denver', name: 'Denver', country: 'Estados Unidos', timeZone: 'America/Denver', keywords: 'colorado eua usa' },
    { id: 'los-angeles', name: 'Los Angeles', country: 'Estados Unidos', timeZone: 'America/Los_Angeles', keywords: 'california la eua usa' },
    { id: 'anchorage', name: 'Anchorage', country: 'Estados Unidos', timeZone: 'America/Anchorage', keywords: 'alasca alaska eua' },
    { id: 'honolulu', name: 'Honolulu', country: 'Estados Unidos', timeZone: 'Pacific/Honolulu', keywords: 'havai hawaii eua' },
    { id: 'toronto', name: 'Toronto', country: 'Canadá', timeZone: 'America/Toronto', keywords: 'canada' },
    { id: 'vancouver', name: 'Vancouver', country: 'Canadá', timeZone: 'America/Vancouver', keywords: 'canada' },
    { id: 'st-johns', name: 'St. John’s', country: 'Canadá', timeZone: 'America/St_Johns', keywords: 'newfoundland terra nova canada' },

    // Europa
    { id: 'lisbon', name: 'Lisboa', country: 'Portugal', timeZone: 'Europe/Lisbon', keywords: 'lisbon portugal' },
    { id: 'madrid', name: 'Madri', country: 'Espanha', timeZone: 'Europe/Madrid', keywords: 'madrid spain espanha' },
    { id: 'barcelona', name: 'Barcelona', country: 'Espanha', timeZone: 'Europe/Madrid', keywords: 'spain espanha' },
    { id: 'rome', name: 'Roma', country: 'Itália', timeZone: 'Europe/Rome', keywords: 'rome italy italia' },
    { id: 'berlin', name: 'Berlim', country: 'Alemanha', timeZone: 'Europe/Berlin', keywords: 'berlin germany alemanha' },
    { id: 'amsterdam', name: 'Amsterdã', country: 'Países Baixos', timeZone: 'Europe/Amsterdam', keywords: 'holanda netherlands' },
    { id: 'brussels', name: 'Bruxelas', country: 'Bélgica', timeZone: 'Europe/Brussels', keywords: 'brussels belgium belgica' },
    { id: 'zurich', name: 'Zurique', country: 'Suíça', timeZone: 'Europe/Zurich', keywords: 'switzerland suica' },
    { id: 'vienna', name: 'Viena', country: 'Áustria', timeZone: 'Europe/Vienna', keywords: 'vienna austria' },
    { id: 'dublin', name: 'Dublin', country: 'Irlanda', timeZone: 'Europe/Dublin', keywords: 'ireland irlanda' },
    { id: 'stockholm', name: 'Estocolmo', country: 'Suécia', timeZone: 'Europe/Stockholm', keywords: 'stockholm sweden suecia' },
    { id: 'warsaw', name: 'Varsóvia', country: 'Polônia', timeZone: 'Europe/Warsaw', keywords: 'warsaw poland polonia' },
    { id: 'athens', name: 'Atenas', country: 'Grécia', timeZone: 'Europe/Athens', keywords: 'athens greece grecia' },
    { id: 'istanbul', name: 'Istambul', country: 'Turquia', timeZone: 'Europe/Istanbul', keywords: 'turkey turquia' },
    { id: 'moscow', name: 'Moscou', country: 'Rússia', timeZone: 'Europe/Moscow', keywords: 'moscow russia' },
    { id: 'reykjavik', name: 'Reykjavik', country: 'Islândia', timeZone: 'Atlantic/Reykjavik', keywords: 'iceland islandia' },

    // Ásia
    { id: 'dubai', name: 'Dubai', country: 'Emirados Árabes Unidos', timeZone: 'Asia/Dubai', keywords: 'eau uae emirados' },
    { id: 'riyadh', name: 'Riade', country: 'Arábia Saudita', timeZone: 'Asia/Riyadh', keywords: 'riyadh saudi arabia' },
    { id: 'tel-aviv', name: 'Tel Aviv', country: 'Israel', timeZone: 'Asia/Jerusalem', keywords: 'jerusalem israel' },
    { id: 'mumbai', name: 'Mumbai', country: 'Índia', timeZone: 'Asia/Kolkata', keywords: 'india bombaim' },
    { id: 'new-delhi', name: 'Nova Délhi', country: 'Índia', timeZone: 'Asia/Kolkata', keywords: 'delhi india' },
    { id: 'kathmandu', name: 'Catmandu', country: 'Nepal', timeZone: 'Asia/Kathmandu', keywords: 'kathmandu nepal' },
    { id: 'bangkok', name: 'Bangkok', country: 'Tailândia', timeZone: 'Asia/Bangkok', keywords: 'thailand tailandia' },
    { id: 'singapore', name: 'Singapura', country: 'Singapura', timeZone: 'Asia/Singapore', keywords: 'singapore cingapura' },
    { id: 'kuala-lumpur', name: 'Kuala Lumpur', country: 'Malásia', timeZone: 'Asia/Kuala_Lumpur', keywords: 'malaysia malasia' },
    { id: 'jakarta', name: 'Jacarta', country: 'Indonésia', timeZone: 'Asia/Jakarta', keywords: 'jakarta indonesia' },
    { id: 'hong-kong', name: 'Hong Kong', country: 'China', timeZone: 'Asia/Hong_Kong', keywords: 'china' },
    { id: 'shanghai', name: 'Xangai', country: 'China', timeZone: 'Asia/Shanghai', keywords: 'shanghai pequim beijing china' },
    { id: 'taipei', name: 'Taipé', country: 'Taiwan', timeZone: 'Asia/Taipei', keywords: 'taiwan' },
    { id: 'seoul', name: 'Seul', country: 'Coreia do Sul', timeZone: 'Asia/Seoul', keywords: 'seoul korea coreia' },
    { id: 'manila', name: 'Manila', country: 'Filipinas', timeZone: 'Asia/Manila', keywords: 'philippines filipinas' },

    // Oceania
    { id: 'melbourne', name: 'Melbourne', country: 'Austrália', timeZone: 'Australia/Melbourne', keywords: 'australia' },
    { id: 'perth', name: 'Perth', country: 'Austrália', timeZone: 'Australia/Perth', keywords: 'australia' },
    { id: 'auckland', name: 'Auckland', country: 'Nova Zelândia', timeZone: 'Pacific/Auckland', keywords: 'new zealand nova zelandia' },

    // África
    { id: 'cairo', name: 'Cairo', country: 'Egito', timeZone: 'Africa/Cairo', keywords: 'egypt egito' },
    { id: 'casablanca', name: 'Casablanca', country: 'Marrocos', timeZone: 'Africa/Casablanca', keywords: 'morocco marrocos' },
    { id: 'lagos', name: 'Lagos', country: 'Nigéria', timeZone: 'Africa/Lagos', keywords: 'nigeria' },
    { id: 'nairobi', name: 'Nairóbi', country: 'Quênia', timeZone: 'Africa/Nairobi', keywords: 'kenya quenia' },
    { id: 'johannesburg', name: 'Joanesburgo', country: 'África do Sul', timeZone: 'Africa/Johannesburg', keywords: 'south africa africa do sul' },
    { id: 'luanda', name: 'Luanda', country: 'Angola', timeZone: 'Africa/Luanda', keywords: 'angola' }
  ];

  // Valida se um fuso IANA é suportado pelo ambiente atual
  function isValidTimeZone(tz) {
    try {
      new Intl.DateTimeFormat('pt-BR', { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }

  // Mapa rápido apenas com cidades cujo fuso IANA seja válido
  const VALID_CITIES_MAP = new Map();
  const VALID_CITIES_LIST = [];

  for (const city of CITIES_CATALOG) {
    if (isValidTimeZone(city.timeZone) && !VALID_CITIES_MAP.has(city.id)) {
      VALID_CITIES_MAP.set(city.id, city);
      VALID_CITIES_LIST.push(city);
    }
  }

  // Cache de formatadores Intl para alta performance na atualização de 1 segundo
  const formatterCache = new Map();

  function getFormatter(key, options) {
    if (!formatterCache.has(key)) {
      formatterCache.set(key, new Intl.DateTimeFormat(options.locale, options.config));
    }
    return formatterCache.get(key);
  }

  // Extrai data e hora exatas no fuso IANA via Intl.DateTimeFormat
  function getZonedDateTime(date, timeZone) {
    const partsFormatter = getFormatter(`parts:${timeZone}`, {
      locale: 'en-CA',
      config: {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
      }
    });

    const parts = partsFormatter.formatToParts(date);
    const values = {};
    for (const part of parts) {
      if (part.type !== 'literal') {
        values[part.type] = Number(part.value);
      }
    }

    const asUtcMs = Date.UTC(
      values.year,
      values.month - 1,
      values.day,
      values.hour,
      values.minute,
      values.second
    );

    const baseUtcMs = Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds()
    );

    const offsetMinutes = Math.round((asUtcMs - baseUtcMs) / 60000);

    const timeFormatter = getFormatter(`time:${timeZone}`, {
      locale: 'pt-BR',
      config: {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
      }
    });

    const dateFormatter = getFormatter(`date:${timeZone}`, {
      locale: 'pt-BR',
      config: {
        timeZone,
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      }
    });

    const isoDate = `${String(values.year).padStart(4, '0')}-${String(values.month).padStart(2, '0')}-${String(values.day).padStart(2, '0')}`;

    return {
      timeString: timeFormatter.format(date),
      dateString: dateFormatter.format(date),
      hour: values.hour,
      isoDate,
      offsetMinutes
    };
  }

  function formatUtcOffset(offsetMinutes) {
    if (offsetMinutes === 0) return 'UTC+0';
    const sign = offsetMinutes > 0 ? '+' : '-';
    const abs = Math.abs(offsetMinutes);
    const hours = Math.floor(abs / 60);
    const mins = abs % 60;
    return mins === 0
      ? `UTC${sign}${hours}`
      : `UTC${sign}${hours}:${String(mins).padStart(2, '0')}`;
  }

  function formatBrasiliaDiff(diffMinutes) {
    if (diffMinutes === 0) {
      return 'Mesmo horário de Brasília';
    }
    const sign = diffMinutes > 0 ? '+' : '-';
    const abs = Math.abs(diffMinutes);
    const hours = Math.floor(abs / 60);
    const mins = abs % 60;

    if (mins === 0) {
      return `${sign}${hours}h em relação a Brasília`;
    }
    if (hours === 0) {
      return `${sign}${mins}min em relação a Brasília`;
    }
    return `${sign}${hours}h${String(mins).padStart(2, '0')} em relação a Brasília`;
  }

  function getRelativeDayLabel(cityIsoDate, brasiliaIsoDate) {
    if (cityIsoDate > brasiliaIsoDate) {
      return { text: 'Amanhã', className: 'is-tomorrow' };
    }
    if (cityIsoDate < brasiliaIsoDate) {
      return { text: 'Ontem', className: 'is-yesterday' };
    }
    return { text: 'Hoje', className: 'is-today' };
  }

  function getDayPeriod(hour) {
    return hour >= 6 && hour < 18 ? 'Dia' : 'Noite';
  }

  // Normalização segura de texto para pesquisa
  function normalizeText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function sanitizeSearchInput(rawValue) {
    return String(rawValue || '')
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .slice(0, MAX_SEARCH_LENGTH);
  }

  // Persistência segura no localStorage (somente IDs válidos de cidades)
  function loadSavedCityIds() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        return DEFAULT_CITY_IDS.filter((id) => VALID_CITIES_MAP.has(id));
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return DEFAULT_CITY_IDS.filter((id) => VALID_CITIES_MAP.has(id));
      }

      const uniqueValidIds = [];
      const seen = new Set();
      for (const item of parsed) {
        if (typeof item === 'string' && VALID_CITIES_MAP.has(item) && !seen.has(item)) {
          seen.add(item);
          uniqueValidIds.push(item);
          if (uniqueValidIds.length >= MAX_SAVED_CITIES) break;
        }
      }
      return uniqueValidIds;
    } catch {
      return DEFAULT_CITY_IDS.filter((id) => VALID_CITIES_MAP.has(id));
    }
  }

  function saveCityIds(ids) {
    try {
      const safeIds = ids.filter((id) => typeof id === 'string' && VALID_CITIES_MAP.has(id));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeIds));
    } catch {
      // Falha silenciosa caso o armazenamento esteja indisponível
    }
  }

  // Estado da aplicação
  let selectedCityIds = loadSavedCityIds();
  let currentSort = 'custom';
  const cardRefs = new Map();
  let toastTimeoutId = null;

  // Referências do DOM
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const heroTimeEl = document.getElementById('hero-time');
  const heroDateEl = document.getElementById('hero-date');
  const heroOffsetEl = document.getElementById('hero-offset');
  const heroPeriodEl = document.getElementById('hero-period');
  const searchInputEl = document.getElementById('city-search');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const searchResultsEl = document.getElementById('search-results');
  const citiesGridEl = document.getElementById('cities-grid');
  const citiesCountEl = document.getElementById('cities-count');
  const sortSelectEl = document.getElementById('sort-select');
  const resetBtn = document.getElementById('reset-btn');
  const emptyBoardEl = document.getElementById('empty-board');
  const emptyRestoreBtn = document.getElementById('empty-restore-btn');
  const statusToastEl = document.getElementById('status-toast');

  function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
    saveTheme(currentTheme);
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleTheme);
  }

  function showToast(message) {
    if (!statusToastEl) return;
    statusToastEl.textContent = message;
    statusToastEl.classList.add('is-visible');
    if (toastTimeoutId !== null) {
      window.clearTimeout(toastTimeoutId);
    }
    toastTimeoutId = window.setTimeout(() => {
      statusToastEl.classList.remove('is-visible');
    }, 2600);
  }

  function isDefaultSelection() {
    if (selectedCityIds.length !== DEFAULT_CITY_IDS.length) return false;
    return DEFAULT_CITY_IDS.every((id, index) => selectedCityIds[index] === id);
  }

  function updateToolbarState() {
    const count = selectedCityIds.length;
    citiesCountEl.textContent = count === 1
      ? '1 cidade exibida'
      : `${count} cidades exibidas`;

    resetBtn.hidden = isDefaultSelection();
    emptyBoardEl.hidden = count > 0;
  }

  // Constrói o elemento DOM de um card de cidade (sem innerHTML dinâmico)
  function createCityCardElement(city) {
    const article = document.createElement('article');
    article.className = 'city-card';
    article.dataset.cityId = city.id;

    // Topo do card
    const cardTop = document.createElement('div');
    cardTop.className = 'card-top';

    const locationDiv = document.createElement('div');
    locationDiv.className = 'card-location';

    const titleEl = document.createElement('h3');
    titleEl.className = 'card-city-name';
    titleEl.textContent = city.name;

    const countryEl = document.createElement('p');
    countryEl.className = 'card-country';
    countryEl.textContent = `${city.country} • ${city.timeZone}`;

    locationDiv.append(titleEl, countryEl);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-btn';
    removeBtn.setAttribute('aria-label', `Remover ${city.name}`);
    removeBtn.title = `Remover ${city.name}`;
    removeBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    `;
    removeBtn.addEventListener('click', () => removeCity(city.id));

    cardTop.append(locationDiv, removeBtn);

    // Relógio e data local
    const clockBlock = document.createElement('div');
    clockBlock.className = 'card-clock-block';

    const timeEl = document.createElement('time');
    timeEl.className = 'card-time';
    timeEl.textContent = '--:--:--';

    const dateEl = document.createElement('p');
    dateEl.className = 'card-date';
    dateEl.textContent = '';

    clockBlock.append(timeEl, dateEl);

    // Rodapé do card (diferença vs Brasília, dia relativo e UTC)
    const cardFooter = document.createElement('div');
    cardFooter.className = 'card-footer';

    const diffBadge = document.createElement('span');
    diffBadge.className = 'diff-badge';

    const rightBadges = document.createElement('div');
    rightBadges.className = 'card-badges-right';

    const dayRelBadge = document.createElement('span');
    dayRelBadge.className = 'day-rel-badge';

    const utcBadge = document.createElement('span');
    utcBadge.className = 'card-utc-badge';

    rightBadges.append(dayRelBadge, utcBadge);
    cardFooter.append(diffBadge, rightBadges);

    article.append(cardTop, clockBlock, cardFooter);

    cardRefs.set(city.id, {
      article,
      timeEl,
      dateEl,
      diffBadge,
      dayRelBadge,
      utcBadge
    });

    return article;
  }

  function getOrderedCities(now) {
    const cities = selectedCityIds
      .map((id) => VALID_CITIES_MAP.get(id))
      .filter(Boolean);

    if (currentSort === 'name-asc') {
      return [...cities].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    }

    if (currentSort === 'offset-asc' || currentSort === 'offset-desc') {
      const direction = currentSort === 'offset-asc' ? 1 : -1;
      return [...cities].sort((a, b) => {
        const diffA = getZonedDateTime(now, a.timeZone).offsetMinutes;
        const diffB = getZonedDateTime(now, b.timeZone).offsetMinutes;
        if (diffA !== diffB) return (diffA - diffB) * direction;
        return a.name.localeCompare(b.name, 'pt-BR');
      });
    }

    return cities;
  }

  function renderCardsStructure() {
    const now = new Date();
    const orderedCities = getOrderedCities(now);

    cardRefs.clear();
    citiesGridEl.textContent = '';

    const fragment = document.createDocumentFragment();
    for (const city of orderedCities) {
      fragment.appendChild(createCityCardElement(city));
    }
    citiesGridEl.appendChild(fragment);

    updateToolbarState();
    updateAllClocks(now);
  }

  function updateAllClocks(now = new Date()) {
    // Atualiza Brasília (referência principal)
    const brasiliaData = getZonedDateTime(now, BRASILIA_TZ);
    heroTimeEl.textContent = brasiliaData.timeString;
    heroDateEl.textContent = brasiliaData.dateString;
    heroOffsetEl.textContent = formatUtcOffset(brasiliaData.offsetMinutes);
    heroPeriodEl.textContent = getDayPeriod(brasiliaData.hour);

    // Atualiza cada card de cidade
    for (const [cityId, refs] of cardRefs.entries()) {
      const city = VALID_CITIES_MAP.get(cityId);
      if (!city) continue;

      const cityData = getZonedDateTime(now, city.timeZone);
      const diffMinutes = cityData.offsetMinutes - brasiliaData.offsetMinutes;
      const relDay = getRelativeDayLabel(cityData.isoDate, brasiliaData.isoDate);

      refs.timeEl.textContent = cityData.timeString;
      refs.dateEl.textContent = cityData.dateString;
      refs.diffBadge.textContent = formatBrasiliaDiff(diffMinutes);
      refs.utcBadge.textContent = formatUtcOffset(cityData.offsetMinutes);

      refs.dayRelBadge.textContent = relDay.text;
      refs.dayRelBadge.className = `day-rel-badge ${relDay.className}`;
    }
  }

  function addCity(cityId) {
    if (!VALID_CITIES_MAP.has(cityId)) return;

    if (selectedCityIds.includes(cityId)) {
      showToast('Esta cidade já está na sua lista.');
      return;
    }

    if (selectedCityIds.length >= MAX_SAVED_CITIES) {
      showToast(`Limite de ${MAX_SAVED_CITIES} cidades atingido.`);
      return;
    }

    selectedCityIds.push(cityId);
    saveCityIds(selectedCityIds);
    renderCardsStructure();

    const city = VALID_CITIES_MAP.get(cityId);
    showToast(`${city.name} adicionada.`);
    closeSearchDropdown();
    searchInputEl.value = '';
    clearSearchBtn.hidden = true;
  }

  function removeCity(cityId) {
    const city = VALID_CITIES_MAP.get(cityId);
    selectedCityIds = selectedCityIds.filter((id) => id !== cityId);
    saveCityIds(selectedCityIds);
    renderCardsStructure();

    if (city) {
      showToast(`${city.name} removida.`);
    }

    if (!searchResultsEl.hidden) {
      renderSearchResults(searchInputEl.value);
    }
  }

  function restoreDefaultCities() {
    selectedCityIds = DEFAULT_CITY_IDS.filter((id) => VALID_CITIES_MAP.has(id));
    saveCityIds(selectedCityIds);
    renderCardsStructure();
    showToast('Cidades padrão restauradas.');
  }

  // Pesquisa e autocomplete
  function searchCities(rawQuery) {
    const cleanQuery = sanitizeSearchInput(rawQuery);
    const normalizedQuery = normalizeText(cleanQuery);

    if (!normalizedQuery) {
      return [];
    }

    return VALID_CITIES_LIST.filter((city) => {
      const haystack = normalizeText(
        `${city.name} ${city.country} ${city.timeZone} ${city.keywords}`
      );
      return haystack.includes(normalizedQuery);
    }).slice(0, 12);
  }

  function closeSearchDropdown() {
    searchResultsEl.hidden = true;
    searchInputEl.setAttribute('aria-expanded', 'false');
  }

  function renderSearchResults(rawQuery) {
    const cleanQuery = sanitizeSearchInput(rawQuery);
    clearSearchBtn.hidden = cleanQuery.length === 0;

    if (!cleanQuery.trim()) {
      closeSearchDropdown();
      searchResultsEl.textContent = '';
      return;
    }

    const matches = searchCities(cleanQuery);
    const now = new Date();
    const brasiliaOffset = getZonedDateTime(now, BRASILIA_TZ).offsetMinutes;

    searchResultsEl.textContent = '';

    if (matches.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.className = 'search-empty';
      emptyMsg.textContent = `Nenhuma cidade encontrada para "${cleanQuery.trim()}".`;
      searchResultsEl.appendChild(emptyMsg);
    } else {
      const fragment = document.createDocumentFragment();

      for (const city of matches) {
        const alreadyAdded = selectedCityIds.includes(city.id);
        const cityInfo = getZonedDateTime(now, city.timeZone);
        const diffMinutes = cityInfo.offsetMinutes - brasiliaOffset;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'search-result-item';
        btn.disabled = alreadyAdded;
        btn.dataset.cityId = city.id;

        const infoCol = document.createElement('span');
        infoCol.className = 'result-city-info';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'result-city-name';
        nameSpan.textContent = `${city.name}, ${city.country}`;

        const subSpan = document.createElement('span');
        subSpan.className = 'result-city-sub';
        subSpan.textContent = `${cityInfo.timeString.slice(0, 5)} • ${formatBrasiliaDiff(diffMinutes)}`;

        infoCol.append(nameSpan, subSpan);

        const tagSpan = document.createElement('span');
        tagSpan.className = alreadyAdded ? 'result-action-tag is-added' : 'result-action-tag';
        tagSpan.textContent = alreadyAdded ? 'Adicionada' : '+ Adicionar';

        btn.append(infoCol, tagSpan);

        if (!alreadyAdded) {
          btn.addEventListener('click', () => addCity(city.id));
        }

        fragment.appendChild(btn);
      }

      searchResultsEl.appendChild(fragment);
    }

    searchResultsEl.hidden = false;
    searchInputEl.setAttribute('aria-expanded', 'true');
  }

  // Eventos de interface
  searchInputEl.addEventListener('input', (event) => {
    const sanitized = sanitizeSearchInput(event.target.value);
    if (event.target.value !== sanitized) {
      event.target.value = sanitized;
    }
    renderSearchResults(sanitized);
  });

  searchInputEl.addEventListener('focus', () => {
    if (searchInputEl.value.trim()) {
      renderSearchResults(searchInputEl.value);
    }
  });

  searchInputEl.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeSearchDropdown();
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      const firstAvailableBtn = searchResultsEl.querySelector('.search-result-item:not(:disabled)');
      if (firstAvailableBtn && firstAvailableBtn.dataset.cityId) {
        addCity(firstAvailableBtn.dataset.cityId);
      }
    }
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInputEl.value = '';
    clearSearchBtn.hidden = true;
    closeSearchDropdown();
    searchInputEl.focus();
  });

  sortSelectEl.addEventListener('change', (event) => {
    const allowedSorts = ['custom', 'offset-asc', 'offset-desc', 'name-asc'];
    if (allowedSorts.includes(event.target.value)) {
      currentSort = event.target.value;
      renderCardsStructure();
    }
  });

  resetBtn.addEventListener('click', restoreDefaultCities);
  emptyRestoreBtn.addEventListener('click', restoreDefaultCities);

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.search-wrapper')) {
      closeSearchDropdown();
    }
  });

  // Loop de atualização sincronizado com a virada de cada segundo
  function startClockLoop() {
    updateAllClocks(new Date());

    function scheduleNextTick() {
      const msUntilNextSecond = 1000 - (Date.now() % 1000) + 12;
      window.setTimeout(() => {
        updateAllClocks(new Date());
        scheduleNextTick();
      }, msUntilNextSecond);
    }

    scheduleNextTick();
  }

  // Inicialização
  renderCardsStructure();
  startClockLoop();
})();
