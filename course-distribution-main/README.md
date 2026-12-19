# BUBT Course Distribution System

A standalone, high-performance web application for managing academic course distributions, real-time faculty code assignments, frontend-editable faculty directory & designation management, real-time faculty workload tracking, lab explorer, and Word (.docx) / Excel (.xlsx) exports.

---

## 🚀 How to Run on Any PC

### Option 1: Quick Launcher (Recommended)
Double-click **`start.bat`**.
- Starts a local web server and opens the web application in your browser.

### Option 2: First-Time Setup on a New PC
Double-click **`first_start.bat`**.
- Automatically checks if Python is installed.
- Installs necessary Python packages (`python-docx`, `openpyxl`, `pandas`).
- Launches the web application automatically.

### Option 3: Direct Browser Launch (No Python or Server Needed!)
Simply double-click **`index.html`**.
- The entire web application, including real-time faculty assigning, editable faculty directory, Word (`.docx`) report generation, and Excel (`.xlsx`) export, runs **100% natively in any web browser** (Chrome, Edge, Firefox) without requiring any server!

---

## 👨‍🏫 Frontend Faculty Directory & Designation Manager
- **Full CRUD Management**: Add new faculty members, edit names/designations, and remove faculty directly in the UI.
- **Word Export Cell Preview**: Live preview showing exact 2-line formatting for Word (`.docx`) table exports.
- **Cascade Code Renaming**: Renaming a faculty code automatically offers to cascade-update all assigned course sections.
- **Dynamic Autocomplete**: Course assignment input fields provide instant autocomplete suggestions populated from active faculty entries.
- **JSON Import / Export**: Backup, share, or import faculty directories with one click (`faculty_info.json`).
- **Workload Integration**: Faculty full names and designations are automatically reflected in the Workload Monitor.

---

## 📂 Package Contents
* `start.bat` - Quick Windows Launcher
* `first_start.bat` - First-Time Setup & Package Installer for New PCs
* `index.html` - Main Web Interface
* `style.css` - Glassmorphic Dark Design System
* `app.js` - Real-Time Logic, Faculty Manager, Settings & Analytics Engine
* `course_data.js` - Pre-loaded Course Dataset (98 sections)
* `course_data.json` - Raw JSON Course Data
* `faculty_info.json` - Default Faculty Directory JSON
* `Fall 2026_Course Distribution.xlsx` - Original Excel Spreadsheet
* `export_docx.py` - Python Word Report Exporter
* `README.md` - Setup and User Guide

