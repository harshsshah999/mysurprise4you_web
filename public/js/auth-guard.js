// Authentication Guard - Manages user authentication state and redirects
class AuthGuard {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.isRedirecting = false;
        this.isCheckingAuth = false;
        this.init();
    }

    async init() {
        this.setupAuthListeners();
        await this.checkAuthStatus();
    }

    // Check if user is authenticated
    async checkAuthStatus() {
        // Prevent multiple simultaneous auth checks
        if (this.isCheckingAuth) {
            return;
        }
        
        this.isCheckingAuth = true;
        
        try {
            const response = await fetch('/api/auth/user', {
                credentials: 'include'
            });
            
            if (response.ok) {
                this.currentUser = await response.json();
                this.isAuthenticated = true;
                console.log('User authenticated:', this.currentUser.email);
            } else {
                this.currentUser = null;
                this.isAuthenticated = false;
                console.log('User not authenticated');
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            this.currentUser = null;
            this.isAuthenticated = false;
        } finally {
            this.isCheckingAuth = false;
        }
    }

    // Setup authentication event listeners
    setupAuthListeners() {
        // Listen for login events
        window.addEventListener('userLoggedIn', (e) => {
            this.currentUser = e.detail.user;
            this.isAuthenticated = true;
            this.updateUI();
        });

        // Listen for logout events
        window.addEventListener('userLoggedOut', () => {
            this.currentUser = null;
            this.isAuthenticated = false;
            this.updateUI();
        });
    }

    // Update UI based on authentication status
    updateUI() {
        this.updateNavigation();
        this.updatePageContent();
    }

    // Update navigation based on auth status
    updateNavigation() {
        const navLinks = document.querySelector('.nav-links');
        if (!navLinks) return;

        if (this.isAuthenticated) {
            // Show dashboard and logout for authenticated users
            navLinks.innerHTML = `
                <a href="/dashboard.html" class="nav-btn">
                    <i class="fas fa-tachometer-alt me-2"></i>Dashboard
                </a>
                <a href="#" class="nav-btn" id="logoutBtn">
                    <i class="fas fa-sign-out-alt me-2"></i>Logout
                </a>
                <span class="nav-user-info">
                    <i class="fas fa-user-circle me-2"></i>${this.currentUser?.email || 'User'}
                </span>
            `;
            
            // Add logout functionality
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.logout();
                });
            }
        } else {
            // Show sign in for non-authenticated users
            navLinks.innerHTML = `
                <a href="/auth.html" class="nav-btn">
                    <i class="fas fa-sign-in-alt me-2"></i>Sign In
                </a>
            `;
        }
    }

    // Update page content based on auth status
    updatePageContent() {
        // Prevent infinite redirects by checking if we're already redirecting
        if (this.isRedirecting) {
            return;
        }

        // If on auth page and user is authenticated, redirect to dashboard
        if (window.location.pathname.includes('auth.html') && this.isAuthenticated) {
            this.isRedirecting = true;
            setTimeout(() => this.redirectToDashboard(), 100);
            return;
        }

        // If on dashboard and user is not authenticated, redirect to auth
        if (window.location.pathname.includes('dashboard.html') && !this.isAuthenticated) {
            this.isRedirecting = true;
            setTimeout(() => this.redirectToAuth(), 100);
            return;
        }
    }

    // Redirect to dashboard
    redirectToDashboard() {
        console.log('Redirecting authenticated user to dashboard');
        window.location.href = '/dashboard.html';
    }

    // Redirect to auth page
    redirectToAuth() {
        console.log('Redirecting unauthenticated user to auth page');
        window.location.href = '/auth.html';
    }

    // Logout user
    async logout() {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });
            
            if (response.ok) {
                this.currentUser = null;
                this.isAuthenticated = false;
                
                // Dispatch logout event
                window.dispatchEvent(new CustomEvent('userLoggedOut'));
                
                // Redirect to home page
                window.location.href = '/';
            } else {
                console.error('Logout failed');
            }
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user is authenticated
    isUserAuthenticated() {
        return this.isAuthenticated;
    }

    // Require authentication for protected routes
    requireAuth() {
        if (!this.isAuthenticated) {
            this.redirectToAuth();
            return false;
        }
        return true;
    }

    // Require no authentication for auth pages
    requireNoAuth() {
        if (this.isAuthenticated) {
            this.redirectToDashboard();
            return false;
        }
        return true;
    }
}

// Initialize auth guard when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    window.authGuard = new AuthGuard();
    
    // Wait for auth guard to initialize
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Update UI after initialization
    if (window.authGuard) {
        window.authGuard.updateUI();
    }
});

// Export for use in other modules
window.AuthGuard = AuthGuard;
