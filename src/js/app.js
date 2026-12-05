/**
 * Main Application Logic for Bank Statement Converter (Mandiri, BCA, BRI, BSI)
 * Supports universal CSV (Mac/DOS/BOM), Mandiri XLSX/CSV, BRI XLSX/CSV, BSI HTML/XLSX, and BCA PDF.
 */

let currentBank = 'mandiri';
let selectedFile = null;
let currentStatementData = null; // { bank, nama, noRek, periode, records: [...] }

document.addEventListener('DOMContentLoaded', () => {
    // Setup Drag and Drop
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');

    if (dropZone) {
        dropZone.addEventListener('click', () => fileInput && fileInput.click());
        dropZone.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (fileInput) fileInput.click();
            }
        });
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
});

window.switchBank = function(bank) {
    currentBank = bank;
    selectedFile = null;
    currentStatementData = null;

    const fileInput = document.getElementById('fileInput');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const uploadLabel = document.getElementById('uploadLabel');
    const uploadSublabel = document.getElementById('uploadSublabel');
    const rulesTitle = document.getElementById('rulesTitle');
    const rulesList = document.getElementById('rulesList');
    const downloadOdooBtn = document.getElementById('downloadOdooBtn');
    const downloadMutasiBtn = document.getElementById('downloadMutasiBtn');

    if (fileInput) fileInput.value = '';
    if (fileNameDisplay) fileNameDisplay.style.display = 'none';
    hideStatus();
    hidePreview();

    // Toggle active tab classes
    ['mandiri', 'bca', 'bri', 'bsi'].forEach(b => {
        const tab = document.getElementById('tab' + b.toUpperCase());
        if (tab) {
            tab.classList.toggle('active', b === bank);
            tab.setAttribute('aria-selected', String(b === bank));
        }
    });

    if (downloadOdooBtn) downloadOdooBtn.disabled = true;
    if (downloadMutasiBtn) downloadMutasiBtn.disabled = true;

    if (bank === 'mandiri') {
        if (fileInput) fileInput.accept = ".csv, .xlsx, .xls";
        if (uploadLabel) uploadLabel.innerText = "Choose or drop your Bank Mandiri statement";
        if (uploadSublabel) uploadSublabel.innerText = "Accepted: .csv, .xlsx, .xls";
        if (rulesTitle) rulesTitle.innerText = "File notes for Bank Mandiri";
        if (rulesList) {
            rulesList.innerHTML = `
                <li>Accepts the original <code>.csv</code> export from Kopra, or <code>.xlsx</code> / <code>.xls</code> from Mandiri.</li>
                <li>Columns are detected automatically: <code>PostDate/Date</code>, <code>Remarks/Description</code>, <code>Credit</code>, <code>Debit</code>.</li>
                <li>Exports to an <b>Odoo statement (.xlsx)</b> and a <b>full transaction table (.xlsx)</b>.</li>
            `;
        }
    } else if (bank === 'bca') {
        if (fileInput) fileInput.accept = ".pdf";
        if (uploadLabel) uploadLabel.innerText = "Choose or drop your BCA PDF e-statement";
        if (uploadSublabel) uploadSublabel.innerText = "Accepted: .pdf (digital, not scanned)";
        if (rulesTitle) rulesTitle.innerText = "File notes for BCA";
        if (rulesList) {
            rulesList.innerHTML = `
                <li>Use the original <code>.pdf</code> e-statement downloaded from BCA. Scanned images can't be read.</li>
                <li>Transfer notes spread over several lines (remark, sender name) are merged into one description.</li>
                <li>Separates <b>debits (DB)</b> from <b>credits (CR)</b> and rebuilds the running balance to check it against the printed one.</li>
            `;
        }
    } else if (bank === 'bri') {
        if (fileInput) fileInput.accept = ".csv, .xlsx, .xls";
        if (uploadLabel) uploadLabel.innerText = "Choose or drop your BRI statement";
        if (uploadSublabel) uploadSublabel.innerText = "Accepted: .csv, .xlsx, .xls";
        if (rulesTitle) rulesTitle.innerText = "File notes for BRI";
        if (rulesList) {
            rulesList.innerHTML = `
                <li>Accepts the <code>.csv</code> or Excel statement from CMS BRI, QLola or BRImo.</li>
                <li>Detects the columns <code>TGL_TRAN</code>, <code>DESK_TRAN / REMARK_CUSTOM</code>, <code>MUTASI_DEBET</code>, <code>MUTASI_KREDIT</code> and <code>SALDO_AKHIR_MUTASI</code>.</li>
                <li>Exports to an <b>Odoo statement (.xlsx)</b> and a <b>full transaction table (.xlsx)</b>.</li>
            `;
        }
    } else if (bank === 'bsi') {
        if (fileInput) fileInput.accept = ".xlsx, .xls";
        if (uploadLabel) uploadLabel.innerText = "Choose or drop your BSI Excel statement";
        if (uploadSublabel) uploadSublabel.innerText = "Accepted: .xlsx, .xls";
        if (rulesTitle) rulesTitle.innerText = "File notes for BSI";
        if (rulesList) {
            rulesList.innerHTML = `
                <li>Accepts true <code>.xlsx</code> files as well as the <code>.xls</code> web export from BSI Net Banking.</li>
                <li>Reads the account number and period automatically, plus the columns <code>Waktu Transaksi</code>, <code>Deskripsi</code>, <code>Debet</code>, <code>Kredit</code> and <code>Saldo Riil</code>.</li>
                <li>Exports to an <b>Odoo statement (.xlsx)</b> and a <b>full transaction table (.xlsx)</b>.</li>
            `;
        }
    }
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
        nameDisplay.innerText = file.name + ` · ${(file.size / 1024).toFixed(1)} KB`;
        nameDisplay.style.display = 'inline-block';
    }
    hideStatus();
    hidePreview();

    const ext = file.name.toLowerCase().split('.').pop();

    if (currentBank === 'mandiri') {
        if (ext !== 'csv' && ext !== 'xlsx' && ext !== 'xls') {
            showStatus("Wrong file type. For Bank Mandiri, please use the original .csv or .xlsx / .xls file from Kopra or Mandiri Online.", "error");
            return;
        }
        processMandiriFile(file);
    } else if (currentBank === 'bca') {
        if (ext !== 'pdf') {
            showStatus("Wrong file type. For BCA, please use the original digital .pdf e-statement from BCA.", "error");
            return;
        }
        processBCAFile(file);
    } else if (currentBank === 'bri') {
        if (ext !== 'csv' && ext !== 'xlsx' && ext !== 'xls') {
            showStatus("Wrong file type. For BRI, please use the .csv or .xlsx file from CMS BRI, QLola or BRImo.", "error");
            return;
        }
        processBRIFile(file);
    } else if (currentBank === 'bsi') {
        if (ext !== 'xlsx' && ext !== 'xls') {
            showStatus("Wrong file type. For BSI, please use the .xlsx or .xls e-statement from BSI Net Banking.", "error");
            return;
        }
        processBSIFile(file);
    }
}

function showStatus(msg, type) {
    const statusBox = document.getElementById('statusBox');
    if (statusBox) {
        statusBox.innerText = msg;
        statusBox.className = 'status-box ' + type;
        statusBox.style.display = 'block';
    }
}

function hideStatus() {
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

function updateSuccessState(statementData) {
    currentStatementData = statementData;
    const downloadOdooBtn = document.getElementById('downloadOdooBtn');
    const downloadMutasiBtn = document.getElementById('downloadMutasiBtn');
    const accountCard = document.getElementById('accountCard');

    if (downloadOdooBtn) downloadOdooBtn.disabled = false;
    if (downloadMutasiBtn) downloadMutasiBtn.disabled = false;

    // Account info card
    if (accountCard) {
        document.getElementById('metaBank').innerText = statementData.bank || currentBank.toUpperCase();
        document.getElementById('metaNama').innerText = statementData.nama || "(not shown in file)";
        document.getElementById('metaNoRek').innerText = statementData.noRek || "(not shown in file)";
        document.getElementById('metaPeriode').innerText = statementData.periode || "-";

        const metaIntegrity = document.getElementById('metaIntegrity');
        if (metaIntegrity) {
            if (!statementData.integrityChecked) {
                metaIntegrity.innerText = "Balances as printed in file";
                metaIntegrity.className = 'meta-value neutral';
            } else if (statementData.integrityIssues && statementData.integrityIssues > 0) {
                const n = statementData.integrityIssues;
                metaIntegrity.innerText = `Check needed (${n} balance ${n === 1 ? 'gap' : 'gaps'})`;
                metaIntegrity.className = 'meta-value warning';
            } else {
                metaIntegrity.innerText = "Every balance matches";
                metaIntegrity.className = 'meta-value success';
            }
        }
        accountCard.style.display = 'block';
    }

    renderPreviewTable(statementData.records);
    const count = statementData.records.length;
    showStatus(`${count} ${count === 1 ? 'transaction' : 'transactions'} read from ${statementData.bank || currentBank.toUpperCase()}. Ready to download.`, "success");
}

// 1. Process Mandiri (CSV / XLSX / XLS)
function processMandiriFile(file) {
    showStatus("Reading your Bank Mandiri statement…", "info");
    const ext = file.name.toLowerCase().split('.').pop();

    if (ext === 'xlsx' || ext === 'xls') {
        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const data = new Uint8Array(evt.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const parsed = window.MandiriParser.parseWorkbook(workbook);

                if (!parsed || parsed.records.length === 0) {
                    showStatus("No valid transactions were found in this Mandiri Excel file.", "error");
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
                showStatus("Couldn't process the Mandiri file: " + err.message, "error");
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
                    showStatus("No valid transactions were found in this Mandiri CSV file.", "error");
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
                showStatus("Couldn't process the Mandiri file: " + err.message, "error");
            }
        };
        reader.readAsText(file);
    }
}

// 2. Process BCA (PDF)
function processBCAFile(file) {
    showStatus("Reading your BCA PDF statement…", "info");
    const reader = new FileReader();
    reader.onload = async function(evt) {
        try {
            const arrayBuffer = evt.target.result;
            const parsed = await window.BCAParser.parsePDF(arrayBuffer);

            if (!parsed || parsed.records.length === 0) {
                showStatus("No transactions were found in this BCA PDF. Make sure it is the digital e-statement, not a scan or photo.", "error");
                return;
            }

            updateSuccessState({
                bank: "Bank BCA",
                nama: parsed.nama,
                noRek: parsed.noRek,
                periode: parsed.periode || parsed.year,
                records: parsed.records,
                integrityIssues: parsed.integrityIssues,
                integrityChecked: true
            });
        } catch (err) {
            console.error(err);
            showStatus("Couldn't read the BCA PDF: " + err.message, "error");
        }
    };
    reader.readAsArrayBuffer(file);
}

// 3. Process BRI (CSV / XLSX)
function processBRIFile(file) {
    showStatus("Reading your BRI statement…", "info");
    const ext = file.name.toLowerCase().split('.').pop();

    if (ext === 'xlsx' || ext === 'xls') {
        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const data = new Uint8Array(evt.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const parsed = window.BRIParser.parseWorkbook(workbook);

                if (!parsed || parsed.records.length === 0) {
                    showStatus("No valid transactions were found in this BRI Excel file.", "error");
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
                showStatus("Couldn't process the BRI file: " + err.message, "error");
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
                    showStatus("No valid transactions were found in this BRI CSV file.", "error");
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
                showStatus("Couldn't process the BRI file: " + err.message, "error");
            }
        };
        reader.readAsText(file);
    }
}

// 4. Process BSI (HTML .xls / XLSX)
function processBSIFile(file) {
    showStatus("Reading your BSI statement…", "info");
    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const buffer = evt.target.result;
            const data = new Uint8Array(buffer);

            // Detect whether the file is an HTML table (BSI .xls web export) or a binary Excel workbook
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
                showStatus("No transactions were found in this BSI Excel / XLS file.", "error");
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
            showStatus("Couldn't read the BSI file: " + err.message, "error");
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

    const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    if (previewTableHead) {
        previewTableHead.innerHTML = `
            <th>No.</th>
            <th>Date</th>
            <th>Description</th>
            <th class="num">Debit</th>
            <th class="num">Credit</th>
            <th class="num">Balance</th>
        `;
    }
    if (previewTableBody) {
        previewTableBody.innerHTML = records.slice(0, 100).map(r => `
            <tr>
                <td class="no">${escapeHtml(r.no)}</td>
                <td class="date">${escapeHtml(r.date)}</td>
                <td>${escapeHtml(r.description)}</td>
                <td class="num ${r.debet > 0 ? 'debit' : 'empty'}">${r.debet > 0 ? fmt(r.debet) : '—'}</td>
                <td class="num ${r.credit > 0 ? 'credit' : 'empty'}">${r.credit > 0 ? fmt(r.credit) : '—'}</td>
                <td class="num balance">${r.calculatedSaldo ? fmt(r.calculatedSaldo) : '—'}</td>
            </tr>
        `).join('');
    }

    if (previewTitle) previewTitle.innerText = records.length > 100 ? `Transaction preview · first 100 rows` : `Transaction preview`;
    if (previewCount) previewCount.innerText = `${records.length} ${records.length === 1 ? 'transaction' : 'transactions'} · ${currentBank.toUpperCase()}`;
    if (previewSection) previewSection.style.display = 'block';
}

function escapeHtml(value) {
    return String(value === undefined || value === null ? '' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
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
    showStatus(`Odoo statement downloaded: ${outName}`, "success");
}

function downloadMutasiTable() {
    if (!currentStatementData || !currentStatementData.records) return;

    const excelRows = [
        ["No.", "Date", "Description", "Debit", "Credit", "D/C", "Balance"]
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
    XLSX.utils.book_append_sheet(wb, ws, "Transactions");

    const baseName = selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, "") : `${currentBank}_statement`;
    const outName = `${baseName}_full_transactions.xlsx`;
    XLSX.writeFile(wb, outName);
    showStatus(`Full transaction table downloaded: ${outName}`, "success");
}
