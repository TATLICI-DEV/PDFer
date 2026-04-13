// db.js - Handles local IndexedDB storage via localforage

// Ensure localforage uses IndexedDB
localforage.config({
    name: 'PDFStudyManager',
    storeName: 'datastore'
});

// Initialize default state if empty
export async function initDB() {
    const folders = await localforage.getItem('folders');
    if (!folders) {
        await localforage.setItem('folders', [
            { id: 'f1', name: 'Macroeconomics' },
            { id: 'f2', name: 'Assignments' }
        ]);
    }
    
    const tags = await localforage.getItem('tags');
    if (!tags) {
        await localforage.setItem('tags', [
            { id: 't1', name: 'Exam' },
            { id: 't2', name: 'Review' },
            { id: 't3', name: 'Important' }
        ]);
    }

    const pdfs = await localforage.getItem('pdfs');
    if (!pdfs) {
        await localforage.setItem('pdfs', []);
    }
}

// PDF Operations
export async function addPDF(fileBlob, fileName) {
    const pdfs = await getPDFs();
    const newPdf = {
        id: 'pdf_' + Date.now() + '_' + Math.floor(Math.random()*1000),
        name: fileName,
        blob: fileBlob,
        dateAdded: Date.now(),
        lastOpened: Date.now(),
        folderId: null,
        tags: [],
        isFavorite: false,
        lastPage: 1,
        totalPages: 0
    };
    pdfs.push(newPdf);
    await localforage.setItem('pdfs', pdfs);
    return newPdf;
}

export async function getPDFs() {
    return (await localforage.getItem('pdfs')) || [];
}

export async function getPDF(id) {
    const pdfs = await getPDFs();
    return pdfs.find(p => p.id === id);
}

export async function updatePDF(id, updates) {
    const pdfs = await getPDFs();
    const idx = pdfs.findIndex(p => p.id === id);
    if (idx !== -1) {
        pdfs[idx] = { ...pdfs[idx], ...updates };
        await localforage.setItem('pdfs', pdfs);
        return pdfs[idx];
    }
    return null;
}

export async function deletePDF(id) {
    let pdfs = await getPDFs();
    pdfs = pdfs.filter(p => p.id !== id);
    await localforage.setItem('pdfs', pdfs);
}

// Folder Operations
export async function getFolders() {
    return (await localforage.getItem('folders')) || [];
}

export async function addFolder(name) {
    const folders = await getFolders();
    const newFolder = { id: 'f_' + Date.now(), name };
    folders.push(newFolder);
    await localforage.setItem('folders', folders);
    return newFolder;
}

// Tag Operations
export async function getTags() {
    return (await localforage.getItem('tags')) || [];
}

export async function addTag(name) {
    const tags = await getTags();
    const newTag = { id: 't_' + Date.now(), name };
    tags.push(newTag);
    await localforage.setItem('tags', tags);
    return newTag;
}
