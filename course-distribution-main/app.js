/* ==========================================================================
   BUBT Course Distribution System Application Logic
   ========================================================================== */

(function () {
  'use strict';

  // Storage keys
  const STORAGE_KEY = 'BUBT_CIVIL_COURSE_DISTRIBUTION_2026';
  const SETTINGS_STORAGE_KEY = 'BUBT_COURSE_SYSTEM_SETTINGS';
  const FACULTY_STORAGE_KEY = 'BUBT_FACULTY_INFO_STORAGE';

  // Default Faculty Designation Lookup Table (Civil Engineering Department)
  const DEFAULT_FACULTY_INFO = {
  };

  let FACULTY_INFO = {};

  // Parse faculty multi-line text into structured components
  function parseFacultyEntry(code, text) {
    if (!text) return { code, name: code, designation: 'Lecturer, Dept. of CE' };
    const lines = String(text).split('\n');
    let line1 = (lines[0] || '').trim();
    let line2 = lines.slice(1).join('\n').trim() || 'Lecturer, Dept. of CE';

    // Extract name: remove (CODE) from line1 if present
    let name = line1.replace(new RegExp(`\\(${code}\\)`, 'i'), '').trim();
    if (!name) name = line1;
    return { code, name, designation: line2 };
  }

  // Format structured faculty data into standard multi-line string
  function formatFacultyEntry(name, code, designation) {
    const cleanCode = (code || '').trim().toUpperCase();
    const cleanName = (name || '').trim();
    const cleanDesig = (designation || '').trim() || 'Lecturer, Dept. of CE';
    return `${cleanName} (${cleanCode})\n${cleanDesig}`;
  }

  // Load Faculty Info from LocalStorage
  function loadFacultyInfo() {
    const saved = localStorage.getItem(FACULTY_STORAGE_KEY);
    if (saved) {
      try {
        FACULTY_INFO = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved faculty info:', e);
        FACULTY_INFO = { ...DEFAULT_FACULTY_INFO };
      }
    } else {
      FACULTY_INFO = { ...DEFAULT_FACULTY_INFO };
    }
  }

  // Save Faculty Info to LocalStorage and update related UI
  function saveFacultyInfo() {
    localStorage.setItem(FACULTY_STORAGE_KEY, JSON.stringify(FACULTY_INFO));
    updateFacultyCodeDatalist();
    updateFacultyBadge();
  }

  // Update datalist for quick autocomplete in course table inputs
  function updateFacultyCodeDatalist() {
    const datalist = document.getElementById('facultyCodeList');
    if (!datalist) return;
    const codes = Object.keys(FACULTY_INFO).sort();
    datalist.innerHTML = codes.map(code => {
      const parsed = parseFacultyEntry(code, FACULTY_INFO[code]);
      return `<option value="${code}">${escapeHtml(parsed.name)} (${escapeHtml(parsed.designation.split('\n')[0])})</option>`;
    }).join('');
  }

  // Update badge count in Faculty tab
  function updateFacultyBadge() {
    const countEl = document.getElementById('badgeFacultyDirCount');
    if (countEl) {
      countEl.textContent = Object.keys(FACULTY_INFO).length;
    }
  }

  // Application State
  let courses = [];
  let systemSettings = {
    semester: 'Fall 2026',
    department: 'Department of Civil Engineering',
    university: 'Bangladesh University of Business and Technology'
  };

  let currentTab = 'all';
  let facultySearchQuery = '';
  let filters = {
    search: '',
    shift: 'ALL',
    type: 'ALL',
    status: 'ALL',
    intake: 'ALL'
  };

  // DOM Elements
  const el = {
    // Header & Settings
    brandLogoText: document.getElementById('brandLogoText'),
    headerUniversityText: document.getElementById('headerUniversityText'),
    headerSubtext: document.getElementById('headerSubtext'),
    btnOpenSettings: document.getElementById('btnOpenSettings'),
    btnCloseSettings: document.getElementById('btnCloseSettings'),
    btnCancelSettings: document.getElementById('btnCancelSettings'),
    settingsModal: document.getElementById('settingsModal'),
    inputSemester: document.getElementById('inputSemester'),
    inputDepartment: document.getElementById('inputDepartment'),
    inputUniversity: document.getElementById('inputUniversity'),
    previewUniText: document.getElementById('previewUniText'),
    previewDeptText: document.getElementById('previewDeptText'),
    previewSemText: document.getElementById('previewSemText'),

    // Faculty Modal
    facultyModal: document.getElementById('facultyModal'),
    facultyModalTitle: document.getElementById('facultyModalTitle'),
    inputFacultyCode: document.getElementById('inputFacultyCode'),
    inputFacultyName: document.getElementById('inputFacultyName'),
    inputFacultyDesignation: document.getElementById('inputFacultyDesignation'),
    editingOriginalCode: document.getElementById('editingOriginalCode'),
    previewFacultyInfo: document.getElementById('previewFacultyInfo'),
    facultyTableBody: document.getElementById('facultyTableBody'),
    facultySearchInput: document.getElementById('facultySearchInput'),

    // KPI Cards
    kpiTotalSections: document.getElementById('kpiTotalSections'),
    kpiAssigned: document.getElementById('kpiAssigned'),
    kpiUnassigned: document.getElementById('kpiUnassigned'),
    kpiContactHours: document.getElementById('kpiContactHours'),
    kpiTotalCredits: document.getElementById('kpiTotalCredits'),

    // Day Shift Program Card Stats
    dayAssignedBadge: document.getElementById('dayAssignedBadge'),
    dayTotalSec: document.getElementById('dayTotalSec'),
    dayTotalHrs: document.getElementById('dayTotalHrs'),
    dayTheorySec: document.getElementById('dayTheorySec'),
    dayTheoryHrs: document.getElementById('dayTheoryHrs'),
    dayLabSec: document.getElementById('dayLabSec'),
    dayLabHrs: document.getElementById('dayLabHrs'),

    // Evening Shift Program Card Stats
    eveAssignedBadge: document.getElementById('eveAssignedBadge'),
    eveTotalSec: document.getElementById('eveTotalSec'),
    eveTotalHrs: document.getElementById('eveTotalHrs'),
    eveTheorySec: document.getElementById('eveTheorySec'),
    eveTheoryHrs: document.getElementById('eveTheoryHrs'),
    eveLabSec: document.getElementById('eveLabSec'),
    eveLabHrs: document.getElementById('eveLabHrs'),

    // Tabs
    tabButtons: document.querySelectorAll('.tab-btn'),
    tabPanels: document.querySelectorAll('.tab-panel'),
    badgeAllCount: document.getElementById('badgeAllCount'),
    badgeLabCount: document.getElementById('badgeLabCount'),
    badgeFacultyCount: document.getElementById('badgeFacultyCount'),

    // Filters
    searchInput: document.getElementById('searchInput'),
    shiftFilter: document.getElementById('shiftFilter'),
    typeFilter: document.getElementById('typeFilter'),
    statusFilter: document.getElementById('statusFilter'),
    intakeFilter: document.getElementById('intakeFilter'),

    // Views
    allTableBody: document.getElementById('allTableBody'),
    labTableBody: document.getElementById('labTableBody'),
    labShiftFilter: document.getElementById('labShiftFilter'),
    labSummaryText: document.getElementById('labSummaryText'),
    workloadGrid: document.getElementById('workloadGrid'),
    analyticsContainer: document.getElementById('analyticsContainer'),

    // Action Buttons
    btnExportDocx: document.getElementById('btnExportDocx'),
    btnExportExcel: document.getElementById('btnExportExcel'),
    btnExportCSV: document.getElementById('btnExportCSV'),
    btnImportExcel: document.getElementById('btnImportExcel'),
    fileInputExcel: document.getElementById('fileInputExcel'),
    btnResetData: document.getElementById('btnResetData'),
    toastContainer: document.getElementById('toastContainer')
  };

  // Initialize App
  function init() {
    loadFacultyInfo();
    updateFacultyCodeDatalist();
    updateFacultyBadge();
    loadSettings();
    loadData();
    updateSystemUI();
    populateIntakeFilterOptions();
    bindEvents();
    renderAll();
  }

  // Load Settings from LocalStorage
  function loadSettings() {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (saved) {
      try {
        systemSettings = { ...systemSettings, ...JSON.parse(saved) };
      } catch (e) {
        console.error('Failed to parse settings:', e);
      }
    }
  }

  // Save Settings to LocalStorage
  function saveSettings() {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(systemSettings));
  }

  // Update Header & Document UI with System Settings
  function updateSystemUI() {
    if (el.headerUniversityText) {
      el.headerUniversityText.textContent = `${systemSettings.university} Course Distribution`;
    }
    if (el.headerSubtext) {
      el.headerSubtext.textContent = `${systemSettings.department} • ${systemSettings.semester} Term`;
    }
    if (el.brandLogoText) {
      const words = systemSettings.department.replace(/Department of/i, '').trim().split(' ');
      const logoCode = words.map(w => w[0]).join('').substring(0, 3).toUpperCase() || 'CE';
      el.brandLogoText.textContent = logoCode;
    }
    document.title = `${systemSettings.department} - Course Distribution (${systemSettings.semester})`;
  }

  // Open & Close Settings Modal
  function openSettingsModal() {
    if (el.inputSemester) el.inputSemester.value = systemSettings.semester;
    if (el.inputDepartment) el.inputDepartment.value = systemSettings.department;
    if (el.inputUniversity) el.inputUniversity.value = systemSettings.university;
    updateSettingsPreview();
    if (el.settingsModal) el.settingsModal.classList.add('active');
  }

  function closeSettingsModal() {
    if (el.settingsModal) el.settingsModal.classList.remove('active');
  }

  function updateSettingsPreview() {
    if (el.previewUniText) el.previewUniText.textContent = el.inputUniversity ? el.inputUniversity.value : systemSettings.university;
    if (el.previewDeptText) el.previewDeptText.textContent = el.inputDepartment ? el.inputDepartment.value : systemSettings.department;
    if (el.previewSemText) el.previewSemText.textContent = el.inputSemester ? el.inputSemester.value : systemSettings.semester;
  }

  window.setPresetSemester = function (val) {
    if (el.inputSemester) {
      el.inputSemester.value = val;
      updateSettingsPreview();
    }
  };

  window.setPresetDept = function (val) {
    if (el.inputDepartment) {
      el.inputDepartment.value = val;
      updateSettingsPreview();
    }
  };

  window.saveSystemSettings = function () {
    systemSettings.semester = el.inputSemester.value.trim() || 'Fall 2026';
    systemSettings.department = el.inputDepartment.value.trim() || 'Department of Civil Engineering';
    systemSettings.university = el.inputUniversity.value.trim() || 'Bangladesh University of Business and Technology';

    saveSettings();
    updateSystemUI();
    closeSettingsModal();
    showToast(`Settings updated: ${systemSettings.semester} • ${systemSettings.department}`);
  };

  // Load Data from LocalStorage or Default JS
  function loadData() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        courses = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse localStorage data:', e);
        courses = window.INITIAL_COURSE_DATA || [];
      }
    } else {
      courses = window.INITIAL_COURSE_DATA || [];
    }
  }

  // Save Data to LocalStorage
  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
  }

  // Populate Intake Filter Dropdown
  function populateIntakeFilterOptions() {
    if (!el.intakeFilter) return;
    const intakes = setSortedUnique(courses.map(c => c.intake_section));
    el.intakeFilter.innerHTML = '<option value="ALL">All Intakes</option>' +
      intakes.map(intk => `<option value="${intk}">Intake ${intk}</option>`).join('');
  }

  function setSortedUnique(arr) {
    return Array.from(new Set(arr)).sort();
  }

  // Bind UI Events
  function bindEvents() {
    // Faculty Search
    if (el.facultySearchInput) {
      el.facultySearchInput.addEventListener('input', (e) => {
        facultySearchQuery = e.target.value.trim().toLowerCase();
        renderFacultyDirectory();
      });
    }

    // Settings Modal
    if (el.btnOpenSettings) el.btnOpenSettings.addEventListener('click', openSettingsModal);
    if (el.btnCloseSettings) el.btnCloseSettings.addEventListener('click', closeSettingsModal);
    if (el.btnCancelSettings) el.btnCancelSettings.addEventListener('click', closeSettingsModal);

    if (el.inputSemester) el.inputSemester.addEventListener('input', updateSettingsPreview);
    if (el.inputDepartment) el.inputDepartment.addEventListener('input', updateSettingsPreview);
    if (el.inputUniversity) el.inputUniversity.addEventListener('input', updateSettingsPreview);

    // Tabs Navigation
    el.tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        switchTab(tab);
      });
    });

    // Filters
    if (el.searchInput) {
      el.searchInput.addEventListener('input', (e) => {
        filters.search = e.target.value.trim().toLowerCase();
        renderActiveView();
      });
    }

    if (el.shiftFilter) {
      el.shiftFilter.addEventListener('change', (e) => {
        filters.shift = e.target.value;
        renderActiveView();
      });
    }

    if (el.typeFilter) {
      el.typeFilter.addEventListener('change', (e) => {
        filters.type = e.target.value;
        renderActiveView();
      });
    }

    if (el.statusFilter) {
      el.statusFilter.addEventListener('change', (e) => {
        filters.status = e.target.value;
        renderActiveView();
      });
    }

    if (el.intakeFilter) {
      el.intakeFilter.addEventListener('change', (e) => {
        filters.intake = e.target.value;
        renderActiveView();
      });
    }

    if (el.labShiftFilter) {
      el.labShiftFilter.addEventListener('change', () => {
        renderLabExplorer();
      });
    }

    // Export & Data Management
    if (el.btnExportDocx) el.btnExportDocx.addEventListener('click', exportToDocx);
    if (el.btnExportExcel) el.btnExportExcel.addEventListener('click', exportToExcel);
    if (el.btnExportCSV) el.btnExportCSV.addEventListener('click', exportToCSV);
    if (el.btnResetData) el.btnResetData.addEventListener('click', confirmResetData);
    if (el.btnImportExcel) el.btnImportExcel.addEventListener('click', () => el.fileInputExcel.click());
    if (el.fileInputExcel) el.fileInputExcel.addEventListener('change', handleExcelImport);
  }

  // Switch Tab View
  function switchTab(tabId) {
    currentTab = tabId;
    el.tabButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    el.tabPanels.forEach(panel => {
      panel.classList.toggle('active', panel.id === `tab-${tabId}`);
    });
    renderActiveView();
  }

  // Apply Quick Filter from Program Cards
  window.applyQuickFilter = function (shift, type) {
    filters.shift = shift;
    filters.type = type;

    if (el.shiftFilter) el.shiftFilter.value = shift;
    if (el.typeFilter) el.typeFilter.value = type;

    switchTab('all');
    showToast(`Filter applied: ${shift} Shift • ${type === 'ALL' ? 'All Types' : type}`);
  };

  // Render All Views & Dashboard
  function renderAll() {
    renderDashboard();
    renderActiveView();
  }

  function renderActiveView() {
    if (currentTab === 'all') renderAllCoursesTable();
    else if (currentTab === 'labs') renderLabExplorer();
    else if (currentTab === 'workload') renderFacultyWorkload();
    else if (currentTab === 'analytics') renderAnalytics();
    else if (currentTab === 'faculty') renderFacultyDirectory();
  }

  // Render Live KPI Dashboard & Shift Cards
  function renderDashboard() {
    const total = courses.length;
    const assigned = courses.filter(c => c.faculty_code && c.faculty_code.trim() !== '').length;
    const unassigned = total - assigned;

    const totalCH = courses.reduce((sum, c) => sum + (c.contact_hour || 0), 0);
    const totalCR = courses.reduce((sum, c) => sum + (c.credit || 0), 0);

    // Day Shift Courses
    const dayCourses = courses.filter(c => c.shift === 'Day');
    const dayTheory = dayCourses.filter(c => c.course_type === 'THEORY');
    const dayLab = dayCourses.filter(c => c.course_type === 'SESSIONAL');
    const dayAssigned = dayCourses.filter(c => c.faculty_code && c.faculty_code.trim() !== '').length;

    const dayTotalCH = dayCourses.reduce((sum, c) => sum + (c.contact_hour || 0), 0);
    const dayTheoryCH = dayTheory.reduce((sum, c) => sum + (c.contact_hour || 0), 0);
    const dayLabCH = dayLab.reduce((sum, c) => sum + (c.contact_hour || 0), 0);

    // Evening Shift Courses
    const eveCourses = courses.filter(c => c.shift === 'Evening');
    const eveTheory = eveCourses.filter(c => c.course_type === 'THEORY');
    const eveLab = eveCourses.filter(c => c.course_type === 'SESSIONAL');
    const eveAssigned = eveCourses.filter(c => c.faculty_code && c.faculty_code.trim() !== '').length;

    const eveTotalCH = eveCourses.reduce((sum, c) => sum + (c.contact_hour || 0), 0);
    const eveTheoryCH = eveTheory.reduce((sum, c) => sum + (c.contact_hour || 0), 0);
    const eveLabCH = eveLab.reduce((sum, c) => sum + (c.contact_hour || 0), 0);

    // Sessional / Lab
    const labCourses = courses.filter(c => c.course_type === 'SESSIONAL');

    // Faculty Count in active distribution
    const uniqueFaculty = setSortedUnique(courses.map(c => c.faculty_code ? c.faculty_code.trim().toUpperCase() : '').filter(Boolean));

    // Update KPI Text
    if (el.kpiTotalSections) el.kpiTotalSections.textContent = total;
    if (el.kpiAssigned) el.kpiAssigned.textContent = `${assigned} (${Math.round((assigned / total) * 100 || 0)}%)`;
    if (el.kpiUnassigned) el.kpiUnassigned.textContent = unassigned;
    if (el.kpiContactHours) el.kpiContactHours.textContent = `${totalCH.toFixed(1)} hrs`;
    if (el.kpiTotalCredits) el.kpiTotalCredits.textContent = `${totalCR.toFixed(1)} cr`;

    // Update Day Shift Card
    if (el.dayTotalSec) el.dayTotalSec.textContent = dayCourses.length;
    if (el.dayTotalHrs) el.dayTotalHrs.textContent = `${dayTotalCH.toFixed(1)} hrs`;
    if (el.dayTheorySec) el.dayTheorySec.textContent = dayTheory.length;
    if (el.dayTheoryHrs) el.dayTheoryHrs.textContent = `${dayTheoryCH.toFixed(1)} hrs`;
    if (el.dayLabSec) el.dayLabSec.textContent = dayLab.length;
    if (el.dayLabHrs) el.dayLabHrs.textContent = `${dayLabCH.toFixed(1)} hrs`;
    if (el.dayAssignedBadge) {
      el.dayAssignedBadge.textContent = `${dayAssigned} / ${dayCourses.length} Assigned`;
      el.dayAssignedBadge.className = `badge ${dayAssigned === dayCourses.length ? 'badge-assigned' : 'badge-unassigned'}`;
    }

    // Update Evening Shift Card
    if (el.eveTotalSec) el.eveTotalSec.textContent = eveCourses.length;
    if (el.eveTotalHrs) el.eveTotalHrs.textContent = `${eveTotalCH.toFixed(1)} hrs`;
    if (el.eveTheorySec) el.eveTheorySec.textContent = eveTheory.length;
    if (el.eveTheoryHrs) el.eveTheoryHrs.textContent = `${eveTheoryCH.toFixed(1)} hrs`;
    if (el.eveLabSec) el.eveLabSec.textContent = eveLab.length;
    if (el.eveLabHrs) el.eveLabHrs.textContent = `${eveLabCH.toFixed(1)} hrs`;
    if (el.eveAssignedBadge) {
      el.eveAssignedBadge.textContent = `${eveAssigned} / ${eveCourses.length} Assigned`;
      el.eveAssignedBadge.className = `badge ${eveAssigned === eveCourses.length ? 'badge-assigned' : 'badge-unassigned'}`;
    }

    // Update Tab Badges
    if (el.badgeAllCount) el.badgeAllCount.textContent = total;
    if (el.badgeLabCount) el.badgeLabCount.textContent = labCourses.length;
    if (el.badgeFacultyCount) el.badgeFacultyCount.textContent = uniqueFaculty.length;
    updateFacultyBadge();
  }

  // Filter Courses Array
  function getFilteredCourses(typeOverride = null) {
    return courses.filter(c => {
      // Search term
      if (filters.search) {
        const query = filters.search;
        const matchesCode = (c.course_code || '').toLowerCase().includes(query);
        const matchesTitle = (c.course_title || '').toLowerCase().includes(query);
        const matchesIntake = (c.intake_section || '').toLowerCase().includes(query);
        const matchesFaculty = (c.faculty_code || '').toLowerCase().includes(query);
        if (!matchesCode && !matchesTitle && !matchesIntake && !matchesFaculty) return false;
      }

      // Shift Filter
      if (filters.shift !== 'ALL' && c.shift !== filters.shift) return false;

      // Type Filter
      const targetType = typeOverride || filters.type;
      if (targetType !== 'ALL' && c.course_type !== targetType) return false;

      // Status Filter
      if (filters.status === 'ASSIGNED' && (!c.faculty_code || c.faculty_code.trim() === '')) return false;
      if (filters.status === 'UNASSIGNED' && c.faculty_code && c.faculty_code.trim() !== '') return false;

      // Intake Filter
      if (filters.intake !== 'ALL' && c.intake_section !== filters.intake) return false;

      return true;
    });
  }

  // Render Course Table (Tab 1)
  function renderAllCoursesTable() {
    const list = getFilteredCourses();
    if (!el.allTableBody) return;

    if (list.length === 0) {
      el.allTableBody.innerHTML = `
        <tr>
          <td colspan="11" class="empty-state">
            🔍 No course entries match your current search and filter criteria.
          </td>
        </tr>`;
      return;
    }

    el.allTableBody.innerHTML = list.map((c, index) => {
      const code = (c.faculty_code || '').trim().toUpperCase();
      const isAssigned = code !== '';
      const shiftBadgeClass = c.shift === 'Day' ? 'badge-day' : 'badge-evening';
      const typeBadgeClass = c.course_type === 'THEORY' ? 'badge-theory' : 'badge-sessional';
      const statusBadgeClass = isAssigned ? 'badge-assigned' : 'badge-unassigned';
      const statusText = isAssigned ? `Assigned (${code})` : 'Unassigned';

      const facName = isAssigned && FACULTY_INFO[code] ? parseFacultyEntry(code, FACULTY_INFO[code]).name : '';

      return `
        <tr id="row-${c.id}" class="${isAssigned ? 'row-assigned' : ''}">
          <td style="font-weight: 700; color: var(--text-muted);">${c.id}</td>
          <td><span class="badge ${shiftBadgeClass}">${c.shift.toUpperCase()}</span></td>
          <td style="font-weight: 700; color: var(--accent-cyan);">${c.intake_section}</td>
          <td><span class="badge ${typeBadgeClass}">${c.course_type}</span></td>
          <td style="font-weight: 800; color: #ffffff;">${c.course_code}</td>
          <td style="max-width: 280px; font-weight: 500;" title="${escapeHtml(c.course_title)}">${escapeHtml(c.course_title)}</td>
          <td style="text-align: center; font-weight: 700;">${c.contact_hour}</td>
          <td style="text-align: center; font-weight: 700;">${c.credit}</td>
          <td style="text-align: center;">
            <span style="font-weight: 700; color: ${c.students === 'NEW' ? 'var(--accent-amber)' : 'var(--text-primary)'}">
              ${c.students}
            </span>
          </td>
          <td>
            <span class="badge ${statusBadgeClass}" title="${escapeHtml(facName)}">${statusText}</span>
          </td>
          <td>
            <div class="faculty-input-container">
              <input 
                type="text" 
                class="faculty-code-input ${isAssigned ? 'has-value' : ''}" 
                list="facultyCodeList" 
                placeholder="E.G. MDZH" 
                value="${escapeHtml(code)}" 
                data-id="${c.id}" 
                title="${facName ? escapeHtml(facName) : 'Type or select faculty code'}"
                onchange="window.handleFacultyCodeChange('${c.id}', this.value)"
                onkeydown="window.handleInputKeyNavigation(event, this)"
              />
              <button class="quick-save-btn" onclick="window.handleFacultyCodeSave('${c.id}')" title="Save faculty assignment">
                ✓
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Keyboard navigation for rapidly entering faculty codes in tables
  window.handleInputKeyNavigation = function (event, currentInput) {
    if (event.key === 'Enter') {
      event.preventDefault();
      const id = currentInput.getAttribute('data-id');
      window.handleFacultyCodeChange(id, currentInput.value);

      // Move to next faculty input
      const allInputs = Array.from(document.querySelectorAll('.faculty-code-input'));
      const currentIndex = allInputs.indexOf(currentInput);
      if (currentIndex >= 0 && currentIndex < allInputs.length - 1) {
        allInputs[currentIndex + 1].focus();
        allInputs[currentIndex + 1].select();
      } else {
        currentInput.blur();
      }
    }
  };

  // Render Lab / Sessional Special Explorer (Tab 2)
  function renderLabExplorer() {
    if (!el.labTableBody) return;

    const selectedLabShift = el.labShiftFilter ? el.labShiftFilter.value : 'ALL';

    // Filter specifically for SESSIONAL
    const labList = courses.filter(c => {
      if (c.course_type !== 'SESSIONAL') return false;
      if (selectedLabShift !== 'ALL' && c.shift !== selectedLabShift) return false;
      if (filters.search) {
        const query = filters.search;
        const matchesCode = (c.course_code || '').toLowerCase().includes(query);
        const matchesTitle = (c.course_title || '').toLowerCase().includes(query);
        const matchesIntake = (c.intake_section || '').toLowerCase().includes(query);
        const matchesFaculty = (c.faculty_code || '').toLowerCase().includes(query);
        if (!matchesCode && !matchesTitle && !matchesIntake && !matchesFaculty) return false;
      }
      return true;
    });

    const dayLabs = courses.filter(c => c.course_type === 'SESSIONAL' && c.shift === 'Day');
    const eveLabs = courses.filter(c => c.course_type === 'SESSIONAL' && c.shift === 'Evening');

    if (el.labSummaryText) {
      el.labSummaryText.innerHTML = `Showing <strong>${labList.length} Lab/Sessional Sections</strong> (Day: ${dayLabs.length} | Evening: ${eveLabs.length})`;
    }

    if (labList.length === 0) {
      el.labTableBody.innerHTML = `
        <tr>
          <td colspan="10" class="empty-state">
            🧪 No Lab / Sessional course entries match the selected filter.
          </td>
        </tr>`;
      return;
    }

    el.labTableBody.innerHTML = labList.map(c => {
      const code = (c.faculty_code || '').trim().toUpperCase();
      const isAssigned = code !== '';
      const shiftBadgeClass = c.shift === 'Day' ? 'badge-day' : 'badge-evening';
      const statusBadgeClass = isAssigned ? 'badge-assigned' : 'badge-unassigned';
      const statusText = isAssigned ? `Assigned (${code})` : 'Unassigned';
      const facName = isAssigned && FACULTY_INFO[code] ? parseFacultyEntry(code, FACULTY_INFO[code]).name : '';

      return `
        <tr class="${isAssigned ? 'row-assigned' : ''}">
          <td style="font-weight: 700; color: var(--text-muted);">${c.id}</td>
          <td><span class="badge ${shiftBadgeClass}">${c.shift.toUpperCase()}</span></td>
          <td style="font-weight: 700; color: var(--accent-purple);">${c.intake_section}</td>
          <td style="font-weight: 800; color: #ffffff;">${c.course_code}</td>
          <td style="font-weight: 500;">${escapeHtml(c.course_title)}</td>
          <td style="text-align: center; font-weight: 700; color: var(--accent-cyan);">${c.contact_hour} hrs</td>
          <td style="text-align: center; font-weight: 700;">${c.credit} cr</td>
          <td style="text-align: center; font-weight: 700;">${c.students}</td>
          <td><span class="badge ${statusBadgeClass}" title="${escapeHtml(facName)}">${statusText}</span></td>
          <td>
            <div class="faculty-input-container">
              <input 
                type="text" 
                class="faculty-code-input ${isAssigned ? 'has-value' : ''}" 
                list="facultyCodeList" 
                placeholder="E.G. MDZH" 
                value="${escapeHtml(code)}" 
                data-id="${c.id}" 
                title="${facName ? escapeHtml(facName) : 'Type or select faculty code'}"
                onchange="window.handleFacultyCodeChange('${c.id}', this.value)"
                onkeydown="window.handleInputKeyNavigation(event, this)"
              />
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Render Faculty Workload Monitor (Tab 3)
  function renderFacultyWorkload() {
    if (!el.workloadGrid) return;

    // Group courses by faculty_code
    const facultyMap = {};

    courses.forEach(c => {
      if (c.faculty_code && c.faculty_code.trim() !== '') {
        const code = c.faculty_code.trim().toUpperCase();
        if (!facultyMap[code]) {
          const parsed = parseFacultyEntry(code, FACULTY_INFO[code]);
          facultyMap[code] = {
            code: code,
            name: parsed.name,
            designation: parsed.designation,
            courses: [],
            totalContactHours: 0,
            totalCredits: 0,
            dayCount: 0,
            eveningCount: 0,
            theoryCount: 0,
            sessionalCount: 0,
            totalStudents: 0
          };
        }
        facultyMap[code].courses.push(c);
        facultyMap[code].totalContactHours += (c.contact_hour || 0);
        facultyMap[code].totalCredits += (c.credit || 0);
        if (c.shift === 'Day') facultyMap[code].dayCount++;
        if (c.shift === 'Evening') facultyMap[code].eveningCount++;
        if (c.course_type === 'THEORY') facultyMap[code].theoryCount++;
        if (c.course_type === 'SESSIONAL') facultyMap[code].sessionalCount++;
        if (typeof c.students === 'number') facultyMap[code].totalStudents += c.students;
      }
    });

    const facultyCodes = Object.keys(facultyMap).sort();

    if (facultyCodes.length === 0) {
      el.workloadGrid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>👨‍🏫 No Faculty Codes Assigned Yet</h3>
          <p style="margin-top: 0.5rem;">Start assigning faculty codes to course entries in the "All Course Distribution" tab to see real-time faculty workload analytics here.</p>
        </div>`;
      return;
    }

    el.workloadGrid.innerHTML = facultyCodes.map(code => {
      const f = facultyMap[code];
      const loadStatus = f.totalContactHours > 16 ? 'Overloaded' : (f.totalContactHours < 10 ? 'Light Load' : 'Optimal Load');
      const loadColor = f.totalContactHours > 16 ? 'var(--accent-rose)' : (f.totalContactHours < 10 ? 'var(--accent-amber)' : 'var(--accent-emerald)');

      return `
        <div class="faculty-card">
          <div class="faculty-card-header">
            <div>
              <span class="faculty-badge-lg">${f.code}</span>
              <div style="font-weight: 700; color: #ffffff; font-size: 0.95rem; margin-top: 0.35rem;">
                ${escapeHtml(f.name)}
              </div>
              <div style="font-size: 0.775rem; color: var(--text-secondary); line-height: 1.3;">
                ${escapeHtml(f.designation.split('\n')[0])}
              </div>
            </div>
            <span class="badge" style="background: rgba(255,255,255,0.05); color: ${loadColor}; border: 1px solid ${loadColor}; font-weight: 700; align-self: flex-start;">
              ${loadStatus} (${f.totalContactHours.toFixed(1)} hrs)
            </span>
          </div>

          <div class="workload-stats">
            <div class="stat-box">
              <div class="val">${f.courses.length}</div>
              <div class="lbl">Sections</div>
            </div>
            <div class="stat-box">
              <div class="val" style="color: var(--accent-cyan);">${f.totalContactHours.toFixed(1)}</div>
              <div class="lbl">Contact Hrs</div>
            </div>
            <div class="stat-box">
              <div class="val" style="color: var(--accent-emerald);">${f.totalCredits.toFixed(1)}</div>
              <div class="lbl">Credits</div>
            </div>
          </div>

          <div style="margin-bottom: 0.75rem; font-size: 0.8rem; color: var(--text-secondary); display: flex; gap: 0.75rem; justify-content: space-between;">
            <span>☀️ Day: <strong>${f.dayCount}</strong> | 🌙 Eve: <strong>${f.eveningCount}</strong></span>
            <span>📚 Theory: <strong>${f.theoryCount}</strong> | 🧪 Lab: <strong>${f.sessionalCount}</strong></span>
          </div>

          <div style="font-size: 0.775rem; font-weight: 700; color: var(--text-muted); margin-bottom: 0.5rem; text-transform: uppercase;">
            Assigned Course List (${f.courses.length}):
          </div>

          <div class="assigned-course-list">
            ${f.courses.map(c => `
              <div class="course-item-mini">
                <div>
                  <strong style="color: #ffffff;">${escapeHtml(c.course_code)}</strong> 
                  <span style="color: var(--text-secondary);">(${escapeHtml(c.intake_section)})</span>
                </div>
                <div>
                  <span class="badge ${c.shift === 'Day' ? 'badge-day' : 'badge-evening'}">${c.shift}</span>
                  <span style="font-weight: 700; color: var(--accent-cyan); margin-left: 0.25rem;">${c.contact_hour}h</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  // Render Analytics View (Tab 4)
  function renderAnalytics() {
    if (!el.analyticsContainer) return;

    // Group by intake
    const intakeStats = {};
    courses.forEach(c => {
      const intk = c.intake_section;
      if (!intakeStats[intk]) {
        intakeStats[intk] = { day: 0, evening: 0, theory: 0, sessional: 0, contactHours: 0, credits: 0, students: 0 };
      }
      if (c.shift === 'Day') intakeStats[intk].day++;
      else intakeStats[intk].evening++;
      if (c.course_type === 'THEORY') intakeStats[intk].theory++;
      else intakeStats[intk].sessional++;
      intakeStats[intk].contactHours += (c.contact_hour || 0);
      intakeStats[intk].credits += (c.credit || 0);
      if (typeof c.students === 'number') intakeStats[intk].students += c.students;
    });

    const intakeList = Object.keys(intakeStats).sort();

    el.analyticsContainer.innerHTML = `
      <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.5rem;">
        <h3 style="margin-bottom: 1rem; color: #ffffff;">📊 Intake-Section Course Distribution Matrix</h3>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Intake Section</th>
                <th>Day Sections</th>
                <th>Evening Sections</th>
                <th>Theory Courses</th>
                <th>Sessional Labs</th>
                <th>Total Contact Hrs</th>
                <th>Total Credits</th>
              </tr>
            </thead>
            <tbody>
              ${intakeList.map(intk => {
      const s = intakeStats[intk];
      return `
                  <tr>
                    <td style="font-weight: 800; color: var(--accent-cyan);">${escapeHtml(intk)}</td>
                    <td>${s.day}</td>
                    <td>${s.evening}</td>
                    <td>${s.theory}</td>
                    <td>${s.sessional}</td>
                    <td style="font-weight: 700; color: var(--accent-emerald);">${s.contactHours.toFixed(1)} hrs</td>
                    <td style="font-weight: 700;">${s.credits.toFixed(1)} cr</td>
                  </tr>
                `;
    }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // TAB 5: Faculty Directory & Designation Management
  // ==========================================================================

  function renderFacultyDirectory() {
    if (!el.facultyTableBody) return;

    let codes = Object.keys(FACULTY_INFO).sort();

    if (facultySearchQuery) {
      const q = facultySearchQuery;
      codes = codes.filter(code => {
        const text = FACULTY_INFO[code] || '';
        return code.toLowerCase().includes(q) || text.toLowerCase().includes(q);
      });
    }

    if (codes.length === 0) {
      el.facultyTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="empty-state">
            👨‍🏫 No faculty members match your search criteria.
          </td>
        </tr>`;
      return;
    }

    el.facultyTableBody.innerHTML = codes.map(code => {
      const text = FACULTY_INFO[code] || '';
      const parsed = parseFacultyEntry(code, text);

      // Calculate active course statistics for this faculty code
      const assignedCourses = courses.filter(c => (c.faculty_code || '').trim().toUpperCase() === code);
      const totalLoad = assignedCourses.reduce((sum, c) => sum + (c.contact_hour || 0), 0);

      return `
        <tr>
          <td>
            <span class="faculty-code-tag">${escapeHtml(code)}</span>
          </td>
          <td>
            <div class="faculty-preview-cell">${escapeHtml(text)}</div>
          </td>
          <td style="text-align: center;">
            <span class="badge ${assignedCourses.length > 0 ? 'badge-assigned' : 'badge-unassigned'}">
              ${assignedCourses.length} Section${assignedCourses.length === 1 ? '' : 's'}
            </span>
          </td>
          <td style="text-align: center; font-weight: 700; color: var(--accent-cyan);">
            ${totalLoad > 0 ? totalLoad.toFixed(1) + ' hrs' : '—'}
          </td>
          <td>
            <div class="action-btn-group">
              <button type="button" class="btn-icon btn-edit" onclick="window.openEditFacultyModal('${escapeHtml(code)}')" title="Edit faculty code and designation">
                ✏️ Edit
              </button>
              <button type="button" class="btn-icon btn-delete" onclick="window.deleteFaculty('${escapeHtml(code)}')" title="Delete faculty member">
                🗑️ Delete
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Open modal to add a new faculty
  window.openAddFacultyModal = function () {
    if (!el.facultyModal) return;
    if (el.facultyModalTitle) el.facultyModalTitle.innerHTML = '<span class="icon-glow">👨‍🏫</span> Add New Faculty';
    if (el.editingOriginalCode) el.editingOriginalCode.value = '';
    if (el.inputFacultyCode) {
      el.inputFacultyCode.value = '';
      el.inputFacultyCode.removeAttribute('readonly');
    }
    if (el.inputFacultyName) el.inputFacultyName.value = '';
    if (el.inputFacultyDesignation) {
      el.inputFacultyDesignation.value = `Lecturer, ${systemSettings.department ? systemSettings.department.replace(/Department of /i, 'Dept. of ') : 'Dept. of CE'}`;
    }
    window.updateFacultyModalPreview();
    el.facultyModal.classList.add('active');
    setTimeout(() => { if (el.inputFacultyCode) el.inputFacultyCode.focus(); }, 50);
  };

  // Open modal to edit an existing faculty
  window.openEditFacultyModal = function (code) {
    if (!el.facultyModal) return;
    const text = FACULTY_INFO[code] || '';
    const parsed = parseFacultyEntry(code, text);

    if (el.facultyModalTitle) el.facultyModalTitle.innerHTML = `<span class="icon-glow">✏️</span> Edit Faculty: <strong>${escapeHtml(code)}</strong>`;
    if (el.editingOriginalCode) el.editingOriginalCode.value = code;
    if (el.inputFacultyCode) el.inputFacultyCode.value = code;
    if (el.inputFacultyName) el.inputFacultyName.value = parsed.name;
    if (el.inputFacultyDesignation) el.inputFacultyDesignation.value = parsed.designation;

    window.updateFacultyModalPreview();
    el.facultyModal.classList.add('active');
    setTimeout(() => { if (el.inputFacultyName) el.inputFacultyName.focus(); }, 50);
  };

  // Close faculty modal
  window.closeFacultyModal = function () {
    if (el.facultyModal) el.facultyModal.classList.remove('active');
  };

  // Live preview inside faculty modal
  window.updateFacultyModalPreview = function () {
    if (!el.previewFacultyInfo) return;
    const code = el.inputFacultyCode ? el.inputFacultyCode.value.trim().toUpperCase() : 'CODE';
    const name = el.inputFacultyName ? el.inputFacultyName.value.trim() : 'Faculty Name';
    const desig = el.inputFacultyDesignation ? el.inputFacultyDesignation.value.trim() : 'Designation, Dept. of CE';

    el.previewFacultyInfo.textContent = formatFacultyEntry(name, code, desig);
  };

  // Quick preset button for designation
  window.setPresetFacultyDesig = function (val) {
    if (el.inputFacultyDesignation) {
      el.inputFacultyDesignation.value = val;
      window.updateFacultyModalPreview();
    }
  };

  // Save faculty modal (Add or Edit)
  window.saveFacultyModal = function () {
    const code = el.inputFacultyCode ? el.inputFacultyCode.value.trim().toUpperCase() : '';
    const name = el.inputFacultyName ? el.inputFacultyName.value.trim() : '';
    const desig = el.inputFacultyDesignation ? el.inputFacultyDesignation.value.trim() : '';
    const origCode = el.editingOriginalCode ? el.editingOriginalCode.value.trim().toUpperCase() : '';

    if (!code || !name) {
      alert('Please provide both a Faculty Code and Full Name.');
      return;
    }

    const formatted = formatFacultyEntry(name, code, desig);

    // If editing existing code and code has changed
    if (origCode && origCode !== code) {
      if (FACULTY_INFO[code] && !confirm(`Faculty code "${code}" already exists in directory. Overwrite?`)) {
        return;
      }

      // Check how many courses have the old code assigned
      const assignedCount = courses.filter(c => (c.faculty_code || '').trim().toUpperCase() === origCode).length;
      if (assignedCount > 0) {
        if (confirm(`Update ${assignedCount} assigned course section(s) from code "${origCode}" to "${code}" automatically?`)) {
          courses.forEach(c => {
            if ((c.faculty_code || '').trim().toUpperCase() === origCode) {
              c.faculty_code = code;
            }
          });
          saveData();
        }
      }

      delete FACULTY_INFO[origCode];
    } else if (!origCode && FACULTY_INFO[code]) {
      if (!confirm(`Faculty code "${code}" already exists. Do you want to update its information?`)) {
        return;
      }
    }

    FACULTY_INFO[code] = formatted;
    saveFacultyInfo();
    window.closeFacultyModal();
    renderAll();
    showToast(`Faculty "${code}" saved successfully!`);
  };

  // Delete faculty member with protection checks
  window.deleteFaculty = function (code) {
    const assignedCount = courses.filter(c => (c.faculty_code || '').trim().toUpperCase() === code).length;
    let confirmMsg = `Are you sure you want to remove faculty "${code}" from the directory?`;
    if (assignedCount > 0) {
      confirmMsg += `\n\n⚠️ Note: There are currently ${assignedCount} course sections assigned to "${code}". (Their assignment codes will remain intact in the table unless cleared).`;
    }

    if (confirm(confirmMsg)) {
      delete FACULTY_INFO[code];
      saveFacultyInfo();
      renderAll();
      showToast(`Faculty "${code}" deleted from directory.`);
    }
  };

  // Export Faculty Directory as JSON file
  window.exportFacultyJson = function () {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(FACULTY_INFO, null, 4));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "faculty_info.json");
    document.body.appendChild(dlAnchorElem);
    dlAnchorElem.click();
    dlAnchorElem.remove();
    showToast('Exported faculty directory to faculty_info.json');
  };

  // Import Faculty Directory from JSON file
  window.importFacultyJson = function (event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const imported = JSON.parse(e.target.result);
        if (typeof imported !== 'object' || Array.isArray(imported)) {
          throw new Error('Invalid JSON structure. Expected a key-value dictionary of faculty codes.');
        }

        const count = Object.keys(imported).length;
        if (count === 0) {
          alert('The uploaded JSON file does not contain any faculty entries.');
          return;
        }

        if (confirm(`Import ${count} faculty member entries from JSON file? Existing codes will be updated.`)) {
          FACULTY_INFO = { ...FACULTY_INFO, ...imported };
          saveFacultyInfo();
          renderAll();
          showToast(`Successfully imported ${count} faculty entries!`);
        }
      } catch (err) {
        console.error('Import error:', err);
        alert('Failed to parse JSON file. Please ensure it has valid faculty key-value mappings.');
      }
      event.target.value = '';
    };
    reader.readAsText(file);
  };

  // Reset Faculty Directory to Defaults
  window.resetFacultyDefault = function () {
    if (confirm('Are you sure you want to reset the Faculty Directory to default Civil Engineering presets (16 faculty members)?')) {
      FACULTY_INFO = { ...DEFAULT_FACULTY_INFO };
      saveFacultyInfo();
      renderAll();
      showToast('Faculty Directory reset to default presets.');
    }
  };

  // Global handler for updating faculty code in course tables
  window.handleFacultyCodeChange = function (id, val) {
    const target = courses.find(c => c.id === id);
    if (target) {
      target.faculty_code = val.trim().toUpperCase();
      saveData();
      renderDashboard();

      // Update the row status badge & styling without re-rendering entire table to preserve focus
      const row = document.getElementById(`row-${id}`);
      if (row) {
        const isAssigned = target.faculty_code !== '';
        row.className = isAssigned ? 'row-assigned' : '';
        const statusBadge = row.querySelector('.badge-assigned, .badge-unassigned');
        if (statusBadge) {
          statusBadge.className = `badge ${isAssigned ? 'badge-assigned' : 'badge-unassigned'}`;
          statusBadge.textContent = isAssigned ? `Assigned (${target.faculty_code})` : 'Unassigned';
          if (FACULTY_INFO[target.faculty_code]) {
            statusBadge.title = parseFacultyEntry(target.faculty_code, FACULTY_INFO[target.faculty_code]).name;
          }
        }
      }
      showToast(`Assigned ${target.faculty_code || 'Unassigned'} to ${target.course_code} (${target.intake_section})`);
    }
  };

  window.handleFacultyCodeSave = function (id) {
    const inputEl = document.querySelector(`input[data-id="${id}"]`);
    if (inputEl) {
      window.handleFacultyCodeChange(id, inputEl.value);
      inputEl.blur();
    }
  };

  // Export to Word (.docx) format using configured System Settings & Faculty Directory
  function exportToDocx() {
    const docxLib = window.docx;
    if (!docxLib) {
      alert('The docx export library is loading or failed to load from CDN. Please check your internet connection and try again.');
      return;
    }

    const { Document, Table, TableRow, TableCell, Paragraph, TextRun, AlignmentType, WidthType, Packer } = docxLib;

    // Group courses by faculty
    const facultyGroups = {};
    const unassigned = [];

    courses.forEach(c => {
      const code = (c.faculty_code || '').trim().toUpperCase();
      if (code) {
        if (!facultyGroups[code]) facultyGroups[code] = [];
        facultyGroups[code].push(c);
      } else {
        unassigned.push(c);
      }
    });

    const activeCodes = Object.keys(facultyGroups).sort();

    // Table Headers
    const headers = [
      'Name of the Faculty, Designation, Dept.',
      'Intake-Section',
      'Regular/Evening',
      'Course Code',
      'Course Title',
      'Contact Hour',
      'Credit',
      'Number of Students',
      'Number of Courses'
    ];

    const tableRows = [];

    // Header Row
    const headerRowCells = headers.map(h => new TableCell({
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: h, bold: true, size: 18, font: 'Times New Roman' })]
        })
      ],
      shading: { fill: 'EAEAEA' }
    }));
    tableRows.push(new TableRow({ children: headerRowCells }));

    // Populate rows for each faculty member
    activeCodes.forEach(facCode => {
      const facCourses = facultyGroups[facCode];
      // Sort: Regular (Day) shift courses first, Evening shift courses second
      const sortedCourses = [...facCourses].sort((a, b) => {
        if (a.shift === 'Day' && b.shift !== 'Day') return -1;
        if (a.shift !== 'Day' && b.shift === 'Day') return 1;
        return a.course_code.localeCompare(b.course_code);
      });

      const totalCourses = sortedCourses.length;
      // Rule: Up to 4 courses count as Regular. Any courses > 4 count as Extra (from Evening if available).
      const regularCount = Math.min(totalCourses, 4);
      const extraCount = Math.max(0, totalCourses - 4);

      const facInfo = FACULTY_INFO[facCode] || `${facCode}\nLecturer, ${systemSettings.department}`;
      const calcText = `Regular = ${regularCount}\nExtra = ${extraCount}`;

      sortedCourses.forEach((c, idx) => {
        const isFirst = (idx === 0);

        tableRows.push(new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({
                    text: isFirst ? facInfo : '',
                    bold: true,
                    size: 18,
                    font: 'Times New Roman'
                  })]
                })
              ]
            }),
            new TableCell({ children: [pText(c.intake_section)] }),
            new TableCell({ children: [pText(c.shift === 'Day' ? 'Regular' : 'Evening')] }),
            new TableCell({ children: [pText(c.course_code)] }),
            new TableCell({ children: [pText(c.course_title)] }),
            new TableCell({ children: [pText(String(c.contact_hour), AlignmentType.CENTER)] }),
            new TableCell({ children: [pText(String(c.credit), AlignmentType.CENTER)] }),
            new TableCell({ children: [pText(String(c.students), AlignmentType.CENTER)] }),
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: isFirst ? calcText : '', size: 18, font: 'Times New Roman' })]
                })
              ]
            })
          ]
        }));
      });

      // Blank row separator between faculty blocks
      tableRows.push(new TableRow({
        children: Array(9).fill(0).map(() => new TableCell({ children: [new Paragraph({})] }))
      }));
    });

    function pText(txt, align = AlignmentType.LEFT) {
      return new Paragraph({
        alignment: align,
        children: [new TextRun({ text: txt || '', size: 18, font: 'Times New Roman' })]
      });
    }

    const doc = new Document({
      sections: [{
        properties: {
          page: {
            margin: { top: 720, bottom: 720, left: 720, right: 720 } // 0.5 inch margins
          }
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: `${systemSettings.university}\n`, bold: true, size: 26, font: 'Times New Roman' }),
              new TextRun({ text: `${systemSettings.department}\n`, bold: true, size: 24, font: 'Times New Roman' }),
              new TextRun({ text: 'Course Distribution\n', bold: true, size: 22, font: 'Times New Roman' }),
              new TextRun({ text: `${systemSettings.semester}\n\n`, bold: true, size: 22, font: 'Times New Roman' })
            ]
          }),
          new Table({
            rows: tableRows,
            alignment: AlignmentType.CENTER
          })
        ]
      }]
    });

    const safeSemester = systemSettings.semester.replace(/[^a-zA-Z0-9]/g, '_');
    const safeDept = systemSettings.department.replace(/Department of /i, '').replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `Course_Distribution_${safeDept}_${safeSemester}.docx`;

    Packer.toBlob(doc).then(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Exported successfully to ${filename}`);
    }).catch(err => {
      console.error('Docx generation error:', err);
      alert('Failed to generate Word document. Please ensure all data is valid.');
    });
  }

  // Export to Excel file using SheetJS or CSV fallback
  function exportToExcel() {
    const safeSemester = systemSettings.semester.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `Course_Distribution_${safeSemester}.xlsx`;

    if (typeof XLSX !== 'undefined') {
      const dayData = courses.filter(c => c.shift === 'Day').map(formatForExport);
      const eveData = courses.filter(c => c.shift === 'Evening').map(formatForExport);

      const wb = XLSX.utils.book_new();
      const wsDay = XLSX.utils.json_to_sheet(dayData);
      const wsEve = XLSX.utils.json_to_sheet(eveData);

      XLSX.utils.book_append_sheet(wb, wsDay, 'Fall_Regular');
      XLSX.utils.book_append_sheet(wb, wsEve, 'Fall_Evening');

      XLSX.writeFile(wb, filename);
      showToast(`Exported successfully to ${filename}`);
    } else {
      exportToCSV();
    }
  }

  function formatForExport(c) {
    return {
      'SL': c.sl,
      'Intake-Section': c.intake_section,
      'Program': c.program,
      'Course Type': c.course_type,
      'Course Code': c.course_code,
      'Course Title': c.course_title,
      'Contact Hour': c.contact_hour,
      'Credit': c.credit,
      'Number of Students': c.students,
      'Faculty Code': c.faculty_code || ''
    };
  }

  // CSV Fallback
  function exportToCSV() {
    const safeSemester = systemSettings.semester.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `Course_Distribution_${safeSemester}.csv`;
    const headers = ['ID', 'Shift', 'Intake-Section', 'Program', 'Course Type', 'Course Code', 'Course Title', 'Contact Hour', 'Credit', 'Number of Students', 'Faculty Code'];
    const rows = courses.map(c => [
      c.id, c.shift, c.intake_section, c.program, c.course_type,
      `"${c.course_code}"`, `"${c.course_title}"`, c.contact_hour, c.credit, c.students, `"${c.faculty_code || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported successfully to ${filename}`);
  }

  // Handle Excel Upload
  function handleExcelImport(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (typeof XLSX === 'undefined') {
      alert('SheetJS library is loading. Please try again in a moment.');
      return;
    }

    const reader = new FileReader();
    reader.onload = function (evt) {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        let newCourses = [];
        let idCounter = 1;

        workbook.SheetNames.forEach(sheetName => {
          const shift = (' ' + sheetName).toLowerCase().includes('evening') ? 'Evening' : 'Day';
          const sheet = workbook.Sheets[sheetName];
          const jsonRows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

          // Find header row index
          let headerIdx = -1;
          for (let i = 0; i < jsonRows.length; i++) {
            const r = jsonRows[i].map(x => String(x || '').trim());
            if (r.includes('Course Code') || r.includes('Intake-Section')) {
              headerIdx = i;
              break;
            }
          }

          if (headerIdx !== -1) {
            const headers = jsonRows[headerIdx].map(x => String(x || '').trim());
            const cCodeIdx = headers.indexOf('Course Code');
            const cTypeIdx = headers.indexOf('Course Type');
            const intakeIdx = headers.indexOf('Intake-Section');
            const cTitleIdx = headers.indexOf('Course Title');
            const chIdx = headers.indexOf('Contact Hour');
            const crIdx = headers.indexOf('Credit');
            const stdIdx = headers.indexOf('Number of Students');
            const facIdx = headers.indexOf('Faculty Code');

            for (let i = headerIdx + 1; i < jsonRows.length; i++) {
              const r = jsonRows[i];
              if (!r || r.length === 0) continue;
              const ccode = String(r[cCodeIdx] || '').trim();
              if (ccode && ccode.length > 2) {
                newCourses.push({
                  id: `C${String(idCounter++).padStart(3, '0')}`,
                  sl: String(i),
                  shift: shift,
                  intake_section: String(r[intakeIdx] || '').trim(),
                  program: shift === 'Day' ? 'REGULAR' : 'Evening',
                  course_type: String(r[cTypeIdx] || 'THEORY').trim().toUpperCase(),
                  course_code: ccode,
                  course_title: String(r[cTitleIdx] || '').trim(),
                  contact_hour: parseFloat(r[chIdx]) || 0,
                  credit: parseFloat(r[crIdx]) || 0,
                  students: r[stdIdx] || 'N/A',
                  faculty_code: String(r[facIdx] || '').trim().toUpperCase()
                });
              }
            }
          }
        });

        if (newCourses.length > 0) {
          courses = newCourses;
          saveData();
          populateIntakeFilterOptions();
          renderAll();
          showToast(`Successfully imported ${newCourses.length} course entries!`);
        } else {
          alert('Could not detect valid course rows in the uploaded Excel file.');
        }
      } catch (err) {
        console.error('Import error:', err);
        alert('Failed to parse Excel file. Please ensure it follows the distribution format.');
      }
    };
    reader.readAsArrayBuffer(file);
  }

  // Reset Data to Default
  function confirmResetData() {
    if (confirm('Are you sure you want to reset all faculty assignments and restore default Excel data?')) {
      localStorage.removeItem(STORAGE_KEY);
      courses = JSON.parse(JSON.stringify(window.INITIAL_COURSE_DATA || []));
      populateIntakeFilterOptions();
      renderAll();
      showToast('Data reset to default Excel state.');
    }
  }

  // Toast Notification System
  function showToast(msg) {
    if (!el.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>✓</span> <span>${escapeHtml(msg)}</span>`;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Run when DOM ready
  document.addEventListener('DOMContentLoaded', init);

})();
