// viewer.js - Handles PDF.js rendering logic

pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let currentPdfDoc = null;
let currentScale = 1.0;
let pageWrappers = [];
let observer = null;
let onPageChangeCallback = null;

export async function loadPDFIntoViewer(blob, startPage, onPageChange) {
    const container = document.getElementById('pdf-viewer-container');
    const spinner = document.getElementById('reader-spinner');
    
    // Cleanup prior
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
        
        // Render all pages
        for (let num = 1; num <= currentPdfDoc.numPages; num++) {
            const page = await currentPdfDoc.getPage(num);
            const viewport = page.getViewport({ scale: currentScale * 1.5 });
            
            const wrapper = document.createElement('div');
            wrapper.className = 'pdf-page-wrapper';
            wrapper.dataset.page = num;
            wrapper.id = `reader-page-${num}`;
            wrapper.style.width = `${viewport.width}px`;
            wrapper.style.height = `${viewport.height}px`;
            
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            canvas.style.width = '100%';
            canvas.style.height = '100%';
            
            wrapper.appendChild(canvas);
            container.appendChild(wrapper);
            
            pageWrappers.push({ wrapper, canvas, page });
            
            const renderContext = { canvasContext: ctx, viewport: viewport };
            page.render(renderContext); // Non-blocking
        }
        
        spinner.classList.add('hidden');
        setupScrollObserver(container);
        
        if(startPage > 1) jumpToPage(startPage);

    } catch (e) {
        console.error(e);
        spinner.classList.add('hidden');
        container.innerHTML = `<div class="empty-state"><h3>Error loading PDF</h3><p>${e.message}</p></div>`;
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

export function jumpToPage(num) {
    if(!currentPdfDoc) return;
    const target = document.getElementById(`reader-page-${num}`);
    if(target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

export function setZoom(delta) {
    if(!currentPdfDoc) return;
    let newScale = currentScale + delta;
    if(newScale < 0.5) newScale = 0.5;
    if(newScale > 3.0) newScale = 3.0;
    
    currentScale = newScale;
    document.getElementById('reader-zoom-level').textContent = Math.round(currentScale * 100) + '%';
    
    // Rerender/Scale wrappers
    pageWrappers.forEach(item => {
        const viewport = item.page.getViewport({ scale: currentScale * 1.5 });
        item.wrapper.style.width = `${viewport.width}px`;
        item.wrapper.style.height = `${viewport.height}px`;
    });
}
