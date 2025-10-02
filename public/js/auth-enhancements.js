// Modern Authentication Enhancements
// This file contains additional authentication features for better UX

class AuthEnhancements {
    constructor() {
        this.init();
    }

    init() {
        this.setupAutoSave();
        this.setupKeyboardShortcuts();
        this.setupFormValidation();
        this.setupAccessibility();
        this.setupAnalytics();
    }

    // Auto-save form data to localStorage
    setupAutoSave() {
        const forms = ['loginForm', 'registerForm'];
        
        forms.forEach(formId => {
            const form = document.getElementById(formId);
            if (!form) return;

            // Load saved data
            this.loadSavedFormData(formId);

            // Save data on input
            form.addEventListener('input', (e) => {
                if (e.target.type !== 'password') {
                    this.saveFormData(formId, e.target.name || e.target.id, e.target.value);
                }
            });
        });
    }

    saveFormData(formId, fieldName, value) {
        const key = `auth_${formId}_${fieldName}`;
        try {
            localStorage.setItem(key, value);
        } catch (e) {
            console.warn('Could not save form data:', e);
        }
    }

    loadSavedFormData(formId) {
        const form = document.getElementById(formId);
        if (!form) return;

        form.querySelectorAll('input').forEach(input => {
            if (input.type === 'password') return;
            
            const key = `auth_${formId}_${input.id}`;
            const savedValue = localStorage.getItem(key);
            if (savedValue) {
                input.value = savedValue;
            }
        });
    }

    // Keyboard shortcuts for better UX
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Alt + L for login tab
            if (e.altKey && e.key === 'l') {
                e.preventDefault();
                document.querySelector('#login-tab').click();
            }
            
            // Alt + R for register tab
            if (e.altKey && e.key === 'r') {
                e.preventDefault();
                document.querySelector('#register-tab').click();
            }
            
            // Enter to submit form when focused
            if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
                const form = e.target.closest('form');
                if (form) {
                    e.preventDefault();
                    form.dispatchEvent(new Event('submit'));
                }
            }
        });
    }

    // Enhanced form validation
    setupFormValidation() {
        // Email validation
        const emailInputs = document.querySelectorAll('input[type="email"]');
        emailInputs.forEach(input => {
            input.addEventListener('blur', (e) => {
                this.validateEmail(e.target);
            });
        });

        // Password confirmation
        const confirmPassword = document.getElementById('confirm-password');
        if (confirmPassword) {
            confirmPassword.addEventListener('input', (e) => {
                this.validatePasswordMatch(e.target);
            });
        }
    }

    validateEmail(input) {
        const email = input.value;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (email && !emailRegex.test(email)) {
            input.setCustomValidity('Please enter a valid email address');
            input.classList.add('is-invalid');
        } else {
            input.setCustomValidity('');
            input.classList.remove('is-invalid');
        }
    }

    validatePasswordMatch(input) {
        const password = document.getElementById('reg-password').value;
        const confirmPassword = input.value;
        
        if (confirmPassword && password !== confirmPassword) {
            input.setCustomValidity('Passwords do not match');
            input.classList.add('is-invalid');
        } else {
            input.setCustomValidity('');
            input.classList.remove('is-invalid');
        }
    }

    // Accessibility improvements
    setupAccessibility() {
        // Add ARIA labels
        const passwordInputs = document.querySelectorAll('input[type="password"]');
        passwordInputs.forEach(input => {
            input.setAttribute('aria-describedby', `${input.id}-help`);
        });

        // Focus management
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                this.handleTabNavigation(e);
            }
        });
    }

    handleTabNavigation(e) {
        const activeElement = document.activeElement;
        const tabElements = document.querySelectorAll('button, input, a, [tabindex]');
        const tabList = Array.from(tabElements).filter(el => !el.disabled);
        const currentIndex = tabList.indexOf(activeElement);

        if (e.shiftKey && currentIndex === 0) {
            // Shift+Tab at first element - go to last
            e.preventDefault();
            tabList[tabList.length - 1].focus();
        } else if (!e.shiftKey && currentIndex === tabList.length - 1) {
            // Tab at last element - go to first
            e.preventDefault();
            tabList[0].focus();
        }
    }

    // Analytics and user behavior tracking
    setupAnalytics() {
        // Track form interactions
        this.trackFormInteractions();
        this.trackErrorEvents();
        this.trackSuccessEvents();
    }

    trackFormInteractions() {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                this.trackEvent('form_submit', {
                    form_id: form.id,
                    timestamp: Date.now()
                });
            });
        });
    }

    trackErrorEvents() {
        const errorElements = document.querySelectorAll('[id$="-error"]');
        errorElements.forEach(element => {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                        if (element.style.display !== 'none') {
                            this.trackEvent('form_error', {
                                error_element: element.id,
                                error_message: element.textContent,
                                timestamp: Date.now()
                            });
                        }
                    }
                });
            });
            observer.observe(element, { attributes: true });
        });
    }

    trackSuccessEvents() {
        // Track successful logins
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                // This will be called after successful login
                setTimeout(() => {
                    if (window.location.pathname.includes('dashboard')) {
                        this.trackEvent('login_success', {
                            timestamp: Date.now()
                        });
                    }
                }, 1000);
            });
        }
    }

    trackEvent(eventName, data) {
        // Simple analytics tracking
        console.log(`Analytics: ${eventName}`, data);
        
        // In a real application, you would send this to your analytics service
        // Example: gtag('event', eventName, data);
    }

    // Utility methods
    static showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white bg-${type} border-0`;
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        
        document.body.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
        
        // Remove from DOM after hiding
        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
    }

    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize enhancements when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AuthEnhancements();
});

// Export for use in other modules
window.AuthEnhancements = AuthEnhancements;
