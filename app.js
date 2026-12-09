// =========================================================
// VSN — Visual Archive Engine (Shared by / and /p/<slug>/)
// =========================================================
const PROJECTS = Array.isArray(window.VSN_PROJECTS) ? window.VSN_PROJECTS : [];
const ASSET_ROOT = typeof window.VSN_ROOT === 'string' ? window.VSN_ROOT : '';
const IS_HTTP = window.location.protocol === 'http:' || window.location.protocol === 'https:';

function resolveAsset(path) {
  if (!path) return '';
  if (/^(https?:|data:|\/)/i.test(path)) return path;
  return IS_HTTP ? ('/' + path) : (ASSET_ROOT + path);
}

// Ordine della griglia Overview: dall'ultimo fascicolo aggiunto fino a 01
function getOverviewProjects() {
  return [...PROJECTS].sort((a, b) => String(b.num).localeCompare(String(a.num), undefined, { numeric: true }));
}

// =========================================================
// 1. RIFERIMENTI DOM & STATO ORDINAMENTO TABELLARE
// =========================================================
const projectMenu = document.getElementById('project-menu');
const viewOverview = document.getElementById('view-overview');
const overviewGrid = document.getElementById('overview-grid');
const overviewIndex = document.getElementById('overview-index');
const detailsContainer = document.getElementById('projects-detail-container');
const indexPreview = document.getElementById('index-hover-preview');
const indexPreviewImg = document.getElementById('index-hover-img');

let sortField = 'num';
let sortAsc = true;
let currentProjectId = null;

function getSortedProjects() {
  const copy = [...PROJECTS];
  copy.sort((a, b) => {
    let valA, valB;
    if (sortField === 'num') { valA = a.num; valB = b.num; }
    else if (sortField === 'year') { valA = Number(a.sortYear) || 0; valB = Number(b.sortYear) || 0; }
    else if (sortField === 'title') { valA = (a.title || '').toLowerCase(); valB = (b.title || '').toLowerCase(); }
    else if (sortField === 'arch') { valA = (a.menuArchitect || '').toLowerCase(); valB = (b.menuArchitect || '').toLowerCase(); }
    else if (sortField === 'loc') { valA = (a.menuLocation || '').toLowerCase(); valB = (b.menuLocation || '').toLowerCase(); }
    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });
  return copy;
}

function setSort(field, event) {
  if (event) event.stopPropagation();
  if (sortField === field) {
    sortAsc = !sortAsc;
  } else {
    sortField = field;
    sortAsc = true;
  }
  renderProjectMenu();
  renderArchiveIndex();
}

function sortHeaderHtml(field, label, extraClass = '') {
  const isCurrent = sortField === field;
  const arrow = isCurrent ? `<span class="sort-indicator">${sortAsc ? '▲' : '▼'}</span>` : '';
  const activeCls = isCurrent ? ' active-sort' : '';
  return `<span class="col-${field} sort-col${activeCls}${extraClass}" role="button" tabindex="0" onclick="setSort('${field}', event)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();setSort('${field}', event);}">${label}${arrow}</span>`;
}

function renderProjectMenu() {
  const sorted = getSortedProjects();
  let menuHtml = `
    <div class="menu-row menu-header">
      ${sortHeaderHtml('num', '#')}
      ${sortHeaderHtml('year', 'YEAR')}
      ${sortHeaderHtml('title', 'TITLE')}
      ${sortHeaderHtml('arch', 'ARCHITECT')}
      ${sortHeaderHtml('loc', 'LOCATION')}
    </div>
  `;
  sorted.forEach(p => {
    const isCurrent = currentProjectId === p.id;
    const activeClass = isCurrent ? ' current-project' : '';
    const dot = isCurrent ? '● ' : '';
    menuHtml += `
      <div class="menu-row menu-link${activeClass}" role="menuitem" tabindex="0"
           onclick="openProject('${p.id}')"
           onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openProject('${p.id}');}">
        <span class="col-id">${dot}${p.num}</span>
        <span class="col-year">${p.menuYear}</span>
        <span class="col-title">${p.title}</span>
        <span class="col-arch">${p.menuArchitect}</span>
        <span class="col-loc">${p.menuLocation}</span>
      </div>
    `;
  });
  projectMenu.innerHTML = menuHtml;
}

function renderArchiveIndex() {
  const sorted = getSortedProjects();
  let indexHtml = `
    <div class="index-table-row index-table-header">
      ${sortHeaderHtml('num', '#')}
      ${sortHeaderHtml('year', 'YEAR')}
      ${sortHeaderHtml('title', 'TITLE')}
      ${sortHeaderHtml('arch', 'ARCHITECT')}
      <span class="index-col-hide-mobile">TYPOLOGY</span>
      <span class="index-col-hide-mobile">MATERIAL</span>
      ${sortHeaderHtml('loc', 'LOCATION')}
    </div>
  `;
  sorted.forEach(p => {
    const coverSrc = resolveAsset(p.cover).replace(/'/g, "\\'");
    indexHtml += `
      <div class="index-table-row index-table-link" role="button" tabindex="0"
           onmouseenter="showIndexPreview('${coverSrc}')"
           onmouseleave="hideIndexPreview()"
           onclick="hideIndexPreview(); openProject('${p.id}')"
           onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();hideIndexPreview();openProject('${p.id}');}">
        <span>${p.num}</span>
        <span>${p.menuYear}</span>
        <span>${p.title}</span>
        <span>${p.menuArchitect}</span>
        <span class="index-col-hide-mobile">${(p.info && p.info.typology) || ''}</span>
        <span class="index-col-hide-mobile">${(p.info && p.info.material) || ''}</span>
        <span>${p.menuLocation}</span>
      </div>
    `;
  });
  overviewIndex.innerHTML = indexHtml;
}

function showIndexPreview(coverSrc) {
  indexPreviewImg.src = coverSrc;
  indexPreview.classList.add('visible');
}

function hideIndexPreview() {
  indexPreview.classList.remove('visible');
}

function setOverviewMode(mode) {
  const btnGrid = document.getElementById('btn-view-grid');
  const btnIndex = document.getElementById('btn-view-index');
  hideIndexPreview();
  if (mode === 'index') {
    btnGrid.classList.remove('active');
    btnIndex.classList.add('active');
    overviewGrid.style.display = 'none';
    overviewIndex.classList.add('active');
  } else {
    btnIndex.classList.remove('active');
    btnGrid.classList.add('active');
    overviewIndex.classList.remove('active');
    overviewGrid.style.display = 'grid';
  }
}

// =========================================================
// 2. RENDERING OVERVIEW + RENDERING ON-DEMAND DEL DETTAGLIO
// =========================================================
function renderOverview() {
  renderProjectMenu();
  renderArchiveIndex();

  let overviewHtml = '';
  getOverviewProjects().forEach(p => {
    overviewHtml += `
      <div class="project-card" role="button" tabindex="0"
           onclick="openProject('${p.id}')"
           onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openProject('${p.id}');}">
        <img class="card-bg" src="${resolveAsset(p.cover)}" alt="${p.title}" decoding="async">
        <div class="hover-pill">${p.title}</div>
      </div>
    `;
  });
  overviewGrid.innerHTML = overviewHtml;
}

function buildProjectDetailHtml(p) {
  const idx = PROJECTS.findIndex(item => item.id === p.id);
  const prevProj = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProj = PROJECTS[(idx + 1) % PROJECTS.length];
  const info = p.info || {};

  let imgIndex = 0;
  const mediaHtml = (p.media || []).map(m => {
    const isHoriz = m.layout === 'horizontal' ? ' horizontal' : '';
    const mediaSrc = resolveAsset(m.src);
    if (m.type === 'video') {
      return `
        <div class="project-card${isHoriz} video-card">
          <video data-src="${mediaSrc}" loop muted playsinline preload="none"></video>
          <div class="pill glass-pill video-controls" onclick="event.stopPropagation()">
            <button type="button" class="v-ctrl" onclick="togglePlayPause(this)" title="Play / Pause">
              <svg viewBox="0 0 24 24" width="10" height="10" class="icon-play" style="display:none;"><polygon points="5 3 19 12 5 21 5 3" fill="currentColor"></polygon></svg>
              <svg viewBox="0 0 24 24" width="10" height="10" class="icon-pause"><rect x="6" y="4" width="4" height="16" fill="currentColor"></rect><rect x="14" y="4" width="4" height="16" fill="currentColor"></rect></svg>
            </button>
            <button type="button" class="v-ctrl" onclick="toggleMute(this)" title="Mute / Unmute">
              <svg viewBox="0 0 24 24" width="10" height="10" class="icon-muted"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" fill="currentColor"></path></svg>
              <svg viewBox="0 0 24 24" width="10" height="10" class="icon-unmuted" style="display:none;"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" fill="currentColor"></path></svg>
            </button>
            <button type="button" class="v-ctrl" onclick="toggleFS(this)" title="Fullscreen">
              <svg viewBox="0 0 24 24" width="10" height="10"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" fill="currentColor"></path></svg>
            </button>
          </div>
        </div>
      `;
    } else {
      const currentImgIdx = imgIndex++;
      const eagerAttr = currentImgIdx < 4 ? 'loading="eager"' : 'loading="lazy"';
      return `
        <div class="project-card${isHoriz}" role="button" tabindex="0"
             onclick="openLightbox('${p.id}', ${currentImgIdx})"
             onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openLightbox('${p.id}', ${currentImgIdx});}">
          <img class="card-bg" src="${mediaSrc}" alt="${p.title} — Image ${currentImgIdx + 1}" ${eagerAttr} decoding="async">
        </div>
      `;
    }
  }).join('');

  const coordsHtml = info.coordinates
    ? (info.mapUrl
        ? `<a class="coord-link" href="${info.mapUrl}" target="_blank" rel="noopener noreferrer" title="Open satellite view">${info.coordinates} ↗</a>`
        : info.coordinates)
    : 'N/A';

  return `
    <section class="project-detail" id="${p.id}" aria-label="${p.title}">
      <div class="pill glass-pill detail-pill sticky-mobile title-pill" style="grid-area: title;">${p.title}</div>
      <button type="button" class="pill glass-pill detail-pill sticky-mobile back-btn" style="grid-area: back;" onclick="closeProject()">
        <span class="arrow-left">◀</span> Back to Overview
      </button>
      <div class="info-box" style="grid-area: info;">
        <div class="info-section">
          <div class="info-header">INFORMATION</div>
          <div class="info-row"><span class="info-label">Archive #:</span><span>${p.num}</span></div>
          <div class="info-row"><span class="info-label">Client:</span><span>${info.client || 'N/A'}</span></div>
          <div class="info-row"><span class="info-label">Location:</span><span>${info.location || 'N/A'}</span></div>
          <div class="info-row"><span class="info-label">Coords:</span><span>${coordsHtml}</span></div>
          <div class="info-row"><span class="info-label">Typology:</span><span>${info.typology || 'N/A'}</span></div>
          <div class="info-row"><span class="info-label">Material:</span><span>${info.material || 'N/A'}</span></div>
          <div class="info-row"><span class="info-label">Year:</span><span>${info.year || 'N/A'}</span></div>
          <div class="info-row"><span class="info-label">Scale:</span><span>${info.scale || 'N/A'}</span></div>
          <div class="info-row"><span class="info-label">Status:</span><span>${info.status || 'Built'}</span></div>
        </div>
        <div class="info-section">
          <div class="info-header">DESCRIPTION</div>
          <p class="info-p">${p.description || ''}</p>
        </div>
        <div class="info-section">
          <div class="info-header">CREDITS</div>
          <div class="info-row"><span class="info-label">Architect:</span><span>${p.architectHtml || p.menuArchitect || ''}</span></div>
        </div>
      </div>
      <div class="detail-images-grid" style="grid-area: images;">
        ${mediaHtml}
      </div>
      <nav class="project-seq-nav" aria-label="Archive sequential navigation">
        <button type="button" class="pill glass-pill seq-pill" onclick="openProject('${prevProj.id}')">
          <span class="arrow-left">◀</span>
          <span class="seq-title"><span class="seq-meta">Prev Archive / ${prevProj.num}</span> ${prevProj.title}</span>
        </button>
        <button type="button" class="pill glass-pill seq-pill" onclick="openProject('${nextProj.id}')">
          <span class="seq-title"><span class="seq-meta">Next Archive / ${nextProj.num}</span> ${nextProj.title}</span>
          <span class="arrow-right">▶</span>
        </button>
      </nav>
    </section>
  `;
}

renderOverview();

// =========================================================
// 3. GESTIONE MENU A TENDINA & CLICK OUTSIDE
// =========================================================
const projectBtn = document.getElementById('project-btn');
const aboutBtn = document.getElementById('about-btn');
const aboutMenu = document.getElementById('about-menu');
const globalNav = document.getElementById('global-nav');

function closeMenus() {
  projectBtn.classList.remove('active');
  projectBtn.setAttribute('aria-expanded', 'false');
  projectMenu.classList.remove('active');
  aboutBtn.classList.remove('active');
  aboutBtn.setAttribute('aria-expanded', 'false');
  aboutMenu.classList.remove('active');
}

projectBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpening = !projectBtn.classList.contains('active');
  closeMenus();
  if (isOpening) {
    projectBtn.classList.add('active');
    projectBtn.setAttribute('aria-expanded', 'true');
    projectMenu.classList.add('active');
  }
});

aboutBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpening = !aboutBtn.classList.contains('active');
  closeMenus();
  if (isOpening) {
    aboutBtn.classList.add('active');
    aboutBtn.setAttribute('aria-expanded', 'true');
    aboutMenu.classList.add('active');
  }
});

document.addEventListener('click', (e) => {
  if (!globalNav.contains(e.target)) {
    closeMenus();
  }
});

// =========================================================
// 4. NAVIGAZIONE PROGETTI ON-DEMAND, PULIZIA VIDEO & URL ROUTING
// =========================================================
let transitionTimer = null;

function disposeActiveVideos() {
  detailsContainer.querySelectorAll('.video-card video').forEach(vid => {
    try {
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
    } catch (e) {}
  });
}

function playProjectVideos(detailEl) {
  detailEl.querySelectorAll('.video-card').forEach(card => {
    const vid = card.querySelector('video');
    if (!vid) return;
    if (!vid.getAttribute('src') && vid.dataset.src) {
      vid.setAttribute('src', vid.dataset.src);
      vid.load();
    }
    const iPlay = card.querySelector('.icon-play');
    const iPause = card.querySelector('.icon-pause');
    vid.play().then(() => {
      if (iPlay && iPause) {
        iPlay.style.display = 'none';
        iPause.style.display = 'block';
      }
    }).catch(() => {
      if (iPlay && iPause) {
        iPlay.style.display = 'block';
        iPause.style.display = 'none';
      }
    });
  });
}

function openProject(projectId, updateUrl = true, instant = false) {
  const project = PROJECTS.find(p => p.id === projectId || p.slug === projectId);
  if (!project) return;

  closeMenus();
  hideIndexPreview();

  if (currentProjectId === project.id && document.body.classList.contains('detail-active') && !instant) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (transitionTimer) clearTimeout(transitionTimer);

  currentProjectId = project.id;
  renderProjectMenu();

  if (updateUrl) {
    if (IS_HTTP) {
      const targetPath = `/p/${project.slug}/`;
      if (window.location.pathname !== targetPath || window.location.hash) {
        history.pushState({ projectId: project.id }, project.title, targetPath);
      }
    } else if (window.location.hash !== `#${project.slug}`) {
      history.pushState({ projectId: project.id }, project.title, `#${project.slug}`);
    }
  }
  document.title = `VSN | ${project.title}`;

  const mountDetail = () => {
    disposeActiveVideos();
    viewOverview.style.display = 'none';
    detailsContainer.innerHTML = buildProjectDetailHtml(project);

    const activeDetail = detailsContainer.querySelector('.project-detail');
    if (activeDetail) {
      activeDetail.style.display = 'grid';
      document.body.classList.add('detail-active');
      playProjectVideos(activeDetail);
      window.scrollTo(0, 0);
      if (instant) {
        activeDetail.style.opacity = '1';
      } else {
        requestAnimationFrame(() => {
          activeDetail.style.opacity = '1';
        });
      }
    }
  };

  if (instant) {
    viewOverview.style.opacity = '0';
    mountDetail();
    return;
  }

  viewOverview.style.opacity = '0';
  const prevDetail = detailsContainer.querySelector('.project-detail');
  if (prevDetail) prevDetail.style.opacity = '0';

  transitionTimer = setTimeout(mountDetail, 300);
}

function closeProject(updateUrl = true) {
  closeMenus();
  hideIndexPreview();

  const isDetailActive = document.body.classList.contains('detail-active');
  if (!isDetailActive && !currentProjectId) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (transitionTimer) clearTimeout(transitionTimer);

  currentProjectId = null;
  renderProjectMenu();

  if (updateUrl) {
    if (IS_HTTP) {
      if (window.location.pathname !== '/' || window.location.hash) {
        history.pushState(null, 'VSN | Architecture Archive', '/');
      }
    } else if (window.location.hash) {
      history.pushState(null, 'VSN | Architecture Archive', window.location.pathname + window.location.search);
    }
  }
  document.title = 'VSN | Architecture Archive';

  const prevDetail = detailsContainer.querySelector('.project-detail');
  if (prevDetail) prevDetail.style.opacity = '0';

  transitionTimer = setTimeout(() => {
    disposeActiveVideos();
    detailsContainer.innerHTML = '';

    viewOverview.style.display = 'block';
    document.body.classList.remove('detail-active');
    window.scrollTo(0, 0);

    requestAnimationFrame(() => {
      viewOverview.style.opacity = '1';
    });
  }, 300);
}

function resolveProjectFromLocation() {
  // 1. Clean path /p/<slug>/
  const pathMatch = window.location.pathname.match(/\/p\/([^/]+)\/?$/i);
  if (pathMatch && pathMatch[1]) {
    const byPath = PROJECTS.find(p => p.slug === pathMatch[1] || p.id === pathMatch[1]);
    if (byPath) return byPath;
  }
  // 2. Backwards-compatible #hash (e.g. #hyvinkaa-church from existing Instagram Stories)
  const rawHash = window.location.hash.replace(/^#/, '');
  if (rawHash) {
    const byHash = PROJECTS.find(p => p.slug === rawHash || p.id === rawHash);
    if (byHash) return byHash;
  }
  return null;
}

function handleRouteChange(instant = false) {
  const target = resolveProjectFromLocation();
  if (!target) {
    if (currentProjectId) closeProject(false);
    return;
  }
  openProject(target.id, false, instant);
}

window.addEventListener('popstate', () => handleRouteChange(false));

// Avvio iniziale: apre istantaneamente se siamo su /p/<slug>/ o /#<slug>
const initialSlug = typeof window.VSN_INITIAL_SLUG === 'string' && window.VSN_INITIAL_SLUG
  ? window.VSN_INITIAL_SLUG
  : null;
if (initialSlug) {
  openProject(initialSlug, false, true);
} else if (resolveProjectFromLocation()) {
  handleRouteChange(true);
}

// =========================================================
// 5. LOGICA CUSTOM VIDEO CONTROLS UNIFICATA
// =========================================================
function togglePlayPause(btn) {
  const card = btn.closest('.video-card');
  const vid = card ? card.querySelector('video') : null;
  if (!vid) return;
  const iPlay = btn.querySelector('.icon-play');
  const iPause = btn.querySelector('.icon-pause');
  if (vid.paused) {
    vid.play();
    if (iPlay) iPlay.style.display = 'none';
    if (iPause) iPause.style.display = 'block';
  } else {
    vid.pause();
    if (iPlay) iPlay.style.display = 'block';
    if (iPause) iPause.style.display = 'none';
  }
}

function toggleMute(btn) {
  const card = btn.closest('.video-card');
  const vid = card ? card.querySelector('video') : null;
  if (!vid) return;
  const iMuted = btn.querySelector('.icon-muted');
  const iUnmuted = btn.querySelector('.icon-unmuted');
  vid.muted = !vid.muted;
  if (vid.muted) {
    if (iMuted) iMuted.style.display = 'block';
    if (iUnmuted) iUnmuted.style.display = 'none';
  } else {
    if (iMuted) iMuted.style.display = 'none';
    if (iUnmuted) iUnmuted.style.display = 'block';
  }
}

function toggleFS(btn) {
  const card = btn.closest('.video-card');
  const vid = card ? card.querySelector('video') : null;
  if (!vid) return;
  if (vid.requestFullscreen) vid.requestFullscreen();
  else if (vid.webkitRequestFullscreen) vid.webkitRequestFullscreen();
  else if (vid.msRequestFullscreen) vid.msRequestFullscreen();
}

// =========================================================
// 6. LIGHTBOX 2.0 (GALLERIA, ZOOM 2X DESKTOP/MOBILE, TASTIERA & SWIPE)
// =========================================================
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCounter = document.getElementById('lightbox-counter');

let currentGallery = [];
let currentLightboxIndex = 0;
let isLightboxZoomed = false;
let zoomOriginX = 50;
let zoomOriginY = 50;

function resetLightboxZoom() {
  isLightboxZoomed = false;
  zoomOriginX = 50;
  zoomOriginY = 50;
  lightboxImg.classList.remove('zoomed');
  lightboxImg.style.transformOrigin = '50% 50%';
}

function updateLightboxSlide() {
  if (!currentGallery.length) return;
  resetLightboxZoom();
  const item = currentGallery[currentLightboxIndex];
  lightboxImg.src = resolveAsset(item.src);
  const cur = String(currentLightboxIndex + 1).padStart(2, '0');
  const tot = String(currentGallery.length).padStart(2, '0');
  lightboxCounter.textContent = `${cur} / ${tot}`;
}

function openLightbox(projectId, imgIdx = 0) {
  const project = PROJECTS.find(p => p.id === projectId);
  if (!project) return;
  currentGallery = (project.media || []).filter(m => m.type === 'image');
  currentLightboxIndex = Math.max(0, Math.min(imgIdx, currentGallery.length - 1));
  updateLightboxSlide();
  document.body.classList.add('lightbox-open');
  lightbox.classList.add('active');
}

function stepLightbox(dir) {
  if (!currentGallery.length) return;
  currentLightboxIndex = (currentLightboxIndex + dir + currentGallery.length) % currentGallery.length;
  updateLightboxSlide();
}

function closeLightbox() {
  resetLightboxZoom();
  lightbox.classList.remove('active');
  document.body.classList.remove('lightbox-open');
  setTimeout(() => {
    if (!lightbox.classList.contains('active')) {
      lightboxImg.src = '';
    }
  }, 300);
}

let suppressZoomClick = false;
lightboxImg.addEventListener('click', (e) => {
  e.stopPropagation();
  if (suppressZoomClick) {
    suppressZoomClick = false;
    return;
  }
  if (!isLightboxZoomed) {
    const rect = lightboxImg.getBoundingClientRect();
    zoomOriginX = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    zoomOriginY = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    lightboxImg.style.transformOrigin = `${zoomOriginX}% ${zoomOriginY}%`;
    lightboxImg.classList.add('zoomed');
    isLightboxZoomed = true;
  } else {
    resetLightboxZoom();
  }
});

lightboxImg.addEventListener('mousemove', (e) => {
  if (!isLightboxZoomed) return;
  const rect = lightboxImg.getBoundingClientRect();
  const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
  zoomOriginX = xPct;
  zoomOriginY = yPct;
  lightboxImg.style.transformOrigin = `${xPct}% ${yPct}%`;
});

document.addEventListener('keydown', (e) => {
  if (lightbox.classList.contains('active')) {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') stepLightbox(-1);
    else if (e.key === 'ArrowRight') stepLightbox(1);
  } else if (e.key === 'Escape') {
    closeMenus();
  }
});

let touchStartX = 0;
let touchStartY = 0;

lightbox.addEventListener('touchstart', (e) => {
  if (e.touches.length !== 1) return;
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

lightbox.addEventListener('touchmove', (e) => {
  if (!isLightboxZoomed || e.touches.length !== 1) return;
  const dx = e.touches[0].clientX - touchStartX;
  const dy = e.touches[0].clientY - touchStartY;
  if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
    suppressZoomClick = true;
  }
  const rect = lightboxImg.getBoundingClientRect();
  zoomOriginX = Math.max(0, Math.min(100, zoomOriginX - (dx / rect.width) * 140));
  zoomOriginY = Math.max(0, Math.min(100, zoomOriginY - (dy / rect.height) * 140));
  lightboxImg.style.transformOrigin = `${zoomOriginX}% ${zoomOriginY}%`;
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

lightbox.addEventListener('touchend', (e) => {
  if (isLightboxZoomed) return;
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(diff) > 45) {
    stepLightbox(diff < 0 ? 1 : -1);
  }
}, { passive: true });

// =========================================================
// 7. GESTIONE INTELLIGENTE EMAIL (CLICK-TO-COPY DESKTOP + MAILTO MOBILE)
// =========================================================
function handleEmailClick(event, el) {
  const email = 'vsn.architecture@gmail.com';
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.matchMedia('(pointer: coarse)').matches;

  if (!isMobile) {
    event.preventDefault();
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(email).catch(() => {});
  } else {
    const tmp = document.createElement('textarea');
    tmp.value = email;
    tmp.style.position = 'fixed';
    tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(tmp);
  }

  const textDef = el.querySelector('.text-default');
  const textHov = el.querySelector('.text-hover');
  clearTimeout(el._copyTimer);

  if (textDef && textHov) {
    if (!el._origDef) el._origDef = textDef.textContent;
    if (!el._origHov) el._origHov = textHov.textContent;
    textDef.textContent = 'Copied ✓';
    textHov.textContent = 'Copied — ' + email + ' ✓';
    el._copyTimer = setTimeout(() => {
      textDef.textContent = el._origDef;
      textHov.textContent = el._origHov;
    }, 2200);
  } else {
    if (!el._origText) el._origText = el.textContent;
    el.textContent = 'Copied (' + email + ') ✓';
    el._copyTimer = setTimeout(() => {
      el.textContent = el._origText;
    }, 2200);
  }
}
