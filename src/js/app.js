/**
 * Main Application Logic for Bank Statement Converter (Mandiri, BCA, BRI, BSI)
 * Supports universal CSV (Mac/DOS/BOM), Mandiri XLSX/CSV, BRI XLSX/CSV, BSI HTML/XLSX, and BCA PDF.
 */

let currentBank = 'mandiri';
let selectedFile = null;
let currentStatementData = null; // { bank, nama, noRek, periode, records: [...] }
let lastStatus = null; // { key, params, type }

function t(key, params) {
    return window.I18N ? window.I18N.t(key, params) : key;
}

document.addEventListener('DOMContentLoaded', () => {
    // Setup Drag and Drop
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');

    if (dropZone) {
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });
        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('dragover');
        });
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                handleFile(e.dataTransfer.files[0]);
            }
        });
    }

    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files.length > 0) {
                handleFile(e.target.files[0]);
            }
        });
    }

    // Tab Event Listeners
    ['mandiri', 'bca', 'bri', 'bsi'].forEach(bank => {
        const tab = document.getElementById('tab' + bank.toUpperCase());
        if (tab) {
            tab.addEventListener('click', () => switchBank(bank));
        }
    });

    // Action Buttons
    const downloadOdooBtn = document.getElementById('downloadOdooBtn');
    const downloadMutasiBtn = document.getElementById('downloadMutasiBtn');

    if (downloadOdooBtn) downloadOdooBtn.addEventListener('click', downloadOdooStatement);
    if (downloadMutasiBtn) downloadMutasiBtn.addEventListener('click', downloadMutasiTable);

    // Language Switcher
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (window.I18N) {
                window.I18N.setLang(btn.dataset.lang);
            }
        });
    });

    window.addEventListener('langchange', () => {
        renderBankUI(currentBank);
        if (currentStatementData) {
            renderAccountCard(currentStatementData);
            renderPreviewTable(currentStatementData.records);
        }
        if (lastStatus) {
            showStatus(lastStatus.key, lastStatus.type, lastStatus.params);
        }
    });

    if (window.I18N) {
        window.I18N.applyTranslations();
    }
    renderBankUI(currentBank);
});

const BANK_ACCEPT_MAP = {
    mandiri: '.csv, .xlsx, .xls',
    bca: '.pdf',
    bri: '.csv, .xlsx, .xls',
    bsi: '.xlsx, .xls'
};

function renderBankUI(bank) {
    const fileInput = document.getElementById('fileInput');
    const uploadLabel = document.getElementById('uploadLabel');
    const uploadSublabel = document.getElementById('uploadSublabel');
    const rulesTitle = document.getElementById('rulesTitle');
    const rulesList = document.getElementById('rulesList');

    // Toggle active tab classes
    ['mandiri', 'bca', 'bri', 'bsi'].forEach(b => {
        const tab = document.getElementById('tab' + b.toUpperCase());
        if (tab) tab.classList.toggle('active', b === bank);
    });

    if (fileInput) fileInput.accept = BANK_ACCEPT_MAP[bank] || '';
    if (uploadLabel) uploadLabel.innerText = t(`${bank}_upload_label`);
    if (uploadSublabel) uploadSublabel.innerText = t(`${bank}_upload_sublabel`);
    if (rulesTitle) rulesTitle.innerText = t(`${bank}_rules_title`);
    if (rulesList) rulesList.innerHTML = t(`${bank}_rules_html`);
}

window.switchBank = function(bank) {
    currentBank = bank;
    selectedFile = null;
    currentStatementData = null;

    const fileInput = document.getElementById('fileInput');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const downloadOdooBtn = document.getElementById('downloadOdooBtn');
    const downloadMutasiBtn = document.getElementById('downloadMutasiBtn');

    if (fileInput) fileInput.value = '';
    if (fileNameDisplay) fileNameDisplay.style.display = 'none';
    hideStatus();
    hidePreview();

    if (downloadOdooBtn) downloadOdooBtn.disabled = true;
    if (downloadMutasiBtn) downloadMutasiBtn.disabled = true;

    renderBankUI(bank);
};

window.handleFileSelect = function(event) {
    if (event.target.files && event.target.files.length > 0) {
        handleFile(event.target.files[0]);
    }
};

function handleFile(file) {
    selectedFile = file;
    const nameDisplay = document.getElementById('fileNameDisplay');
    if (nameDisplay) {
        nameDisplay.innerText = "📁 " + file.name + ` (${(file.size / 1024).toFixed(1)} KB)`;
        nameDisplay.style.display = 'inline-block';
    }
    hideStatus();
    hidePreview();

    const ext = file.name.toLowerCase().split('.').pop();

    if (currentBank === 'mandiri') {
        if (ext !== 'csv' && ext !== 'xlsx' && ext !== 'xls') {
            showStatus('status_invalid_mandiri', 'error');
            return;
        }
        processMandiriFile(file);
    } else if (currentBank === 'bca') {
        if (ext !== 'pdf') {
            showStatus('status_invalid_bca', 'error');
            return;
        }
        processBCAFile(file);
    } else if (currentBank === 'bri') {
        if (ext !== 'csv' && ext !== 'xlsx' && ext !== 'xls') {
            showStatus('status_invalid_bri', 'error');
            return;
        }
        processBRIFile(file);
    } else if (currentBank === 'bsi') {
        if (ext !== 'xlsx' && ext !== 'xls') {
            showStatus('status_invalid_bsi', 'error');
            return;
        }
        processBSIFile(file);
    }
}

function showStatus(key, type, params) {
    lastStatus = { key, params, type };
    const statusBox = document.getElementById('statusBox');
    if (statusBox) {
        statusBox.innerText = t(key, params);
        statusBox.className = 'status-box ' + type;
        statusBox.style.display = 'block';
    }
}

function hideStatus() {
    lastStatus = null;
    const statusBox = document.getElementById('statusBox');
    if (statusBox) {
        statusBox.style.display = 'none';
        statusBox.className = 'status-box';
    }
}

function hidePreview() {
    const accountCard = document.getElementById('accountCard');
    const previewSection = document.getElementById('previewSection');
    if (accountCard) accountCard.style.display = 'none';
    if (previewSection) previewSection.style.display = 'none';
}

function renderAccountCard(statementData) {
    const accountCard = document.getElementById('accountCard');
    if (!accountCard) return;

    document.getElementById('metaBank').innerText = statementData.bank || currentBank.toUpperCase();
    document.getElementById('metaNama').innerText = statementData.nama || t('meta_not_found');
    document.getElementById('metaNoRek').innerText = statementData.noRek || t('meta_not_found');
    document.getElementById('metaPeriode').innerText = statementData.periode || '-';

    const metaIntegrity = document.getElementById('metaIntegrity');
    if (metaIntegrity) {
        if (statementData.integrityIssues && statementData.integrityIssues > 0) {
            metaIntegrity.innerText = t('meta_integrity_warning', { count: statementData.integrityIssues });
            metaIntegrity.className = 'meta-value warning';
        } else {
            metaIntegrity.innerText = t('meta_integrity_valid');
            metaIntegrity.className = 'meta-value success';
        }
    }
    accountCard.style.display = 'block';
}

function updateSuccessState(statementData) {
    currentStatementData = statementData;
    const downloadOdooBtn = document.getElementById('downloadOdooBtn');
    const downloadMutasiBtn = document.getElementById('downloadMutasiBtn');

    if (downloadOdooBtn) downloadOdooBtn.disabled = false;
    if (downloadMutasiBtn) downloadMutasiBtn.disabled = false;

    renderAccountCard(statementData);
    renderPreviewTable(statementData.records);
    showStatus('status_success', 'success', {
        count: statementData.records.length,
        bank: statementData.bank || currentBank.toUpperCase()
    });
}

// 1. Process Mandiri (CSV / XLSX / XLS)
function processMandiriFile(file) {
    showStatus('status_processing_mandiri', 'info');
    const ext = file.name.toLowerCase().split('.').pop();

    if (ext === 'xlsx' || ext === 'xls') {
        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const data = new Uint8Array(evt.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const parsed = window.MandiriParser.parseWorkbook(workbook);

                if (!parsed || parsed.records.length === 0) {
                    showStatus('status_no_tx_mandiri_excel', 'error');
                    return;
                }

                updateSuccessState({
                    bank: "Bank Mandiri",
                    nama: parsed.nama,
                    noRek: parsed.noRek,
                    periode: parsed.periode,
                    records: parsed.records,
                    integrityIssues: 0
                });
            } catch (err) {
                console.error(err);
                showStatus('status_err_mandiri', 'error', { message: err.message });
            }
        };
        reader.readAsArrayBuffer(file);
    } else {
        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const content = evt.target.result;
                const parsed = window.MandiriParser.parse(content);

                if (!parsed || parsed.records.length === 0) {
                    showStatus('status_no_tx_mandiri_csv', 'error');
                    return;
                }

                updateSuccessState({
                    bank: "Bank Mandiri",
                    nama: parsed.nama,
                    noRek: parsed.noRek,
                    periode: parsed.periode,
                    records: parsed.records,
                    integrityIssues: 0
                });
            } catch (err) {
                console.error(err);
                showStatus('status_err_mandiri', 'error', { message: err.message });
            }
        };
        reader.readAsText(file);
    }
}

// 2. Process BCA (PDF)
function processBCAFile(file) {
    showStatus('status_processing_bca', 'info');
    const reader = new FileReader();
    reader.onload = async function(evt) {
        try {
            const arrayBuffer = evt.target.result;
            const parsed = await window.BCAParser.parsePDF(arrayBuffer);

            if (!parsed || parsed.records.length === 0) {
                showStatus('status_no_tx_bca', 'error');
                return;
            }

            updateSuccessState({
                bank: "Bank BCA",
                nama: parsed.nama,
                noRek: parsed.noRek,
                periode: parsed.periode || parsed.year,
                records: parsed.records,
                integrityIssues: parsed.integrityIssues
            });
        } catch (err) {
            console.error(err);
            showStatus('status_err_bca', 'error', { message: err.message });
        }
    };
    reader.readAsArrayBuffer(file);
}

// 3. Process BRI (CSV / XLSX)
function processBRIFile(file) {
    showStatus('status_processing_bri', 'info');
    const ext = file.name.toLowerCase().split('.').pop();

    if (ext === 'xlsx' || ext === 'xls') {
        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const data = new Uint8Array(evt.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const parsed = window.BRIParser.parseWorkbook(workbook);

                if (!parsed || parsed.records.length === 0) {
                    showStatus('status_no_tx_bri_excel', 'error');
                    return;
                }

                updateSuccessState({
                    bank: "Bank BRI",
                    nama: "",
                    noRek: parsed.noRek,
                    periode: "",
                    records: parsed.records,
                    integrityIssues: 0
                });
            } catch (err) {
                console.error(err);
                showStatus('status_err_bri', 'error', { message: err.message });
            }
        };
        reader.readAsArrayBuffer(file);
    } else {
        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const content = evt.target.result;
                const parsed = window.BRIParser.parse(content);

                if (!parsed || parsed.records.length === 0) {
                    showStatus('status_no_tx_bri_csv', 'error');
                    return;
                }

                updateSuccessState({
                    bank: "Bank BRI",
                    nama: "",
                    noRek: parsed.noRek,
                    periode: "",
                    records: parsed.records,
                    integrityIssues: 0
                });
            } catch (err) {
                console.error(err);
                showStatus('status_err_bri', 'error', { message: err.message });
            }
        };
        reader.readAsText(file);
    }
}

// 4. Process BSI (HTML .xls / XLSX)
function processBSIFile(file) {
    showStatus('status_processing_bsi', 'info');
    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const buffer = evt.target.result;
            const data = new Uint8Array(buffer);

            // Deteksi apakah file berupa HTML Table (.xls web export dari BSI) atau Binary Excel
            const textSample = new TextDecoder('utf-8').decode(data.slice(0, 2000));
            let parsed = null;

            if (textSample.includes('<table') || textSample.includes('<tr') || textSample.includes('<html')) {
                const fullText = new TextDecoder('utf-8').decode(data);
                parsed = window.BSIParser.parseHtml(fullText);
            } else {
                const workbook = XLSX.read(data, { type: 'array' });
                parsed = window.BSIParser.parseWorkbook(workbook);
            }

            if (!parsed || parsed.records.length === 0) {
                showStatus('status_no_tx_bsi', 'error');
                return;
            }

            updateSuccessState({
                bank: "Bank Syariah Indonesia (BSI)",
                nama: parsed.nama,
                noRek: parsed.noRek,
                periode: parsed.periode,
                records: parsed.records,
                integrityIssues: 0
            });
        } catch (err) {
            console.error(err);
            showStatus('status_err_bsi', 'error', { message: err.message });
        }
    };
    reader.readAsArrayBuffer(file);
}

function renderPreviewTable(records) {
    const previewTableHead = document.getElementById('previewTableHead');
    const previewTableBody = document.getElementById('previewTableBody');
    const previewTitle = document.getElementById('previewTitle');
    const previewCount = document.getElementById('previewCount');
    const previewSection = document.getElementById('previewSection');
    const locale = window.I18N ? window.I18N.getLocale() : 'en-US';

    if (previewTableHead) {
        previewTableHead.innerHTML = `
            <th>${t('th_no')}</th>
            <th>${t('th_date')}</th>
            <th>${t('th_desc')}</th>
            <th>${t('th_debit')}</th>
            <th>${t('th_credit')}</th>
            <th>${t('th_balance')}</th>
        `;
    }
    if (previewTableBody) {
        previewTableBody.innerHTML = records.slice(0, 100).map(r => `
            <tr>
                <td>${r.no}</td>
                <td>${r.date}</td>
                <td>${r.description}</td>
                <td style="color: ${r.debet > 0 ? '#fca5a5' : '#6b7280'}">
                    ${r.debet > 0 ? r.debet.toLocaleString(locale, { minimumFractionDigits: 2 }) : '-'}
                </td>
                <td style="color: ${r.credit > 0 ? '#6ee7b7' : '#6b7280'}">
                    ${r.credit > 0 ? r.credit.toLocaleString(locale, { minimumFractionDigits: 2 }) : '-'}
                </td>
                <td style="font-weight: 600;">
                    ${r.calculatedSaldo > 0 ? r.calculatedSaldo.toLocaleString(locale, { minimumFractionDigits: 2 }) : '-'}
                </td>
            </tr>
        `).join('');
    }

    if (previewTitle) previewTitle.innerText = t('preview_title', { bank: currentBank.toUpperCase() });
    if (previewCount) previewCount.innerText = t('preview_count', { count: records.length });
    if (previewSection) previewSection.style.display = 'block';
}

function downloadOdooStatement() {
    if (!currentStatementData || !currentStatementData.records) return;

    const excelRows = [["Date", "Label", "Partner", "Amount"]];
    for (let r of currentStatementData.records) {
        excelRows.push([
            r.date,
            r.description,
            "",
            r.amount
        ]);
    }

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(excelRows);
    XLSX.utils.book_append_sheet(wb, ws, "Bank Statement Lines");

    const baseName = selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, "") : `${currentBank}_statement`;
    const outName = `${baseName}_odoo.xlsx`;
    XLSX.writeFile(wb, outName);
    showStatus('status_download_odoo', 'success', { filename: outName });
}

function downloadMutasiTable() {
    if (!currentStatementData || !currentStatementData.records) return;

    const excelRows = [
        [
            t('export_col_no'),
            t('export_col_date'),
            t('export_col_desc'),
            t('export_col_debit'),
            t('export_col_credit'),
            t('export_col_dc'),
            t('export_col_balance')
        ]
    ];

    for (let r of currentStatementData.records) {
        excelRows.push([
            r.no,
            r.date,
            r.description,
            r.debet,
            r.credit,
            r.type,
            r.calculatedSaldo || ""
        ]);
    }

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(excelRows);
    XLSX.utils.book_append_sheet(wb, ws, t('export_sheet_mutasi'));

    const baseName = selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, "") : `${currentBank}_statement`;
    const outName = `${baseName}${t('export_suffix_mutasi')}`;
    XLSX.writeFile(wb, outName);
    showStatus('status_download_mutasi', 'success', { filename: outName });
}
