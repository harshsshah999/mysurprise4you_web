document.addEventListener('DOMContentLoaded', async () => {
    // Simple check - if we're on auth page, don't redirect unless explicitly needed
    // Let the auth guard handle the redirect logic
    console.log('Auth page loaded, waiting for auth guard to handle redirects');
    
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authTabs = document.querySelectorAll('#authTabs .nav-link');

    // Password strength checker
    function checkPasswordStrength(password) {
        let strength = 0;
        const checks = {
            length: password.length >= 8,
            lowercase: /[a-z]/.test(password),
            uppercase: /[A-Z]/.test(password),
            numbers: /\d/.test(password),
            symbols: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };

        strength = Object.values(checks).filter(Boolean).length;
        
        const strengthBar = document.getElementById('password-strength-bar');
        if (strengthBar) {
            strengthBar.className = 'password-strength-bar';
            if (strength <= 1) {
                strengthBar.classList.add('strength-weak');
            } else if (strength <= 2) {
                strengthBar.classList.add('strength-fair');
            } else if (strength <= 3) {
                strengthBar.classList.add('strength-good');
            } else {
                strengthBar.classList.add('strength-strong');
            }
        }
        
        return strength;
    }

    // Password strength monitoring
    const regPassword = document.getElementById('reg-password');
    if (regPassword) {
        regPassword.addEventListener('input', (e) => {
            checkPasswordStrength(e.target.value);
        });
    }

    // Handle tab switching
    authTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            const target = e.target.getAttribute('data-bs-target').substring(1);
            
            // Update active tab
            authTabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            
            // Show corresponding content
            document.querySelectorAll('.tab-pane').forEach(pane => {
                pane.classList.remove('show', 'active');
                if (pane.id === target) {
                    pane.classList.add('show', 'active');
                }
            });
        });
    });

    // Loading state management
    function setLoadingState(button, isLoading) {
        if (isLoading) {
            button.classList.add('loading');
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }

    // Enhanced error display
    function showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
            errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    function hideError(elementId) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.style.display = 'none';
        }
    }

    // Handle login
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('password').value;
        const submitButton = loginForm.querySelector('button[type="submit"]');
        
        // Hide previous errors
        hideError('login-error');

        // Basic validation
        if (!email || !password) {
            showError('login-error', 'Please fill in all fields.');
            return;
        }

        setLoadingState(submitButton, true);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
                credentials: 'include'
            });

            const data = await response.json();

            if (response.ok) {
                // Show success state briefly before redirect
                submitButton.innerHTML = '<i class="fas fa-check me-2"></i>Success! Redirecting...';
                
                // Dispatch login event
                window.dispatchEvent(new CustomEvent('userLoggedIn', {
                    detail: { user: data }
                }));
                
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 1000);
            } else {
                // Enhanced error messages
                let message = 'Login failed. Please try again.';
                switch(data.type) {
                    case 'account_not_found':
                        message = 'Account not found. Please check your email or create a new account.';
                        break;
                    case 'invalid_password':
                        message = 'Incorrect password. Please try again or reset your password.';
                        break;
                    case 'server_error':
                        message = 'Server error. Please try again in a few moments.';
                        break;
                    case 'session_error':
                        message = 'Session error. Please refresh the page and try again.';
                        break;
                    case 'rate_limit':
                        message = 'Too many login attempts. Please wait before trying again.';
                        break;
                }
                showError('login-error', message);
            }
        } catch (err) {
            console.error('Login error:', err);
            showError('login-error', 'Connection error. Please check your internet connection and try again.');
        } finally {
            setLoadingState(submitButton, false);
        }
    });

    // Handle registration
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('reg-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const agreeTerms = document.getElementById('agreeTerms').checked;
        const submitButton = registerForm.querySelector('button[type="submit"]');
        
        // Hide previous errors
        hideError('register-error');
        hideError('register-success');

        // Enhanced validation
        if (!email || !password || !confirmPassword) {
            showError('register-error', 'Please fill in all fields.');
            return;
        }

        if (!agreeTerms) {
            showError('register-error', 'Please agree to the Terms of Service and Privacy Policy.');
            return;
        }

        if (password !== confirmPassword) {
            showError('register-error', 'Passwords do not match. Please check and try again.');
            return;
        }

        const passwordStrength = checkPasswordStrength(password);
        if (passwordStrength < 2) {
            showError('register-error', 'Password is too weak. Please use at least 8 characters with letters and numbers.');
            return;
        }

        setLoadingState(submitButton, true);

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
                credentials: 'include'
            });

            const data = await response.json();
            
            if (response.ok) {
                // Show success message
                document.getElementById('register-success').style.display = 'block';
                document.getElementById('register-success').textContent = 'Account created successfully! Please sign in.';
                
                // Switch to login tab after a delay
                setTimeout(() => {
                    document.querySelector('#login-tab').click();
                    // Clear registration form
                    registerForm.reset();
                    hideError('register-success');
                }, 2000);
            } else {
                // Enhanced error messages for registration
                let message = 'Registration failed. Please try again.';
                switch(data.type) {
                    case 'email_exists':
                        message = 'An account with this email already exists. Please sign in instead.';
                        break;
                    case 'invalid_email':
                        message = 'Please enter a valid email address.';
                        break;
                    case 'weak_password':
                        message = 'Password is too weak. Please use at least 8 characters with letters and numbers.';
                        break;
                    case 'server_error':
                        message = 'Server error. Please try again in a few moments.';
                        break;
                }
                showError('register-error', message);
            }
        } catch (err) {
            console.error('Registration error:', err);
            showError('register-error', 'Connection error. Please check your internet connection and try again.');
        } finally {
            setLoadingState(submitButton, false);
        }
    });

    // Real-time password confirmation validation
    const confirmPasswordField = document.getElementById('confirm-password');
    if (confirmPasswordField) {
        confirmPasswordField.addEventListener('input', (e) => {
            const password = document.getElementById('reg-password').value;
            const confirmPassword = e.target.value;
            
            if (confirmPassword && password !== confirmPassword) {
                e.target.setCustomValidity('Passwords do not match');
            } else {
                e.target.setCustomValidity('');
            }
        });
    }
});

// Password toggle functionality
function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    const eyeIcon = document.getElementById(fieldId + '-eye');
    
    if (field.type === 'password') {
        field.type = 'text';
        eyeIcon.classList.remove('fa-eye');
        eyeIcon.classList.add('fa-eye-slash');
    } else {
        field.type = 'password';
        eyeIcon.classList.remove('fa-eye-slash');
        eyeIcon.classList.add('fa-eye');
    }
}

// Forgot password functionality
function showForgotPassword() {
    const email = document.getElementById('login-email').value;
    if (email) {
        alert(`Password reset instructions will be sent to ${email}`);
    } else {
        alert('Please enter your email address first.');
    }
}