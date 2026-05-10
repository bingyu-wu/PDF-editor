// PDF 處理應用程式
class PDFProcessor {
    constructor() {
        this.mode = 'split'; // 'split', 'merge', 'pdfToImage', 'imageToPdf'
        this.files = [];
        this.currentFileId = 0;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupPdfJs();
    }

    setupPdfJs() {
        // 設定 PDF.js worker
        if (typeof pdfjsLib !== 'undefined') {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 
                'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
        }
    }

    setupEventListeners() {
        // 模式切換
        document.getElementById('splitModeBtn').addEventListener('click', () => this.switchMode('split'));
        document.getElementById('mergeModeBtn').addEventListener('click', () => this.switchMode('merge'));
        document.getElementById('pdfToImageModeBtn').addEventListener('click', () => this.switchMode('pdfToImage'));
        document.getElementById('imageToPdfModeBtn').addEventListener('click', () => this.switchMode('imageToPdf'));

        // 檔案上傳
        const fileInput = document.getElementById('fileInput');
        const uploadArea = document.getElementById('uploadArea');
        const selectFileBtn = document.getElementById('selectFileBtn');

        fileInput.addEventListener('change', (e) => this.handleFileSelect(e.target.files));
        
        selectFileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.click();
        });
        
        uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        uploadArea.addEventListener('drop', (e) => this.handleDrop(e));

        // 拆分選項
        document.querySelectorAll('input[name="splitType"]').forEach(radio => {
            radio.addEventListener('change', () => this.toggleRangeInput());
        });

        // 圖片品質滑桿
        const qualitySlider = document.getElementById('imageQuality');
        if (qualitySlider) {
            qualitySlider.addEventListener('input', (e) => {
                document.getElementById('qualityValue').textContent = e.target.value;
            });
        }

        // 執行按鈕
        document.getElementById('executeSplitBtn').addEventListener('click', () => this.executeSplit());
        document.getElementById('executeMergeBtn').addEventListener('click', () => this.executeMerge());
        document.getElementById('executePdfToImageBtn').addEventListener('click', () => this.executePdfToImage());
        document.getElementById('executeImageToPdfBtn').addEventListener('click', () => this.executeImageToPdf());
    }

    switchMode(mode) {
        this.mode = mode;
        this.files = [];
        this.updateUI();

        // 更新按鈕狀態
        const buttons = {
            split: document.getElementById('splitModeBtn'),
            merge: document.getElementById('mergeModeBtn'),
            pdfToImage: document.getElementById('pdfToImageModeBtn'),
            imageToPdf: document.getElementById('imageToPdfModeBtn')
        };
        
        // 重置所有按鈕
        Object.values(buttons).forEach(btn => {
            btn.classList.remove('active', 'btn-primary');
            btn.classList.add('btn-outline-primary');
        });
        
        // 啟用當前按鈕
        buttons[mode].classList.add('active', 'btn-primary');
        buttons[mode].classList.remove('btn-outline-primary');

        // 更新檔案輸入設定
        const fileInput = document.getElementById('fileInput');
        const uploadHint = document.getElementById('uploadHint');
        
        // 重置檔案輸入的值，讓使用者可以重新選擇相同的檔案
        fileInput.value = '';
        
        if (mode === 'split' || mode === 'pdfToImage') {
            fileInput.removeAttribute('multiple');
            fileInput.setAttribute('accept', '.pdf');
            uploadHint.textContent = '拖放 PDF 檔案到此處，或點擊上傳';
        } else if (mode === 'merge') {
            fileInput.setAttribute('multiple', 'multiple');
            fileInput.setAttribute('accept', '.pdf');
            uploadHint.textContent = '拖放多個 PDF 檔案到此處，或點擊上傳';
        } else if (mode === 'imageToPdf') {
            fileInput.setAttribute('multiple', 'multiple');
            fileInput.setAttribute('accept', 'image/*');
            uploadHint.textContent = '拖放圖片檔案到此處，或點擊上傳';
        }
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.add('drag-over');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.remove('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.remove('drag-over');
        this.handleFileSelect(e.dataTransfer.files);
    }

    async handleFileSelect(files) {
        if (!files || files.length === 0) return;

        // 驗證檔案
        for (let file of files) {
            if (!this.validateFile(file)) continue;
            
            try {
                const fileInfo = await this.processFile(file);
                this.files.push(fileInfo);
            } catch (error) {
                this.showError(`處理檔案 ${file.name} 時發生錯誤：${error.message}`);
            }
        }

        this.updateUI();
    }

    validateFile(file) {
        // 根據模式檢查檔案類型
        if (this.mode === 'imageToPdf') {
            if (!file.type.startsWith('image/')) {
                this.showError(`${file.name} 不是有效的圖片檔案`);
                return false;
            }
        } else {
            if (file.type !== 'application/pdf') {
                this.showError(`${file.name} 不是有效的 PDF 檔案`);
                return false;
            }
        }

        // 檢查檔案大小 (50MB)
        const maxSize = 50 * 1024 * 1024;
        if (file.size > maxSize) {
            this.showError(`${file.name} 檔案大小超過 50MB 限制`);
            return false;
        }

        return true;
    }

    async processFile(file) {
        const fileInfo = {
            id: ++this.currentFileId,
            file: file,
            name: file.name,
            size: file.size
        };

        if (this.mode === 'imageToPdf') {
            // 處理圖片檔案
            const arrayBuffer = await file.arrayBuffer();
            fileInfo.arrayBuffer = arrayBuffer;
            fileInfo.type = 'image';
            
            // 載入圖片以獲取尺寸
            const img = await this.loadImage(file);
            fileInfo.width = img.width;
            fileInfo.height = img.height;
        } else {
            // 處理 PDF 檔案
            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
            const pageCount = pdfDoc.getPageCount();
            
            fileInfo.pageCount = pageCount;
            fileInfo.arrayBuffer = arrayBuffer;
            fileInfo.type = 'pdf';
        }

        return fileInfo;
    }

    loadImage(file) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = URL.createObjectURL(file);
        });
    }

    updateUI() {
        const fileListContainer = document.getElementById('fileListContainer');
        const fileList = document.getElementById('fileList');
        const splitOptions = document.getElementById('splitOptions');
        const mergeOptions = document.getElementById('mergeOptions');
        const pdfToImageOptions = document.getElementById('pdfToImageOptions');
        const imageToPdfOptions = document.getElementById('imageToPdfOptions');
        const resultContainer = document.getElementById('resultContainer');

        // 隱藏結果
        resultContainer.classList.add('d-none');

        if (this.files.length === 0) {
            fileListContainer.classList.add('d-none');
            splitOptions.classList.add('d-none');
            mergeOptions.classList.add('d-none');
            pdfToImageOptions.classList.add('d-none');
            imageToPdfOptions.classList.add('d-none');
            return;
        }

        // 顯示檔案列表
        fileListContainer.classList.remove('d-none');
        fileList.innerHTML = '';

        this.files.forEach((fileInfo, index) => {
            const fileItem = this.createFileItem(fileInfo, index);
            fileList.appendChild(fileItem);
        });

        // 顯示對應的選項面板
        splitOptions.classList.add('d-none');
        mergeOptions.classList.add('d-none');
        pdfToImageOptions.classList.add('d-none');
        imageToPdfOptions.classList.add('d-none');

        if (this.mode === 'split') {
            splitOptions.classList.remove('d-none');
        } else if (this.mode === 'merge') {
            mergeOptions.classList.remove('d-none');
        } else if (this.mode === 'pdfToImage') {
            pdfToImageOptions.classList.remove('d-none');
        } else if (this.mode === 'imageToPdf') {
            imageToPdfOptions.classList.remove('d-none');
        }
    }

    createFileItem(fileInfo, index) {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.setAttribute('data-id', fileInfo.id);
        
        if (this.mode === 'merge' || this.mode === 'imageToPdf') {
            div.setAttribute('draggable', 'true');
            div.addEventListener('dragstart', (e) => this.handleFileDragStart(e, index));
            div.addEventListener('dragover', (e) => this.handleFileDragOver(e));
            div.addEventListener('drop', (e) => this.handleFileDrop(e, index));
        }

        const sizeInMB = (fileInfo.size / (1024 * 1024)).toFixed(2);
        const icon = fileInfo.type === 'image' ? 'bi-file-image-fill' : 'bi-file-pdf-fill';
        
        let metaInfo = '';
        if (fileInfo.type === 'pdf') {
            metaInfo = `頁數：${fileInfo.pageCount} | 大小：${sizeInMB} MB`;
        } else {
            metaInfo = `尺寸：${fileInfo.width} × ${fileInfo.height} | 大小：${sizeInMB} MB`;
        }

        div.innerHTML = `
            <div class="file-item-icon">
                <i class="bi ${icon}"></i>
            </div>
            <div class="file-item-info">
                <div class="file-item-name">${fileInfo.name}</div>
                <div class="file-item-meta">${metaInfo}</div>
            </div>
            <div class="file-item-actions">
                ${(this.mode === 'merge' || this.mode === 'imageToPdf') ? '<button class="btn btn-sm btn-secondary move-handle"><i class="bi bi-grip-vertical"></i></button>' : ''}
                <button class="btn btn-sm btn-danger" onclick="app.removeFile(${fileInfo.id})">
                    <i class="bi bi-trash"></i> 移除
                </button>
            </div>
        `;

        return div;
    }

    handleFileDragStart(e, index) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', index);
        e.target.classList.add('dragging');
    }

    handleFileDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }

    handleFileDrop(e, dropIndex) {
        e.preventDefault();
        const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
        
        if (dragIndex !== dropIndex) {
            const draggedFile = this.files[dragIndex];
            this.files.splice(dragIndex, 1);
            this.files.splice(dropIndex, 0, draggedFile);
            this.updateUI();
        }

        document.querySelectorAll('.file-item').forEach(item => {
            item.classList.remove('dragging');
        });
    }

    removeFile(fileId) {
        this.files = this.files.filter(f => f.id !== fileId);
        this.updateUI();
    }

    toggleRangeInput() {
        const rangeInputContainer = document.getElementById('rangeInputContainer');
        const splitRange = document.getElementById('splitRange');
        
        if (splitRange.checked) {
            rangeInputContainer.classList.remove('d-none');
        } else {
            rangeInputContainer.classList.add('d-none');
        }
    }

    async executeSplit() {
        if (this.files.length === 0) {
            this.showError('請先上傳 PDF 檔案');
            return;
        }

        const fileInfo = this.files[0];
        const splitAll = document.getElementById('splitAll').checked;
        
        try {
            this.showProgress(true, '準備拆分...');
            
            let ranges = [];
            if (splitAll) {
                // 全部拆分
                for (let i = 1; i <= fileInfo.pageCount; i++) {
                    ranges.push({ start: i, end: i });
                }
            } else {
                // 自訂範圍拆分
                const rangeInput = document.getElementById('rangeInput').value;
                ranges = this.parseRanges(rangeInput, fileInfo.pageCount);
                
                if (ranges.length === 0) {
                    throw new Error('請輸入有效的頁面範圍');
                }
            }

            const results = await this.splitPDF(fileInfo, ranges);
            this.showResults(results);
            
        } catch (error) {
            this.showError(`拆分失敗：${error.message}`);
        } finally {
            this.showProgress(false);
        }
    }

    parseRanges(input, maxPage) {
        const ranges = [];
        const parts = input.split(',').map(s => s.trim());
        
        for (let part of parts) {
            if (part.includes('-')) {
                const [start, end] = part.split('-').map(n => parseInt(n.trim()));
                if (isNaN(start) || isNaN(end) || start < 1 || end > maxPage || start > end) {
                    throw new Error(`無效的範圍：${part}`);
                }
                ranges.push({ start, end });
            } else {
                const page = parseInt(part);
                if (isNaN(page) || page < 1 || page > maxPage) {
                    throw new Error(`無效的頁碼：${part}`);
                }
                ranges.push({ start: page, end: page });
            }
        }
        
        return ranges;
    }

    async splitPDF(fileInfo, ranges) {
        const results = [];
        const sourcePdf = await PDFLib.PDFDocument.load(fileInfo.arrayBuffer);
        
        for (let i = 0; i < ranges.length; i++) {
            const range = ranges[i];
            const progress = ((i + 1) / ranges.length) * 100;
            this.updateProgress(progress, `拆分中... (${i + 1}/${ranges.length})`);
            
            const newPdf = await PDFLib.PDFDocument.create();
            const pages = await newPdf.copyPages(sourcePdf, 
                Array.from({ length: range.end - range.start + 1 }, (_, idx) => range.start - 1 + idx)
            );
            
            pages.forEach(page => newPdf.addPage(page));
            
            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            
            const fileName = range.start === range.end 
                ? `${fileInfo.name.replace('.pdf', '')}_page_${range.start}.pdf`
                : `${fileInfo.name.replace('.pdf', '')}_pages_${range.start}-${range.end}.pdf`;
            
            results.push({ name: fileName, blob: blob });
        }
        
        return results;
    }

    async executeMerge() {
        if (this.files.length < 2) {
            this.showError('請至少上傳 2 個 PDF 檔案');
            return;
        }

        try {
            this.showProgress(true, '準備合併...');
            
            const mergedPdf = await PDFLib.PDFDocument.create();
            
            for (let i = 0; i < this.files.length; i++) {
                const fileInfo = this.files[i];
                const progress = ((i + 1) / this.files.length) * 100;
                this.updateProgress(progress, `合併中... (${i + 1}/${this.files.length})`);
                
                const sourcePdf = await PDFLib.PDFDocument.load(fileInfo.arrayBuffer);
                const copiedPages = await mergedPdf.copyPages(sourcePdf, sourcePdf.getPageIndices());
                copiedPages.forEach(page => mergedPdf.addPage(page));
            }
            
            const pdfBytes = await mergedPdf.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            
            const totalPages = mergedPdf.getPageCount();
            const results = [{
                name: 'merged.pdf',
                blob: blob,
                info: `總頁數：${totalPages}`
            }];
            
            this.showResults(results);
            
        } catch (error) {
            this.showError(`合併失敗：${error.message}`);
        } finally {
            this.showProgress(false);
        }
    }

    showProgress(show, message = '') {
        const progressContainer = document.getElementById('progressContainer');
        
        if (show) {
            progressContainer.classList.remove('d-none');
            this.updateProgress(0, message);
        } else {
            progressContainer.classList.add('d-none');
        }
    }

    updateProgress(percent, message) {
        const progressBar = document.getElementById('progressBar');
        const progressMessage = document.getElementById('progressMessage');
        
        progressBar.style.width = `${percent}%`;
        progressBar.setAttribute('aria-valuenow', percent);
        progressMessage.textContent = message;
    }

    showResults(results) {
        const resultContainer = document.getElementById('resultContainer');
        const resultList = document.getElementById('resultList');
        
        resultContainer.classList.remove('d-none');
        resultList.innerHTML = '';
        
        if (results.length > 1) {
            // 多個檔案，提供批次下載
            const batchDownloadBtn = document.createElement('button');
            batchDownloadBtn.className = 'btn btn-primary mb-3';
            batchDownloadBtn.innerHTML = '<i class="bi bi-download"></i> 批次下載 (ZIP)';
            batchDownloadBtn.onclick = () => this.downloadAsZip(results);
            resultList.appendChild(batchDownloadBtn);
        }
        
        results.forEach(result => {
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';
            resultItem.innerHTML = `
                <div>
                    <strong>${result.name}</strong>
                    ${result.info ? `<br><small class="text-muted">${result.info}</small>` : ''}
                </div>
                <button class="btn btn-sm btn-success" onclick="app.downloadFile('${result.name}', ${results.indexOf(result)})">
                    <i class="bi bi-download"></i> 下載
                </button>
            `;
            resultList.appendChild(resultItem);
        });
        
        this.currentResults = results;
    }

    downloadFile(fileName, index) {
        const result = this.currentResults[index];
        const url = URL.createObjectURL(result.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
    }

    async downloadAsZip(results) {
        try {
            const zip = new JSZip();
            
            results.forEach(result => {
                zip.file(result.name, result.blob);
            });
            
            const zipBlob = await zip.generateAsync({ type: 'blob' });
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'pdf_files.zip';
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            this.showError(`建立 ZIP 檔案失敗：${error.message}`);
        }
    }

    showError(message) {
        alert(message);
    }

    async executePdfToImage() {
        if (this.files.length === 0) {
            this.showError('請先上傳 PDF 檔案');
            return;
        }

        const fileInfo = this.files[0];
        const format = document.querySelector('input[name="imageFormat"]:checked').value;
        const quality = parseInt(document.getElementById('imageQuality').value) / 100;

        try {
            this.showProgress(true, '準備轉換...');
            
            const results = await this.convertPdfToImages(fileInfo, format, quality);
            this.showResults(results);
            
        } catch (error) {
            this.showError(`轉換失敗：${error.message}`);
        } finally {
            this.showProgress(false);
        }
    }

    async convertPdfToImages(fileInfo, format, quality) {
        const results = [];
        const loadingTask = pdfjsLib.getDocument({ data: fileInfo.arrayBuffer });
        const pdf = await loadingTask.promise;
        
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const progress = (pageNum / pdf.numPages) * 100;
            this.updateProgress(progress, `轉換中... (${pageNum}/${pdf.numPages})`);
            
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: 2.0 });
            
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            
            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;
            
            const blob = await new Promise(resolve => {
                canvas.toBlob(resolve, `image/${format}`, quality);
            });
            
            const fileName = `${fileInfo.name.replace('.pdf', '')}_page_${pageNum}.${format}`;
            results.push({ name: fileName, blob: blob });
        }
        
        return results;
    }

    async executeImageToPdf() {
        if (this.files.length === 0) {
            this.showError('請至少上傳 1 張圖片');
            return;
        }

        try {
            this.showProgress(true, '準備轉換...');
            
            const pageSize = document.getElementById('pageSize').value;
            const pdfDoc = await PDFLib.PDFDocument.create();
            
            for (let i = 0; i < this.files.length; i++) {
                const fileInfo = this.files[i];
                const progress = ((i + 1) / this.files.length) * 100;
                this.updateProgress(progress, `轉換中... (${i + 1}/${this.files.length})`);
                
                let image;
                const imageType = fileInfo.file.type;
                
                if (imageType === 'image/png') {
                    image = await pdfDoc.embedPng(fileInfo.arrayBuffer);
                } else if (imageType === 'image/jpeg' || imageType === 'image/jpg') {
                    image = await pdfDoc.embedJpg(fileInfo.arrayBuffer);
                } else {
                    // 對於其他格式，先轉換為 PNG
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    const img = await this.loadImage(fileInfo.file);
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    
                    const pngBlob = await new Promise(resolve => {
                        canvas.toBlob(resolve, 'image/png');
                    });
                    const pngArrayBuffer = await pngBlob.arrayBuffer();
                    image = await pdfDoc.embedPng(pngArrayBuffer);
                }
                
                let page;
                if (pageSize === 'auto') {
                    page = pdfDoc.addPage([image.width, image.height]);
                } else if (pageSize === 'a4') {
                    page = pdfDoc.addPage([595.28, 841.89]); // A4 in points
                } else if (pageSize === 'letter') {
                    page = pdfDoc.addPage([612, 792]); // Letter in points
                }
                
                const { width, height } = page.getSize();
                const scale = Math.min(width / image.width, height / image.height);
                const scaledWidth = image.width * scale;
                const scaledHeight = image.height * scale;
                const x = (width - scaledWidth) / 2;
                const y = (height - scaledHeight) / 2;
                
                page.drawImage(image, {
                    x: x,
                    y: y,
                    width: scaledWidth,
                    height: scaledHeight
                });
            }
            
            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            
            const results = [{
                name: 'converted.pdf',
                blob: blob,
                info: `總頁數：${this.files.length}`
            }];
            
            this.showResults(results);
            
        } catch (error) {
            this.showError(`轉換失敗：${error.message}`);
        } finally {
            this.showProgress(false);
        }
    }
}

// 初始化應用程式
const app = new PDFProcessor();
