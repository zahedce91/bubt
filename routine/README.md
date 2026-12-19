📋 Routine Preparation Tool
An interactive, browser-based routine management system for creating, editing, and printing intake-wise, faculty-wise, and room-wise schedules.

🚀 Features
Visual Routine Editor with three views:

Intake-wise 📘

Faculty-wise 👨‍🏫

Room-wise 🏫

Undo/Redo support for all operations.

Drag-resize views with responsive layout.

Single & double click cell actions for quick editing and deletion.

Conflict Detection:

Intake overlap

Faculty conflict

Room conflict

Dynamic Filtering: Intake, Faculty, Room selectors.

Input Fields with suggestions from dynamic lists.

Data Management:

Save/load to/from browser localStorage.

Import/export JSON files.

Optional auto-upload (placeholder).

Printable Reports:

All Intake, Faculty, and Room schedules.

Combined Day-wise reports.

Mapping Editors:

Intake → Course list

Intake+Course → Faculty

Program-wise Days and Slots

🛠 Technologies Used
HTML5, CSS3

Bootstrap 5.3.2

Vanilla JavaScript (ES6+)

📂 File
routine.html: Single HTML file with embedded CSS and JavaScript. No external dependency except Bootstrap CDN.

🧰 How to Use
Open routine.html in any modern web browser.

Use the sidebar filters and input form to add/edit routines.

Double-click a cell to add/remove entries.

Use the top bar to Undo/Redo, Save, Load, or Print.

Customize mappings and lists at the bottom accordion editors.

💾 Data Persistence
Your work is saved in localStorage automatically.

Use 📥 and 📤 buttons to import/export JSON backups manually.

📎 Developer Info
Developed by: Md. Zahed Hossain

Version: 1.1

📌 Notes
Works offline.

No server/database required.

Fully dynamic & responsive.

Future scope includes cloud sync, multi-user support, and role-based access.
