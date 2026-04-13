// ui.js - DOM Component rendering & manipulations

export function renderFolders(folders, activeFolderId, onClick) {
    const list = document.getElementById('folder-list');
    list.innerHTML = '';
    folders.forEach(f => {
        const li = document.createElement('li');
        li.dataset.id = f.id;
        li.dataset.view = 'dashboard';
        if (f.id === activeFolderId) li.classList.add('active');
        
        li.innerHTML = `<i data-lucide="folder"></i> <span class="truncate">${f.name}</span>`;
        li.addEventListener('click', () => onClick(f.id));
        list.appendChild(li);
    });
    lucide.createIcons();
}

export function renderTags(tags) {
    const list = document.getElementById('tag-list');
    list.innerHTML = '';
    tags.forEach(t => {
        const span = document.createElement('span');
        span.className = 'tag-badge';
        span.textContent = '#' + t.name;
        list.appendChild(span);
    });
}

export function renderPDFGrid(pdfs, isListView, onOpen, onToggleFav) {
    const container = document.getElementById('pdf-grid');
    container.innerHTML = '';
    
    if(pdfs.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i data-lucide="file-question" class="icon-xl"></i>
                <h3>No PDFs found</h3>
                <p>Try clearing your search or upload a new file.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    container.className = isListView ? 'pdf-container list-layout' : 'pdf-container grid-layout';

    pdfs.forEach(pdf => {
        const card = document.createElement('div');
        card.className = 'pdf-card';
        card.onclick = (e) => {
            // Prevent opening if clicking on favorite btn
            if(e.target.closest('.btn-fav')) return;
            onOpen(pdf.id);
        };

        const thumb = document.createElement('div');
        thumb.className = 'pdf-thumb-wrapper';
        thumb.innerHTML = `<i data-lucide="file-text" class="pdf-thumb-icon"></i>`; // Placeholder for actual canvas thumbnail
        
        // Eventually render first page canvas here via pdf.js but skipping for performance unless viewed

        const info = document.createElement('div');
        info.className = 'pdf-info';
        
        const d = new Date(pdf.dateAdded);
        const dateStr = d.toLocaleDateString();
        
        info.innerHTML = `
            <div class="pdf-title truncate" title="${pdf.name}">${pdf.name}</div>
            <div class="pdf-meta">
                <i data-lucide="calendar" style="width:12px; height:12px;"></i> ${dateStr}
            </div>
            ${pdf.lastPage > 1 ? `<div class="pdf-meta" style="color:var(--brand);"><i data-lucide="book-open" style="width:12px; height:12px;"></i> Pg ${pdf.lastPage}</div>` : ''}
        `;

        const actions = document.createElement('div');
        actions.className = 'card-actions';
        
        const favBtn = document.createElement('button');
        favBtn.className = `icon-button-small btn-fav ${pdf.isFavorite ? 'is-fav' : ''}`;
        favBtn.innerHTML = `<i data-lucide="star" ${pdf.isFavorite ? 'fill="currentColor"' : ''}></i>`;
        favBtn.title = "Toggle Favorite";
        favBtn.onclick = (e) => {
            e.stopPropagation();
            onToggleFav(pdf.id, !pdf.isFavorite);
        };
        actions.appendChild(favBtn);

        card.appendChild(thumb);
        card.appendChild(info);
        card.appendChild(actions);
        container.appendChild(card);
    });

    lucide.createIcons();
}

// Minimal generic modal 
export function promptModal(title, placeholder, onSave) {
    const modal = document.getElementById('generic-modal');
    document.getElementById('modal-title').textContent = title;
    const input = document.getElementById('modal-input');
    input.placeholder = placeholder;
    input.value = '';
    modal.classList.remove('hidden');
    input.focus();

    const saveBtn = document.getElementById('modal-confirm');
    const cancelBtn = document.getElementById('modal-cancel');
    
    // cleanup listeners
    const cleanup = () => {
        modal.classList.add('hidden');
        saveBtn.replaceWith(saveBtn.cloneNode(true));
        cancelBtn.replaceWith(cancelBtn.cloneNode(true));
    };

    document.getElementById('modal-confirm').addEventListener('click', () => {
        if(input.value.trim()){
            onSave(input.value.trim());
        }
        cleanup();
    });
    
    document.getElementById('modal-cancel').addEventListener('click', cleanup);
}
