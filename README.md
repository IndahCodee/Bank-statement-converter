# Bank Statement Converter

A client-side tool that turns Indonesian bank statements (**Bank Mandiri**, **Bank Central Asia / BCA**, **Bank Rakyat Indonesia / BRI** and **Bank Syariah Indonesia / BSI**) into an **Odoo Bank Statement** import file and a full Excel transaction table for review and audit.

> **Less reformatting. More reconciling.** Four banks, two clean Excel exports, and not a single byte uploaded.

---

## Why it exists

Every bank exports statements differently: CSV files with different separators (comma, semicolon, tab), line endings from different operating systems (Windows, classic Mac, Unix), multi-line digital PDFs, and web exports that are really HTML tables saved as `.xls`. Getting that data into an ERP such as Odoo Accounting usually means manual retyping, or uploading confidential statements to a third-party service.

**Bank Statement Converter** does the whole conversion inside the browser. Files are parsed in your computer's memory and are never sent to a server, so financial data stays private.

---

## Architecture and workflow

![Bank Statement Converter workflow](public/workflow.svg)

---

## Key advantages

### 1. Private by design (zero uploads)
* Parsing, text clean-up and Excel generation all run in your local browser.
* No statement, account number or customer detail is sent to an external server, API or database.
* Works fully offline once the page has loaded.

### 2. Reads the original BCA PDF
* BCA e-statement PDFs are read directly with PDF.js in the browser.
* No detour through a PDF-to-text converter or desktop software.
* Transactions keep their exact order because text is grouped by its X and Y position on the page.

### 3. Universal CSV engine
* Detects the column separator automatically: semicolon (`;`), comma (`,`), tab (`\t`) or pipe (`|`).
* Handles every line ending: `\r\n` (Windows/DOS), `\n` (Unix/Linux) and `\r` (classic Mac).
* Removes the UTF-8 byte-order mark (`﻿`) that Microsoft Excel adds, so headers are never misread.

### 4. Accepts the file you already have
* **Bank Mandiri and BRI**: original `.csv` files or native Excel `.xlsx / .xls`, with no conversion before upload.
* **BSI**: true binary `.xlsx` as well as the HTML-table `.xls` exported by BSI Net Banking, without crashes or "invalid HTML" errors.

### 5. One transaction, one clear line
* Multi-line transaction details (transaction type, transfer reference, remark, sender or recipient name) are merged into one complete description.
* **Debits (DB)** become negative amounts and **credits (CR)** positive amounts, the way Odoo expects them.

### 6. A balance check you can trust (BCA)
* On BCA statements, the running balance is rebuilt line by line and compared with the printed balance.
* Any gap is flagged before export, so a missed transaction shows up now rather than at the audit.
* For the other banks, the balance printed in the file is carried into the export.

### 7. Errors that tell you what to fix
* Required columns (date, description, debit, credit) are checked as soon as the file is read.
* If the layout is wrong or the file belongs to a different bank, the message names what is missing.

### 8. Two Excel exports from one upload
* **Odoo statement (.xlsx)**: exactly the four standard columns (`Date`, `Label`, `Partner`, `Amount`), ready to import into Odoo Accounting.
* **Full transaction table (.xlsx)**: every transaction with separate debit and credit, D/C type and running balance, for review and internal audit.
* A preview of the account details and transactions is shown before you download.

---

## Supported banks and input formats

| Bank | Accepted input | Download channel | How it's processed |
| :--- | :---: | :--- | :--- |
| **Bank Mandiri** | `.csv`, `.xlsx`, `.xls` | Kopra Mandiri / Mandiri Online | Detects the different header names (`PostDate`, `Remarks`, `Debit`, `Credit`, `Balance`) in CSV and Excel files. |
| **Bank Central Asia (BCA)** | `.pdf` | KlikBCA Bisnis / e-statement (current and savings accounts) | Reads the digital PDF directly, rebuilds multi-line transfer notes, infers the year from the statement period and checks every running balance. |
| **Bank BRI** | `.csv`, `.xlsx`, `.xls` | CMS BRI / QLola / BRImo | Normalises `TGL_TRAN`, `DESK_TRAN`, `REMARK_CUSTOM`, `MUTASI_DEBET`, `MUTASI_KREDIT` and `SALDO_AKHIR_MUTASI`. |
| **Bank Syariah Indonesia (BSI)** | `.xlsx`, `.xls` | BSI Net Banking / CMS Giro Wadiah | Extracts account number, holder and period, then the multi-column transaction table, from binary `.xlsx` or the HTML-table `.xls` export. |

---

## Odoo Accounting import schema

The **Odoo statement (.xlsx)** follows Odoo Accounting's bank statement import layout:

| Odoo column | Data type | Transformation | Example |
| :--- | :--- | :--- | :--- |
| **Date** | `YYYY-MM-DD` | ISO-8601 date, combining the transaction day with the statement year. | `2026-02-01` |
| **Label** | `String` | Transaction type, reference, transfer note and counterparty name in one line. | `TRSF E-BANKING CR 0102/FTSCY/WS95031 karpet mesjid IBNU JAYA IRIANTO` |
| **Partner** | `String` | Left empty, for Odoo's reconciliation rules or manual matching. | *(optional)* |
| **Amount** | `Numeric` | Decimal number; **positive** for credits (CR), **negative** for debits (DB). | `200856.00` / `-50000.00` |

The **full transaction table (.xlsx)** contains the columns `No.`, `Date`, `Description`, `Debit`, `Credit`, `D/C` and `Balance`.

---

## Project structure

```text
Bank-statement-converter/
├── index.html                # Landing page: overview, supported banks, output format, privacy
├── tool.html                 # The converter itself, kept focused on the three steps
├── LICENSE                   # MIT licence
├── .gitignore
├── public/
│   ├── BCA.png               # Bank logos
│   ├── Mandiri.png
│   ├── BRI.png
│   ├── BSI.png
│   ├── workflow.svg          # Workflow and architecture diagram
│   └── fonts/                # Latin Modern Roman (GUST Font License) for the classic look
├── src/
│   ├── css/
│   │   └── style.css         # Classic editorial theme, light and "cocoa" dark mode
│   └── js/
│       ├── app.js            # Converter controller and file router
│       ├── ui.js             # Theme switch, mobile menu, scroll progress
│       ├── csv-utils.js      # Universal CSV normaliser (separators and line endings)
│       ├── bca-parser.js     # BCA PDF parser
│       ├── mandiri-parser.js # Bank Mandiri CSV & XLSX parser
│       ├── bri-parser.js     # BRI CSV & XLSX parser
│       └── bsi-parser.js     # BSI Excel & HTML-as-XLS parser
└── README.md
```

---

## Running and deploying

No build step or compilation is needed.

### Option 1: open it directly
Double-click `tool.html` to go straight to the converter (or `index.html` for the landing page), or drag it into Chrome, Edge, Firefox or Safari. No Node.js, Python or terminal required. (An internet connection is needed the first time so the SheetJS and PDF.js libraries can load.)

### Option 2: local server (optional)

```bash
# Python
python -m http.server

# Node.js
npx serve .
```

### Option 3: static hosting
Deploy as-is to:
* **GitHub Pages** (a workflow is included in `.github/workflows/deploy-pages.yml`)
* **Vercel** / **Netlify** / **Cloudflare Pages**
* **Nginx** / **Apache** / **AWS S3**

---

## Security and confidentiality

Bank statements are confidential business and personal information. The tool protects them by:
1. **Processing on your device only.** Statement files never leave your computer.
2. **Holding data in memory only.** Data lives in the open browser tab and is not stored permanently.
3. **No tracking.** No analytics, telemetry or third-party tracking scripts.

---

## Licence

Released under the [MIT License](LICENSE). The Latin Modern Roman fonts in `public/fonts/` are distributed under the GUST Font License (see `public/fonts/GUST-FONT-LICENSE.txt`).
