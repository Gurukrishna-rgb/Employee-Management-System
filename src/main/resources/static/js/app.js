/**
 * WorkPulse Employee Management System
 * Vanilla JavaScript Frontend Application
 */

const API_BASE_URL = '/api/employees';

// Application State
let allEmployees = [];
let filteredEmployees = [];
let currentSortColumn = 'id';
let currentSortOrder = 'asc';
let activeEmployeeToDelete = null;
let activeEmployeeToView = null;
let searchDebounceTimer = null;

// Initialize Application on DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
    setupEventListeners();
});

function setupEventListeners() {
    // Escape key closes open modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal('employeeModal');
            closeModal('viewModal');
            closeModal('deleteModal');
        }
    });

    // Close modal when clicking on backdrop
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

/**
 * Loads both employee list and statistics
 */
async function loadDashboardData() {
    showLoading(true);
    try {
        await Promise.all([loadEmployees(), loadStats()]);
    } catch (error) {
        console.error('Error initializing dashboard data:', error);
        showToast('Failed to load employee data. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Fetches all employees from REST API
 */
async function loadEmployees() {
    try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) {
            throw new Error(`HTTP Error! Status: ${response.status}`);
        }
        allEmployees = await response.json();
        applyFiltersAndSort();
    } catch (error) {
        console.error('Failed to fetch employees:', error);
        showToast('Unable to load employee list from server.', 'error');
    }
}

/**
 * Fetches employee statistics from REST API
 */
async function loadStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/stats`);
        if (response.ok) {
            const stats = await response.json();
            document.getElementById('statTotal').innerText = stats.totalEmployees || 0;
            document.getElementById('statActive').innerText = stats.activeEmployees || 0;
            document.getElementById('statInactive').innerText = stats.inactiveEmployees || 0;
            document.getElementById('statOnLeave').innerText = stats.onLeaveEmployees || 0;
        }
    } catch (error) {
        console.error('Failed to fetch statistics:', error);
    }
}

/**
 * Renders employee table rows dynamically
 */
function renderTable(employees) {
    const tbody = document.getElementById('employeeTableBody');
    const emptyState = document.getElementById('emptyState');
    const recordCount = document.getElementById('recordCount');

    tbody.innerHTML = '';
    recordCount.innerText = `Showing ${employees.length} record${employees.length === 1 ? '' : 's'}`;

    if (!employees || employees.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    employees.forEach(emp => {
        const tr = document.createElement('tr');
        const initials = `${emp.firstName ? emp.firstName.charAt(0) : ''}${emp.lastName ? emp.lastName.charAt(0) : ''}`;
        const formattedSalary = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(emp.salary || 0);

        tr.innerHTML = `
            <td><strong>#${emp.id}</strong></td>
            <td>
                <div class="emp-avatar-cell">
                    <div class="emp-avatar">${escapeHtml(initials)}</div>
                    <div>
                        <div class="emp-name">${escapeHtml(emp.firstName)} ${escapeHtml(emp.lastName)}</div>
                        <div class="emp-email">${escapeHtml(emp.designation)}</div>
                    </div>
                </div>
            </td>
            <td>
                <div><i class="fa-solid fa-envelope text-muted"></i> ${escapeHtml(emp.email)}</div>
                <div class="emp-email"><i class="fa-solid fa-phone text-muted"></i> ${escapeHtml(emp.phone)}</div>
            </td>
            <td><span class="count-badge">${escapeHtml(emp.department)}</span></td>
            <td>${escapeHtml(emp.designation)}</td>
            <td><strong>${formattedSalary}</strong></td>
            <td>${formatDate(emp.dateOfJoining)}</td>
            <td>
                <span class="status-pill ${emp.status}">
                    <span class="status-dot"></span>
                    ${emp.status}
                </span>
            </td>
            <td class="text-center">
                <div class="actions-cell">
                    <button class="btn-icon" onclick="openViewModal(${emp.id})" title="View Details">
                        <i class="fa-solid fa-eye"></i>
                    </button>
                    <button class="btn-icon" onclick="openEditModal(${emp.id})" title="Edit Employee">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="btn-icon delete-btn" onclick="openDeleteModal(${emp.id}, '${escapeHtml(emp.firstName)} ${escapeHtml(emp.lastName)}')" title="Delete Employee">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

/**
 * Filter and search employees client-side or via API
 */
function applyFiltersAndSort() {
    const keyword = document.getElementById('searchInput').value.trim().toLowerCase();
    const dept = document.getElementById('departmentFilter').value;
    const status = document.getElementById('statusFilter').value;

    filteredEmployees = allEmployees.filter(emp => {
        const matchesKeyword = !keyword || 
            `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(keyword) ||
            emp.email.toLowerCase().includes(keyword) ||
            emp.department.toLowerCase().includes(keyword) ||
            emp.designation.toLowerCase().includes(keyword);

        const matchesDept = (dept === 'ALL') || (emp.department.toUpperCase() === dept.toUpperCase());
        const matchesStatus = (status === 'ALL') || (emp.status === status);

        return matchesKeyword && matchesDept && matchesStatus;
    });

    sortEmployeesList();
    renderTable(filteredEmployees);
}

/**
 * Handle real-time search typing
 */
function handleSearchKeyup(event) {
    const clearBtn = document.getElementById('searchClearBtn');
    clearBtn.style.display = event.target.value ? 'block' : 'none';

    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
        applyFiltersAndSort();
    }, 250);
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    document.getElementById('searchClearBtn').style.display = 'none';
    applyFiltersAndSort();
}

function applyFilters() {
    applyFiltersAndSort();
}

function applySort() {
    const sortVal = document.getElementById('sortBySelect').value;
    const [col, order] = sortVal.split('-');
    currentSortColumn = col;
    currentSortOrder = order;
    applyFiltersAndSort();
}

function sortTableByColumn(column) {
    if (currentSortColumn === column) {
        currentSortOrder = (currentSortOrder === 'asc') ? 'desc' : 'asc';
    } else {
        currentSortColumn = column;
        currentSortOrder = 'asc';
    }
    // Update select dropdown if available
    const val = `${currentSortColumn}-${currentSortOrder}`;
    const select = document.getElementById('sortBySelect');
    if (select && select.querySelector(`option[value="${val}"]`)) {
        select.value = val;
    }
    applyFiltersAndSort();
}

function sortEmployeesList() {
    filteredEmployees.sort((a, b) => {
        let valA = a[currentSortColumn];
        let valB = b[currentSortColumn];

        if (currentSortColumn === 'name') {
            valA = `${a.firstName} ${a.lastName}`.toLowerCase();
            valB = `${b.firstName} ${b.lastName}`.toLowerCase();
        } else if (typeof valA === 'string') {
            valA = valA.toLowerCase();
            valB = valB.toLowerCase();
        }

        if (valA < valB) return currentSortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return currentSortOrder === 'asc' ? 1 : -1;
        return 0;
    });
}

function resetAllFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('searchClearBtn').style.display = 'none';
    document.getElementById('departmentFilter').value = 'ALL';
    document.getElementById('statusFilter').value = 'ALL';
    document.getElementById('sortBySelect').value = 'id-asc';
    currentSortColumn = 'id';
    currentSortOrder = 'asc';
    applyFiltersAndSort();
    showToast('Filters reset to default.', 'info');
}

/**
 * Modal Handling Logic
 */
function openAddModal() {
    resetForm();
    document.getElementById('modalTitle').innerHTML = '<i class="fa-solid fa-user-plus"></i> Add New Employee';
    document.getElementById('employeeId').value = '';
    document.getElementById('employeeModal').classList.add('active');
}

async function openEditModal(id) {
    resetForm();
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) throw new Error('Employee not found');
        const emp = await response.json();

        document.getElementById('modalTitle').innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit Employee';
        document.getElementById('employeeId').value = emp.id;
        document.getElementById('firstName').value = emp.firstName || '';
        document.getElementById('lastName').value = emp.lastName || '';
        document.getElementById('email').value = emp.email || '';
        document.getElementById('phone').value = emp.phone || '';
        document.getElementById('department').value = emp.department || '';
        document.getElementById('designation').value = emp.designation || '';
        document.getElementById('salary').value = emp.salary || '';
        document.getElementById('dateOfJoining').value = emp.dateOfJoining || '';
        document.getElementById('gender').value = emp.gender || '';
        document.getElementById('status').value = emp.status || 'ACTIVE';
        document.getElementById('address').value = emp.address || '';
        document.getElementById('city').value = emp.city || '';
        document.getElementById('state').value = emp.state || '';
        document.getElementById('country').value = emp.country || '';

        document.getElementById('employeeModal').classList.add('active');
    } catch (error) {
        console.error(error);
        showToast('Failed to fetch employee details for editing.', 'error');
    }
}

async function openViewModal(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) throw new Error('Employee not found');
        const emp = await response.json();
        activeEmployeeToView = emp;

        const initials = `${emp.firstName ? emp.firstName.charAt(0) : ''}${emp.lastName ? emp.lastName.charAt(0) : ''}`;
        const formattedSalary = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(emp.salary || 0);

        const content = document.getElementById('viewModalContent');
        content.innerHTML = `
            <div class="profile-card">
                <div class="profile-header-block">
                    <div class="profile-avatar-lg">${escapeHtml(initials)}</div>
                    <div class="profile-title-info">
                        <h4>${escapeHtml(emp.firstName)} ${escapeHtml(emp.lastName)}</h4>
                        <p>${escapeHtml(emp.designation)} • <span class="count-badge">${escapeHtml(emp.department)}</span></p>
                    </div>
                </div>

                <div class="profile-details-grid">
                    <div class="detail-item">
                        <div class="detail-label">Employee ID</div>
                        <div class="detail-value">#${emp.id}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Status</div>
                        <div class="detail-value">
                            <span class="status-pill ${emp.status}">${emp.status}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Email</div>
                        <div class="detail-value">${escapeHtml(emp.email)}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Phone</div>
                        <div class="detail-value">${escapeHtml(emp.phone)}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Salary</div>
                        <div class="detail-value">${formattedSalary}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Joining Date</div>
                        <div class="detail-value">${formatDate(emp.dateOfJoining)}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Gender</div>
                        <div class="detail-value">${escapeHtml(emp.gender)}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Location</div>
                        <div class="detail-value">${escapeHtml(emp.city || 'N/A')}, ${escapeHtml(emp.country || 'N/A')}</div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('viewEditBtn').onclick = () => {
            closeModal('viewModal');
            openEditModal(emp.id);
        };

        document.getElementById('viewModal').classList.add('active');
    } catch (error) {
        showToast('Unable to load employee details.', 'error');
    }
}

function openDeleteModal(id, name) {
    activeEmployeeToDelete = id;
    document.getElementById('deleteEmpName').innerText = name;
    document.getElementById('confirmDeleteBtn').onclick = () => confirmDeleteEmployee();
    document.getElementById('deleteModal').classList.add('active');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

/**
 * Handle Add/Edit Form Submission
 */
async function handleFormSubmit(event) {
    event.preventDefault();
    clearFormErrors();

    const id = document.getElementById('employeeId').value;
    const payload = {
        firstName: document.getElementById('firstName').value.trim(),
        lastName: document.getElementById('lastName').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        department: document.getElementById('department').value,
        designation: document.getElementById('designation').value.trim(),
        salary: parseFloat(document.getElementById('salary').value) || 0,
        dateOfJoining: document.getElementById('dateOfJoining').value,
        gender: document.getElementById('gender').value,
        status: document.getElementById('status').value,
        address: document.getElementById('address').value.trim(),
        city: document.getElementById('city').value.trim(),
        state: document.getElementById('state').value.trim(),
        country: document.getElementById('country').value.trim()
    };

    // Client-side Validation
    if (!validateForm(payload)) {
        return;
    }

    const isEdit = Boolean(id);
    const url = isEdit ? `${API_BASE_URL}/${id}` : API_BASE_URL;
    const method = isEdit ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            if (data.errors) {
                // Display field-specific validation errors from backend
                Object.keys(data.errors).forEach(field => {
                    showFieldError(field, data.errors[field]);
                });
                showToast('Please correct validation errors on the form.', 'error');
            } else {
                showToast(data.message || 'Error processing employee record.', 'error');
            }
            return;
        }

        showToast(isEdit ? 'Employee updated successfully!' : 'Employee added successfully!', 'success');
        closeModal('employeeModal');
        await loadDashboardData();
    } catch (error) {
        console.error(error);
        showToast('Network error while saving employee.', 'error');
    }
}

/**
 * Client side validation logic
 */
function validateForm(p) {
    let isValid = true;

    if (!p.firstName) { showFieldError('firstName', 'First name is required.'); isValid = false; }
    if (!p.lastName) { showFieldError('lastName', 'Last name is required.'); isValid = false; }
    if (!p.email) {
        showFieldError('email', 'Email is required.'); isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) {
        showFieldError('email', 'Enter a valid email address.'); isValid = false;
    }
    if (!p.phone) { showFieldError('phone', 'Phone number is required.'); isValid = false; }
    if (!p.department) { showFieldError('department', 'Select a department.'); isValid = false; }
    if (!p.designation) { showFieldError('designation', 'Designation is required.'); isValid = false; }
    if (isNaN(p.salary) || p.salary < 0) { showFieldError('salary', 'Salary must be 0 or greater.'); isValid = false; }
    if (!p.dateOfJoining) { showFieldError('dateOfJoining', 'Date of joining is required.'); isValid = false; }
    if (!p.gender) { showFieldError('gender', 'Select gender.'); isValid = false; }

    return isValid;
}

function showFieldError(fieldName, message) {
    const input = document.getElementById(fieldName);
    const errSpan = document.getElementById(`err-${fieldName}`);
    if (input) input.classList.add('invalid');
    if (errSpan) errSpan.innerText = message;
}

function clearFormErrors() {
    document.querySelectorAll('.form-group input, .form-group select').forEach(el => {
        el.classList.remove('invalid');
    });
    document.querySelectorAll('.error-msg').forEach(el => {
        el.innerText = '';
    });
}

function resetForm() {
    document.getElementById('employeeForm').reset();
    document.getElementById('employeeId').value = '';
    clearFormErrors();
}

/**
 * Execute Employee Deletion
 */
async function confirmDeleteEmployee() {
    if (!activeEmployeeToDelete) return;

    try {
        const response = await fetch(`${API_BASE_URL}/${activeEmployeeToDelete}`, {
            method: 'DELETE'
        });

        if (response.ok || response.status === 204) {
            showToast('Employee deleted successfully.', 'success');
            closeModal('deleteModal');
            activeEmployeeToDelete = null;
            await loadDashboardData();
        } else {
            const data = await response.json();
            showToast(data.message || 'Failed to delete employee.', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Network error while deleting employee.', 'error');
    }
}

/**
 * Tab Navigation Switcher
 */
function switchTab(tabName) {
    const dashBtn = document.getElementById('navDashboardBtn');
    const empBtn = document.getElementById('navEmployeesBtn');

    if (tabName === 'dashboard') {
        dashBtn.classList.add('active');
        empBtn.classList.remove('active');
    } else {
        empBtn.classList.add('active');
        dashBtn.classList.remove('active');
    }
}

/**
 * Toast Notification Utility
 */
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconClass = 'fa-circle-info';
    if (type === 'success') iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-exclamation';

    toast.innerHTML = `
        <i class="fa-solid ${iconClass}"></i>
        <span>${escapeHtml(message)}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(50px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function showLoading(show) {
    const loader = document.getElementById('loadingState');
    if (loader) {
        loader.style.display = show ? 'block' : 'none';
    }
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
        return dateStr;
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
