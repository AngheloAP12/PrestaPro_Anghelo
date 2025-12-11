// Main application module

/**
 * Switch between views
 */
function switchView(viewName) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    const activeNav = document.querySelector(`[data-view="${viewName}"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }

    // Update views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });

    const activeView = document.getElementById(`${viewName}View`);
    if (activeView) {
        activeView.classList.add('active');
    }

    // Update page title
    const titles = {
        'dashboard': 'Dashboard',
        'clients': 'Gestión de Clientes',
        'loans': 'Gestión de Préstamos',
        'payments': 'Registro de Pagos',
        'cash-register': 'Cuadre de Caja'
    };

    document.getElementById('pageTitle').textContent = titles[viewName] || 'PrestaPro';

    // Load data for the view
    loadViewData(viewName);
}

/**
 * Load data for specific view
 */
function loadViewData(viewName) {
    switch (viewName) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'clients':
            loadClients();
            break;
        case 'loans':
            loadLoans();
            break;
        case 'payments':
            loadPayments();
            break;
        case 'cash-register':
            loadCashRegister();
            break;
    }
}

/**
 * Initialize application
 */
function initApp() {
    console.log('🚀 Initializing PrestaPro...');

    // Setup navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const viewName = item.getAttribute('data-view');
            switchView(viewName);
        });
    });

    // Setup menu toggle for mobile
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');

    menuToggle?.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });

    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });

    // Load initial view
    switchView('dashboard');

    console.log('✅ PrestaPro initialized successfully!');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Refresh data periodically (every 5 minutes)
setInterval(() => {
    const activeView = document.querySelector('.view.active');
    if (activeView) {
        const viewName = activeView.id.replace('View', '');
        loadViewData(viewName);
    }
}, 300000);
