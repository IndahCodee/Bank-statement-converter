/**
 * Lightweight client-side i18n module for Bank Statement Converter.
 * Default language: English ('en'); supports Indonesian ('id') via toggle.
 */
(function () {
    const DEFAULT_LANG = 'en';
    const STORAGE_KEY = 'bsc_lang';
    const SUPPORTED_LANGS = ['en', 'id'];

    const TRANSLATIONS = {
        en: {
            page_title: 'Bank Statement Converter to Odoo & Excel | BCA, Mandiri, BRI, BSI',
            header_tag: 'Client-Side Multi-Bank Converter',
            header_title: 'Bank Statement Converter',
            header_subtitle: 'Convert Mandiri, BCA, BRI, and BSI bank statements into Odoo Accounting & Excel Audit import-ready formats',
            aria_lang_switcher: 'Language selector',
            aria_select_bank: 'Select Bank',
            aria_upload_area: 'Bank statement file upload area',
            aria_file_input: 'Bank statement file input',
            aria_export_actions: 'File Export Actions',
            aria_account_info: 'Account Information',
            aria_preview: 'Transaction Data Preview',
            aria_rules: 'File Format Guide',
            btn_download_odoo: 'Download Odoo Statement (.xlsx)',
            btn_download_mutasi: 'Download Full Statement Table (.xlsx)',
            meta_bank_label: 'Bank',
            meta_name_label: 'Account Name',
            meta_acc_no_label: 'Account Number',
            meta_period_label: 'Statement Period',
            meta_integrity_label: 'Data Integrity',
            meta_not_found: '(Not listed in file)',
            meta_integrity_valid: 'Valid (100% Match)',
            meta_integrity_warning: 'Warning ({count} balance discrepancy)',
            preview_title_default: 'Transaction Preview',
            preview_title: 'Transaction Preview ({bank})',
            preview_count_default: '0 rows',
            preview_count: '{count} transactions',
            th_no: 'No',
            th_date: 'Date',
            th_desc: 'Description / Remarks',
            th_debit: 'Debit',
            th_credit: 'Credit',
            th_balance: 'Balance',
            mandiri_upload_label: 'Select or Drag Mandiri Bank Statement File',
            mandiri_upload_sublabel: 'Format: .csv / .xlsx / .xls',
            mandiri_rules_title: 'Bank Mandiri File Format Notes:',
            mandiri_rules_html: `
                <li>Supports original <code>.csv</code> / Excel files downloaded from Kopra / Mandiri Online.</li>
                <li>Auto-detected columns: <code>PostDate/Date</code>, <code>Remarks/Keterangan</code>, <code>Credit</code>, <code>Debit</code>.</li>
                <li>Supports export to <b>Odoo Clean (.xlsx)</b> and <b>Full Statement Table (.xlsx)</b>.</li>
            `,
            bca_upload_label: 'Select or Drag BCA PDF Bank Statement File',
            bca_upload_sublabel: 'Format: .pdf',
            bca_rules_title: 'Bank BCA File Format Notes:',
            bca_rules_html: `
                <li>Input file must be a <code>.pdf</code> e-statement downloaded from BCA.</li>
                <li>Supports automatic multiline extraction for stacked transfer notes (remarks/sender name).</li>
                <li>Separates <b>Debit (DB)</b> vs <b>Credit (CR)</b> transactions and accurately reconstructs running balances.</li>
            `,
            bri_upload_label: 'Select or Drag BRI Bank Statement File',
            bri_upload_sublabel: 'Format: .csv / .xlsx / .xls',
            bri_rules_title: 'Bank BRI File Format Notes:',
            bri_rules_html: `
                <li>Supports <code>.csv</code> / Excel statement files downloaded from BRI.</li>
                <li>Detects columns: <code>TGL_TRAN</code>, <code>DESK_TRAN / REMARK_CUSTOM</code>, <code>MUTASI_DEBET</code>, <code>MUTASI_KREDIT</code>, <code>SALDO_AKHIR_MUTASI</code>.</li>
                <li>Supports export to <b>Odoo Clean (.xlsx)</b> and <b>Full Statement Table (.xlsx)</b>.</li>
            `,
            bsi_upload_label: 'Select or Drag BSI Excel Bank Statement File',
            bsi_upload_sublabel: 'Format: .xlsx / .xls',
            bsi_rules_title: 'Bank BSI File Format Notes:',
            bsi_rules_html: `
                <li>Supports native <code>.xlsx</code> and web-exported <code>.xls</code> files from BSI.</li>
                <li>Auto-extracts headers: Account Number, Period, and columns <code>Waktu Transaksi</code>, <code>Deskripsi</code>, <code>Debet</code>, <code>Kredit</code>, <code>Saldo Riil</code>.</li>
                <li>Supports export to <b>Odoo Clean (.xlsx)</b> and <b>Full Statement Table (.xlsx)</b>.</li>
            `,
            status_processing_mandiri: 'Reading and processing Bank Mandiri statement...',
            status_processing_bca: 'Reading and processing BCA PDF statement...',
            status_processing_bri: 'Reading and processing Bank BRI statement...',
            status_processing_bsi: 'Reading and processing BSI statement...',
            status_invalid_mandiri: 'Invalid file format. For Bank Mandiri, please use an original .csv or .xlsx / .xls file from Kopra / Mandiri Online.',
            status_invalid_bca: 'Invalid file format. For Bank BCA, please use an original digital .pdf e-statement from BCA.',
            status_invalid_bri: 'Invalid file format. For Bank BRI, please use a .csv or .xlsx file from CMS BRI / QLola / BRImo.',
            status_invalid_bsi: 'Invalid file format. For Bank BSI, please use a .xlsx or .xls e-statement from BSI Net Banking.',
            status_no_tx_mandiri_excel: 'Failed: No valid transactions found in this Mandiri Excel file.',
            status_no_tx_mandiri_csv: 'Failed: No valid transactions found in this Mandiri CSV file.',
            status_no_tx_bca: 'Failed: No mutation transactions found in this BCA PDF file. Ensure the file is not a scanned photo/image.',
            status_no_tx_bri_excel: 'Failed: No valid transactions found in this BRI Excel file.',
            status_no_tx_bri_csv: 'Failed: No valid transactions found in this BRI CSV file.',
            status_no_tx_bsi: 'Failed: No transactions found in this BSI Excel / XLS file.',
            status_err_mandiri: 'Failed to process Mandiri file: {message}',
            status_err_bca: 'Error parsing BCA PDF: {message}',
            status_err_bri: 'Failed to process BRI file: {message}',
            status_err_bsi: 'Error parsing BSI file: {message}',
            status_success: 'Successfully processed {count} transactions ({bank}). Ready to download.',
            status_download_odoo: 'Successfully downloaded Odoo format: {filename}',
            status_download_mutasi: 'Successfully downloaded Full Statement Table: {filename}',
            export_col_no: 'No',
            export_col_date: 'Date',
            export_col_desc: 'Description',
            export_col_debit: 'Debit',
            export_col_credit: 'Credit',
            export_col_dc: 'D/C',
            export_col_balance: 'Balance',
            export_sheet_mutasi: 'Account Statement',
            export_suffix_mutasi: '_full_statement.xlsx',
            footer_credit_html: '&copy; 2026 Imam Wahyudi and Indah Tri Hartini &bull; 100% Client-Side Processing &bull; Zero Server Data Storage',
            err_bca_pdfjs_missing: 'PDF.js library is not loaded yet. Please ensure an active internet connection to load the library.',
            err_bri_csv_insufficient: 'Bank BRI CSV file does not have enough data rows.',
            err_bri_excel_insufficient: 'Bank BRI Excel file does not have enough data rows.',
            err_bri_columns_unknown: 'Unrecognized Bank BRI column format. Ensure the file has Date (TGL_TRAN), Description (DESK_TRAN / REMARK_CUSTOM), and Debit/Credit Mutation columns.',
            err_bri_no_transactions: 'No valid transactions found in this Bank BRI file. Check whether the data rows are empty.',
            err_bsi_insufficient: 'BSI mutation table does not have enough data rows.',
            err_bsi_header_missing: 'BSI mutation table header not found (Waktu Transaksi / Deskripsi columns).',
            err_mandiri_csv_insufficient: 'Bank Mandiri CSV file does not have enough data rows.',
            err_mandiri_excel_insufficient: 'Bank Mandiri Excel file does not have enough data rows.',
            err_mandiri_columns_unknown: 'Unrecognized Bank Mandiri column format. Ensure the file has Date (PostDate), Description (Remarks), and Debit/Credit Amount columns.',
            err_mandiri_no_transactions: 'No valid transactions found in this Bank Mandiri file. Check whether the data rows are empty or truncated.'
        },
        id: {
            page_title: 'Bank Statement Converter ke Odoo & Excel | BCA, Mandiri, BRI, BSI',
            header_tag: 'Client-Side Multi-Bank Converter',
            header_title: 'Bank Statement Converter',
            header_subtitle: 'Konversi mutasi rekening Bank Mandiri, BCA, BRI, dan BSI menjadi format siap impor Odoo Accounting & Excel Audit',
            aria_lang_switcher: 'Pemilih bahasa',
            aria_select_bank: 'Pilih Bank',
            aria_upload_area: 'Area unggah file mutasi bank',
            aria_file_input: 'Input berkas rekening koran',
            aria_export_actions: 'Aksi Ekspor Berkas',
            aria_account_info: 'Informasi Rekening',
            aria_preview: 'Pratinjau Data Transaksi',
            aria_rules: 'Panduan Format Berkas',
            btn_download_odoo: 'Download Odoo Statement (.xlsx)',
            btn_download_mutasi: 'Download Tabel Mutasi Lengkap (.xlsx)',
            meta_bank_label: 'Bank',
            meta_name_label: 'Nama Rekening',
            meta_acc_no_label: 'No. Rekening',
            meta_period_label: 'Periode Mutasi',
            meta_integrity_label: 'Integritas Data',
            meta_not_found: '(Tidak tertera di file)',
            meta_integrity_valid: 'Valid (100% Cocok)',
            meta_integrity_warning: 'Peringatan ({count} selisih saldo)',
            preview_title_default: 'Preview Transaksi',
            preview_title: 'Preview Transaksi ({bank})',
            preview_count_default: '0 baris',
            preview_count: '{count} transaksi',
            th_no: 'No',
            th_date: 'Tanggal',
            th_desc: 'Keterangan / Deskripsi',
            th_debit: 'Debet',
            th_credit: 'Credit',
            th_balance: 'Saldo',
            mandiri_upload_label: 'Pilih atau Seret File Rekening Koran Mandiri',
            mandiri_upload_sublabel: 'Format: .csv / .xlsx / .xls',
            mandiri_rules_title: 'Keterangan Format File Bank Mandiri:',
            mandiri_rules_html: `
                <li>Mendukung file <code>.csv</code> asli unduhan Kopra / Mandiri Online.</li>
                <li>Kolom otomatis terdeteksi: <code>PostDate/Date</code>, <code>Remarks/Keterangan</code>, <code>Credit</code>, <code>Debit</code>.</li>
                <li>Mendukung ekspor ke <b>Odoo Clean (.xlsx)</b> dan <b>Tabel Mutasi Lengkap (.xlsx)</b>.</li>
            `,
            bca_upload_label: 'Pilih atau Seret File PDF Rekening Koran BCA',
            bca_upload_sublabel: 'Format: .pdf',
            bca_rules_title: 'Keterangan Format File Bank BCA:',
            bca_rules_html: `
                <li>File input berupa <code>.pdf</code> unduhan e-statement mutasi rekening BCA.</li>
                <li>Mendukung ekstraksi otomatis multiline catatan transfer bertingkat (berita acara/nama pengirim).</li>
                <li>Memisahkan transaksi <b>Debet (DB)</b> vs <b>Credit (CR)</b> dan merekonstruksi saldo berjalan secara presisi.</li>
            `,
            bri_upload_label: 'Pilih atau Seret File Rekening Koran BRI',
            bri_upload_sublabel: 'Format: .csv / .xlsx / .xls',
            bri_rules_title: 'Keterangan Format File Bank BRI:',
            bri_rules_html: `
                <li>Mendukung file <code>.csv</code> unduhan mutasi rekening BRI.</li>
                <li>Mendeteksi kolom: <code>TGL_TRAN</code>, <code>DESK_TRAN / REMARK_CUSTOM</code>, <code>MUTASI_DEBET</code>, <code>MUTASI_KREDIT</code>, <code>SALDO_AKHIR_MUTASI</code>.</li>
                <li>Mendukung ekspor ke <b>Odoo Clean (.xlsx)</b> dan <b>Tabel Mutasi Lengkap (.xlsx)</b>.</li>
            `,
            bsi_upload_label: 'Pilih atau Seret File Excel Rekening Koran BSI',
            bsi_upload_sublabel: 'Format: .xlsx / .xls',
            bsi_rules_title: 'Keterangan Format File Bank BSI:',
            bsi_rules_html: `
                <li>Mendukung file <code>.xlsx</code> murni maupun <code>.xls</code> web export dari BSI.</li>
                <li>Ekstraksi otomatis header: No. Rekening, Periode, serta kolom <code>Waktu Transaksi</code>, <code>Deskripsi</code>, <code>Debet</code>, <code>Kredit</code>, <code>Saldo Riil</code>.</li>
                <li>Mendukung ekspor ke <b>Odoo Clean (.xlsx)</b> dan <b>Tabel Mutasi Lengkap (.xlsx)</b>.</li>
            `,
            status_processing_mandiri: 'Sedang membaca dan memproses mutasi Bank Mandiri...',
            status_processing_bca: 'Sedang membaca dan memproses mutasi PDF BCA...',
            status_processing_bri: 'Sedang membaca dan memproses mutasi Bank BRI...',
            status_processing_bsi: 'Sedang membaca dan memproses mutasi BSI...',
            status_invalid_mandiri: 'Format file tidak sesuai. Untuk Bank Mandiri, mohon gunakan file .csv atau .xlsx / .xls asli dari Kopra / Mandiri Online.',
            status_invalid_bca: 'Format file tidak sesuai. Untuk Bank BCA, mohon gunakan file e-statement digital .pdf asli dari BCA.',
            status_invalid_bri: 'Format file tidak sesuai. Untuk Bank BRI, mohon gunakan file .csv atau .xlsx dari CMS BRI / QLola / BRImo.',
            status_invalid_bsi: 'Format file tidak sesuai. Untuk Bank BSI, mohon gunakan file e-statement .xlsx atau .xls dari BSI Net Banking.',
            status_no_tx_mandiri_excel: 'Gagal: Tidak ditemukan transaksi valid pada file Excel Mandiri ini.',
            status_no_tx_mandiri_csv: 'Gagal: Tidak ditemukan transaksi valid pada file CSV Mandiri ini.',
            status_no_tx_bca: 'Gagal: Tidak ditemukan transaksi mutasi pada file PDF BCA ini. Pastikan file bukan hasil scan foto/gambar.',
            status_no_tx_bri_excel: 'Gagal: Tidak ditemukan transaksi valid pada file Excel BRI ini.',
            status_no_tx_bri_csv: 'Gagal: Tidak ditemukan transaksi valid pada file CSV BRI ini.',
            status_no_tx_bsi: 'Gagal: Tidak ditemukan transaksi pada file Excel / XLS BSI ini.',
            status_err_mandiri: 'Gagal memproses file Mandiri: {message}',
            status_err_bca: 'Terjadi error parsing PDF BCA: {message}',
            status_err_bri: 'Gagal memproses file BRI: {message}',
            status_err_bsi: 'Terjadi error parsing BSI: {message}',
            status_success: 'Berhasil memproses {count} transaksi ({bank}). Siap diunduh.',
            status_download_odoo: 'Berhasil mengunduh format Odoo: {filename}',
            status_download_mutasi: 'Berhasil mengunduh Tabel Mutasi Lengkap: {filename}',
            export_col_no: 'No',
            export_col_date: 'Tanggal',
            export_col_desc: 'Keterangan',
            export_col_debit: 'Debet',
            export_col_credit: 'Credit',
            export_col_dc: 'D/C',
            export_col_balance: 'Saldo',
            export_sheet_mutasi: 'Mutasi Rekening',
            export_suffix_mutasi: '_mutasi_lengkap.xlsx',
            footer_credit_html: '&copy; 2026 Imam Wahyudi dan Indah Tri Hartini &bull; 100% Client-Side Processing &bull; Zero Server Data Storage',
            err_bca_pdfjs_missing: 'Library PDF.js belum dimuat. Pastikan koneksi internet aktif untuk memuat library.',
            err_bri_csv_insufficient: 'File CSV Bank BRI tidak memiliki baris data yang cukup.',
            err_bri_excel_insufficient: 'File Excel Bank BRI tidak memiliki baris data yang cukup.',
            err_bri_columns_unknown: 'Format kolom Bank BRI tidak dikenali. Pastikan file memiliki kolom Tanggal (TGL_TRAN), Keterangan (DESK_TRAN / REMARK_CUSTOM), dan Mutasi Debet/Kredit.',
            err_bri_no_transactions: 'Tidak ditemukan transaksi valid pada file Bank BRI ini. Periksa apakah baris data kosong.',
            err_bsi_insufficient: 'Tabel mutasi BSI tidak memiliki baris data yang cukup.',
            err_bsi_header_missing: 'Header tabel mutasi BSI tidak ditemukan (kolom Waktu Transaksi / Deskripsi).',
            err_mandiri_csv_insufficient: 'File CSV Bank Mandiri tidak memiliki baris data yang cukup.',
            err_mandiri_excel_insufficient: 'File Excel Bank Mandiri tidak memiliki baris data yang cukup.',
            err_mandiri_columns_unknown: 'Format kolom Bank Mandiri tidak dikenali. Pastikan file memiliki kolom Tanggal (PostDate), Keterangan (Remarks), dan Nominal Debit/Kredit.',
            err_mandiri_no_transactions: 'Tidak ditemukan transaksi valid pada file Bank Mandiri ini. Periksa apakah baris data kosong atau terpotong.'
        }
    };

    function readStoredLang() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (SUPPORTED_LANGS.includes(stored)) {
                return stored;
            }
        } catch (e) {
            // Ignore storage access errors
        }
        return DEFAULT_LANG;
    }

    let currentLang = readStoredLang();
    document.documentElement.lang = currentLang;

    function getLang() {
        return currentLang;
    }

    function getLocale() {
        return currentLang === 'id' ? 'id-ID' : 'en-US';
    }

    function t(key, params) {
        const dict = TRANSLATIONS[currentLang] || TRANSLATIONS[DEFAULT_LANG];
        let str = dict[key];
        if (str === undefined) {
            str = TRANSLATIONS[DEFAULT_LANG][key];
        }
        if (str === undefined) {
            return key;
        }
        if (params && typeof params === 'object') {
            str = str.replace(/\{(\w+)\}/g, (match, token) =>
                params[token] !== undefined ? String(params[token]) : match
            );
        }
        return str;
    }

    function syncSwitcherButtons() {
        document.querySelectorAll('.lang-btn').forEach(btn => {
            const isActive = btn.dataset.lang === currentLang;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
    }

    function applyTranslations() {
        document.title = t('page_title');

        document.querySelectorAll('[data-i18n]').forEach(el => {
            el.textContent = t(el.dataset.i18n);
        });

        document.querySelectorAll('[data-i18n-html]').forEach(el => {
            el.innerHTML = t(el.dataset.i18nHtml);
        });

        document.querySelectorAll('[data-i18n-aria]').forEach(el => {
            el.setAttribute('aria-label', t(el.dataset.i18nAria));
        });

        syncSwitcherButtons();
    }

    function setLang(lang) {
        if (!SUPPORTED_LANGS.includes(lang)) return;
        currentLang = lang;
        try {
            localStorage.setItem(STORAGE_KEY, lang);
        } catch (e) {
            // Ignore storage access errors
        }
        document.documentElement.lang = lang;
        applyTranslations();
        window.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
    }

    window.I18N = {
        getLang,
        getLocale,
        t,
        setLang,
        applyTranslations
    };
})();
