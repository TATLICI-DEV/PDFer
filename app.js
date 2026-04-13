// ==========================================
// db.js Logic
// ==========================================
localforage.config({ name: 'PDFStudyManager', storeName: 'datastore' });

async function initDB() {
    const folders = await localforage.getItem('folders');
    if (!folders) await localforage.setItem('folders', [{ id: 'f1', name: 'Mikroekonomi' }, { id: 'f2', name: 'Ödevler' }]);
    
    const tags = await localforage.getItem('tags');
    if (!tags) await localforage.setItem('tags', [{ id: 't1', name: 'Sınav' }, { id: 't2', name: 'Tekrar' }, { id: 't3', name: 'Önemli' }]);

    const pdfs = await localforage.getItem('pdfs');
    if (!pdfs) await localforage.setItem('pdfs', []);
}

async function addPDF(fileBlob, fileName) {
    const pdfs = await getPDFs();
    const newPdf = {
        id: 'pdf_' + Date.now() + '_' + Math.floor(Math.random()*1000),
        name: fileName, blob: fileBlob, dateAdded: Date.now(),
        lastOpened: Date.now(), folderId: null, tags: [],
        isFavorite: false, lastPage: 1, totalPages: 0
    };
    pdfs.push(newPdf);
    await localforage.setItem('pdfs', pdfs);
    return newPdf;
}

async function getPDFs() { return (await localforage.getItem('pdfs')) || []; }
async function updatePDF(id, updates) {
    const pdfs = await getPDFs();
    const idx = pdfs.findIndex(p => p.id === id);
    if (idx !== -1) {
        pdfs[idx] = { ...pdfs[idx], ...updates };
        await localforage.setItem('pdfs', pdfs);
        return pdfs[idx];
    }
    return null;
}
async function deletePDF(id) {
    let pdfs = await getPDFs();
    pdfs = pdfs.filter(p => p.id !== id);
    await localforage.setItem('pdfs', pdfs);
}
async function getFolders() { return (await localforage.getItem('folders')) || []; }
async function addFolder(name) {
    const folders = await getFolders();
    const newFolder = { id: 'f_' + Date.now(), name };
    folders.push(newFolder);
    await localforage.setItem('folders', folders);
    return newFolder;
}
async function getTags() { return (await localforage.getItem('tags')) || []; }
async function addTag(name) {
    const tags = await getTags();
    const newTag = { id: 't_' + Date.now(), name };
    tags.push(newTag);
    await localforage.setItem('tags', tags);
    return newTag;
}


// ==========================================
// ui.js Logic
// ==========================================
function renderFolders(folders, activeFolderId, onClick) {
    const list = document.getElementById('folder-list');
    list.innerHTML = '';
    folders.forEach(f => {
        const li = document.createElement('li');
        li.dataset.id = f.id;
        if (f.id === activeFolderId) li.classList.add('active');
        li.innerHTML = `<i data-lucide="folder"></i> <span class="truncate">${f.name}</span>`;
        li.addEventListener('click', () => onClick(f.id));
        list.appendChild(li);
    });
    lucide.createIcons();
}

function renderTags(tags) {
    const list = document.getElementById('tag-list');
    list.innerHTML = '';
    tags.forEach(t => {
        const span = document.createElement('span');
        span.className = 'tag-badge';
        span.textContent = '#' + t.name;
        list.appendChild(span);
    });
}

function renderPDFGrid(pdfs, isListView, onOpen, onToggleFav) {
    const container = document.getElementById('pdf-grid');
    container.innerHTML = '';
    if(pdfs.length === 0) {
        container.innerHTML = `<div class="empty-state"><i data-lucide="file-question" class="icon-xl"></i><h3>PDF Bulunamadı</h3><p>Tarayıcınıza güvenle bir dosya yükleyin veya sürükleyip bırakın.</p></div>`;
        lucide.createIcons();
        return;
    }

    container.className = isListView ? 'pdf-container list-layout' : 'pdf-container grid-layout';

    pdfs.forEach(pdf => {
        const card = document.createElement('div');
        card.className = 'pdf-card';
        card.onclick = (e) => { if(!e.target.closest('.btn-fav')) onOpen(pdf.id); };

        const thumb = document.createElement('div');
        thumb.className = 'pdf-thumb-wrapper';
        thumb.innerHTML = `<i data-lucide="file-text" class="pdf-thumb-icon"></i>`;

        const info = document.createElement('div');
        info.className = 'pdf-info';
        const d = new Date(pdf.dateAdded);
        const dateStr = d.toLocaleDateString();
        
        info.innerHTML = `
            <div class="pdf-title truncate" title="${pdf.name}">${pdf.name}</div>
            <div class="pdf-meta"><i data-lucide="calendar" style="width:12px; height:12px;"></i> ${dateStr}</div>
            ${pdf.lastPage > 1 ? `<div class="pdf-meta" style="color:var(--brand);"><i data-lucide="book-open" style="width:12px; height:12px;"></i> Pg ${pdf.lastPage}</div>` : ''}
        `;

        const actions = document.createElement('div');
        actions.className = 'card-actions';
        const favBtn = document.createElement('button');
        favBtn.className = `icon-button-small btn-fav ${pdf.isFavorite ? 'is-fav' : ''}`;
        favBtn.innerHTML = `<i data-lucide="star" ${pdf.isFavorite ? 'fill="currentColor"' : ''}></i>`;
        favBtn.onclick = (e) => { e.stopPropagation(); onToggleFav(pdf.id, !pdf.isFavorite); };
        
        actions.appendChild(favBtn);
        card.appendChild(thumb);
        card.appendChild(info);
        card.appendChild(actions);
        container.appendChild(card);
    });
    lucide.createIcons();
}

function promptModal(title, placeholder, onSave) {
    const modal = document.getElementById('generic-modal');
    document.getElementById('modal-title').textContent = title;
    const input = document.getElementById('modal-input');
    input.placeholder = placeholder;
    input.value = '';
    modal.classList.remove('hidden');
    input.focus();

    const saveBtn = document.getElementById('modal-confirm');
    const cancelBtn = document.getElementById('modal-cancel');
    
    const cleanup = () => {
        modal.classList.add('hidden');
        saveBtn.replaceWith(saveBtn.cloneNode(true));
        cancelBtn.replaceWith(cancelBtn.cloneNode(true));
    };

    document.getElementById('modal-confirm').addEventListener('click', () => {
        if(input.value.trim()){ onSave(input.value.trim()); }
        cleanup();
    });
    document.getElementById('modal-cancel').addEventListener('click', cleanup);
}


// ==========================================
// viewer.js Logic
// ==========================================
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let currentPdfDoc = null;
let currentScale = 1.0;
let pageWrappers = [];
let observer = null;
let onPageChangeCallback = null;

async function loadPDFIntoViewer(blob, startPage, onPageChange) {
    const container = document.getElementById('pdf-viewer-container');
    const spinner = document.getElementById('reader-spinner');
    
    if(observer) observer.disconnect();
    container.innerHTML = '';
    container.appendChild(spinner);
    spinner.classList.remove('hidden');
    pageWrappers = [];
    currentPdfDoc = null;
    onPageChangeCallback = onPageChange;

    const arrayBuffer = await blob.arrayBuffer();
    
    try {
        currentPdfDoc = await pdfjsLib.getDocument(arrayBuffer).promise;
        document.getElementById('reader-page-total').textContent = currentPdfDoc.numPages;
        
        for (let num = 1; num <= currentPdfDoc.numPages; num++) {
            const page = await currentPdfDoc.getPage(num);
            
            if (num === 1) {
                const unscaled = page.getViewport({ scale: 1.0 });
                const contWidth = container.clientWidth;
                // Fit EXACTLY to width, subtracting 0 or slight buffer for scrollbar to avoid horizontal scroll
                let fitScale = (contWidth) / unscaled.width;
                if (fitScale < 0.5) fitScale = 0.5;
                if (fitScale > 5.0) fitScale = 5.0;
                currentScale = fitScale;
                const btn = document.getElementById('reader-zoom-reset');
                if(btn) btn.textContent = Math.round(currentScale * 100) + '%';
            }

            const outputScale = window.devicePixelRatio || 1;
            const viewport = page.getViewport({ scale: currentScale });
            
            const wrapper = document.createElement('div');
            wrapper.className = 'pdf-page-wrapper';
            wrapper.dataset.page = num;
            wrapper.id = `reader-page-${num}`;
            wrapper.style.width = `${viewport.width}px`;
            wrapper.style.height = `${viewport.height}px`;
            
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = Math.floor(viewport.width * outputScale);
            canvas.height = Math.floor(viewport.height * outputScale);
            canvas.style.width = '100%';
            canvas.style.height = '100%';
            
            ctx.scale(outputScale, outputScale);
            
            wrapper.appendChild(canvas);
            container.appendChild(wrapper);
            pageWrappers.push({ wrapper, canvas, page });
            
            const renderContext = { canvasContext: ctx, viewport: viewport };
            page.render(renderContext);  
        }
        
        spinner.classList.add('hidden');
        setupScrollObserver(container);
        if(startPage > 1) jumpToPage(startPage);

    } catch (e) {
        spinner.classList.add('hidden');
        container.innerHTML = `<div class="empty-state"><h3>PDF yükleme hatası</h3><p>${e.message}</p></div>`;
    }
}

function setupScrollObserver(container) {
    observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const pageNum = parseInt(entry.target.dataset.page);
                document.getElementById('reader-page-input').value = pageNum;
                if(onPageChangeCallback) onPageChangeCallback(pageNum);
            }
        });
    }, { threshold: 0.3, root: container });

    pageWrappers.forEach(item => observer.observe(item.wrapper));
}

function jumpToPage(num) {
    if(!currentPdfDoc) return;
    const target = document.getElementById(`reader-page-${num}`);
    if(target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setZoom(delta) {
    if(!currentPdfDoc) return;
    
    if (delta === 0) {
        if(pageWrappers.length > 0) {
           const unscaled = pageWrappers[0].page.getViewport({ scale: 1.0 });
           const contWidth = document.getElementById('pdf-viewer-container').clientWidth;
           let fitScale = (contWidth) / unscaled.width;
           if(fitScale < 0.5) fitScale = 0.5;
           currentScale = fitScale;
        }
    } else {
        let newScale = currentScale + delta;
        if(newScale < 0.5) newScale = 0.5;
        if(newScale > 5.0) newScale = 5.0;
        currentScale = newScale;
    }
    
    const btn = document.getElementById('reader-zoom-reset');
    if(btn) btn.textContent = Math.round(currentScale * 100) + '%';
    
    const outputScale = window.devicePixelRatio || 1;
    
    pageWrappers.forEach(item => {
        const viewport = item.page.getViewport({ scale: currentScale });
        item.wrapper.style.width = `${viewport.width}px`;
        item.wrapper.style.height = `${viewport.height}px`;
        
        item.canvas.width = Math.floor(viewport.width * outputScale);
        item.canvas.height = Math.floor(viewport.height * outputScale);
        
        const ctx = item.canvas.getContext('2d');
        ctx.scale(outputScale, outputScale);
        
        item.page.render({ canvasContext: ctx, viewport: viewport });
    });
}


// ==========================================
// app.js Logic (Main)
// ==========================================
const state = {
    pdfs: [], folders: [], tags: [],
    activeView: 'dashboard', 
    activeFilter: { type: 'all', val: null },
    activePdfId: null,
    searchQuery: '',
    isListView: false
};

const els = {
    uploadInput: document.getElementById('upload-input'),
    dropOverlay: document.getElementById('drop-overlay'),
    searchInput: document.getElementById('global-search'),
    gridBtn: document.getElementById('view-grid'),
    listBtn: document.getElementById('view-list'),
    dashView: document.getElementById('view-dashboard'),
    readerView: document.getElementById('view-reader'),
    sidebar: document.getElementById('sidebar'),
    addFolderBtn: document.getElementById('add-folder-btn'),
    addTagBtn: document.getElementById('add-tag-btn')
};

document.addEventListener('DOMContentLoaded', async () => {
    lucide.createIcons();
    await initDB();
    await loadInitialData();
    setupEventListeners();
    applyTheme();
});

async function loadInitialData() {
    state.pdfs = await getPDFs();
    state.folders = await getFolders();
    state.tags = await getTags();
    refreshUI();
}

function refreshUI() {
    let filtered = [...state.pdfs];
    if(state.searchQuery) {
        filtered = filtered.filter(p => p.name.toLowerCase().includes(state.searchQuery.toLowerCase()));
    }
    
    if(state.activeFilter.type === 'fav') {
        filtered = filtered.filter(p => p.isFavorite);
    } else if(state.activeFilter.type === 'folder') {
        filtered = filtered.filter(p => p.folderId === state.activeFilter.val);
    } else if(state.activeFilter.type === 'recent') {
        filtered.sort((a,b) => b.lastOpened - a.lastOpened);
    }

    renderPDFGrid(filtered, state.isListView, openReader, toggleFavorite);
    renderFolders(state.folders, state.activeFilter.type === 'folder' ? state.activeFilter.val : null, (fid) => setFilter('folder', fid));
    renderTags(state.tags);
    
    const storageText = document.getElementById('storage-text');
    const storageFill = document.getElementById('storage-fill');
    storageText.textContent = `${state.pdfs.length} dosya yerel kaydedildi`;
    storageFill.style.width = Math.min((state.pdfs.length / 50) * 100, 100) + '%';
}

function setupEventListeners() {
    els.uploadInput.addEventListener('change', async (e) => {
        if(e.target.files.length > 0) {
            for(let file of e.target.files) {
                if(file.type === 'application/pdf') await addPDF(file, file.name);
            }
            await loadInitialData();
        }
    });

    window.addEventListener('dragover', (e) => { e.preventDefault(); els.dropOverlay.classList.remove('hidden'); });
    window.addEventListener('dragleave', (e) => { if(e.target === els.dropOverlay) els.dropOverlay.classList.add('hidden'); });
    window.addEventListener('drop', async (e) => {
        e.preventDefault();
        els.dropOverlay.classList.add('hidden');
        if(e.dataTransfer.files) {
            for(let file of e.dataTransfer.files) {
                if(file.type === 'application/pdf') await addPDF(file, file.name);
            }
            await loadInitialData();
        }
    });

    document.getElementById('sidebar-toggle').addEventListener('click', () => { els.sidebar.classList.toggle('collapsed'); });

    document.getElementById('nav-all').addEventListener('click', (e) => { setFilter('all', null); setActiveNav(e.currentTarget); });
    document.getElementById('nav-favorites').addEventListener('click', (e) => { setFilter('fav', null); setActiveNav(e.currentTarget); });
    document.getElementById('nav-recent').addEventListener('click', (e) => { setFilter('recent', null); setActiveNav(e.currentTarget); });

    document.getElementById('theme-toggle').addEventListener('click', () => {
        const h = document.documentElement;
        h.dataset.theme = h.dataset.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', h.dataset.theme);
        applyTheme();
    });

    els.searchInput.addEventListener('input', (e) => { state.searchQuery = e.target.value; refreshUI(); });

    els.gridBtn.addEventListener('click', () => { state.isListView = false; els.gridBtn.classList.add('active'); els.listBtn.classList.remove('active'); refreshUI(); });
    els.listBtn.addEventListener('click', () => { state.isListView = true; els.listBtn.classList.add('active'); els.gridBtn.classList.remove('active'); refreshUI(); });

    els.addFolderBtn.addEventListener('click', () => { promptModal('Klasör Oluştur', 'Örn., Mikroekonomi', async (name) => { await addFolder(name); await loadInitialData(); }); });
    els.addTagBtn.addEventListener('click', () => { promptModal('Etiket Oluştur', 'Örn., Acil', async (name) => { await addTag(name); await loadInitialData(); }); });
    
    document.getElementById('reader-zoom-in').addEventListener('click', () => setZoom(0.25));
    document.getElementById('reader-zoom-out').addEventListener('click', () => setZoom(-0.25));
    document.getElementById('reader-zoom-reset').addEventListener('click', () => setZoom(0));
    document.getElementById('reader-page-input').addEventListener('change', (e) => { jumpToPage(parseInt(e.target.value)); });

    document.getElementById('back-to-dashboard').addEventListener('click', () => { switchView('dashboard'); });
    document.getElementById('reader-info').addEventListener('click', () => { document.getElementById('reader-info-panel').classList.toggle('hidden'); });
    
    document.getElementById('reader-favorite').addEventListener('click', async () => {
        if(!state.activePdfId) return;
        const p = state.pdfs.find(x => x.id === state.activePdfId);
        await toggleFavorite(state.activePdfId, !p.isFavorite);
        document.getElementById('reader-favorite').innerHTML = `<i data-lucide="star" ${!p.isFavorite ? 'fill="currentColor"' : ''}></i>`;
        lucide.createIcons();
    });

    document.getElementById('delete-pdf-btn').addEventListener('click', async () => {
        if(confirm("Bu PDF dosyasını tamamen silmek istediğinize emin misiniz?")) {
            await deletePDF(state.activePdfId);
            state.activePdfId = null;
            await loadInitialData();
            switchView('dashboard');
        }
    });

    document.getElementById('detail-filename').addEventListener('change', async (e) => {
        if(state.activePdfId) {
            await updatePDF(state.activePdfId, { name: e.target.value });
            await loadInitialData();
            document.getElementById('reader-title').textContent = e.target.value;
        }
    });
    
    document.getElementById('detail-folder').addEventListener('change', async (e) => {
        if(state.activePdfId) {
            await updatePDF(state.activePdfId, { folderId: e.target.value });
            await loadInitialData();
        }
    });

    // Resize observer to re-calculate zoom 0 (fit width) on window resize
    let resizeTimer;
    window.addEventListener('resize', () => {
        if (state.activeView === 'reader' && currentPdfDoc) {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                setZoom(0);
            }, 300); // 300ms debounce
        }
    });
}

function setActiveNav(el) {
    document.querySelectorAll('.nav-links li').forEach(l => l.classList.remove('active'));
    el.classList.add('active');
}

function setFilter(type, val) {
    state.activeFilter = { type, val };
    state.searchQuery = '';
    els.searchInput.value = '';
    switchView('dashboard');
    refreshUI();
}

function applyTheme() {
    const t = localStorage.getItem('theme') || 'light';
    document.documentElement.dataset.theme = t;
    document.getElementById('theme-text').textContent = t === 'dark' ? 'Açık Mod' : 'Karanlık Mod';
    document.getElementById('theme-toggle').innerHTML = `<i data-lucide="${t==='dark' ? 'sun' : 'moon'}"></i> <span id="theme-text">${t==='dark' ? 'Açık Mod' : 'Karanlık Mod'}</span>`;
    lucide.createIcons();
}

async function toggleFavorite(id, isFav) {
    await updatePDF(id, { isFavorite: isFav });
    await loadInitialData();
}

async function openReader(id) {
    const pdf = state.pdfs.find(p => p.id === id);
    if(!pdf) return;
    state.activePdfId = id;
    
    await updatePDF(id, { lastOpened: Date.now() });
    
    document.getElementById('reader-title').textContent = pdf.name;
    document.getElementById('detail-filename').value = pdf.name;
    document.getElementById('reader-favorite').innerHTML = `<i data-lucide="star" ${pdf.isFavorite ? 'fill="currentColor" style="color:var(--warning)"' : ''}></i>`;

    const select = document.getElementById('detail-folder');
    select.innerHTML = '<option value="">Yok</option>';
    state.folders.forEach(f => { select.innerHTML += `<option value="${f.id}" ${f.id === pdf.folderId ? 'selected' : ''}>${f.name}</option>`; });

    switchView('reader');

    loadPDFIntoViewer(pdf.blob, pdf.lastPage, async (pageNum) => {
        pdf.lastPage = pageNum;
        await updatePDF(id, { lastPage: pageNum });
        const ptgt = document.getElementById('detail-progress');
        const ptxt = document.getElementById('detail-progress-text');
        const count = document.getElementById('reader-page-total').textContent;
        ptgt.style.width = (pageNum / parseInt(count)) * 100 + '%';
        ptxt.textContent = `${pageNum} / ${count} sayfa okundu`;
    });
}

function switchView(viewName) {
    if(viewName === 'dashboard') {
        els.dashView.classList.add('active');
        els.dashView.classList.remove('hidden');
        els.readerView.classList.remove('active');
        els.readerView.classList.add('hidden');
    } else {
        els.readerView.classList.add('active');
        els.readerView.classList.remove('hidden');
        els.dashView.classList.remove('active');
        els.dashView.classList.add('hidden');
    }
    state.activeView = viewName;
    lucide.createIcons();
}
