// Authentication JavaScript
let currentUser = JSON.parse(localStorage.getItem('myshop_user')) || null;

document.addEventListener('DOMContentLoaded', function() {
    console.log("Auth page loaded");
    updateCartCount();
    updateNavbar();
    setupEventListeners();
    
    // If user is already logged in and on login page, redirect to home
    if (currentUser && window.location.pathname.includes('login.html')) {
        showSuccessMessage('Already logged in', 'Redirecting to home page...');
        setTimeout(() => {
            window.location.href = '/';
        }, 2000);
    }
});

// Update cart count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('myshop_cart')) || [];
    const cartCountElements = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((total, item) => total + (item.quantity || 1), 0);
    
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
    });
}

// Update navbar based on login status
function updateNavbar() {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;
    
    const loginLink = navLinks.querySelector('a[href="/login.html"]');
    const registerLink = navLinks.querySelector('a[href="/register.html"]');
    
    if (currentUser) {
        // User is logged in
        if (loginLink) {
            loginLink.innerHTML = '<i class="fas fa-user"></i> Profile';
            loginLink.href = '#';
            loginLink.onclick = showProfileModal;
        }
        if (registerLink) {
            registerLink.style.display = 'none';
        }
    } else {
        // User is not logged in
        if (loginLink) {
            loginLink.innerHTML = '<i class="fas fa-user"></i> Login';
            loginLink.href = '/login.html';
            loginLink.onclick = null;
        }
        if (registerLink) {
            registerLink.style.display = 'flex';
        }
    }
}

// Setup event listeners
function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
        
        // Password strength indicator
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.addEventListener('input', checkPasswordStrength);
        }
    }
    
    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMobileMenu);
    }
    
    // Social login buttons
    const socialButtons = document.querySelectorAll('.btn-social');
    socialButtons.forEach(button => {
        button.addEventListener('click', handleSocialLogin);
    });
}

// Handle login form submission
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('remember-me')?.checked || false;
    
    // Clear previous errors
    clearErrors();
    
    // Validation
    if (!email) {
        showError('email-error', 'Email is required');
        return;
    }
    
    if (!password) {
        showError('password-error', 'Password is required');
        return;
    }
    
    // Disable button and show loading
    const submitBtn = document.getElementById('login-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
    submitBtn.disabled = true;
    
    try {
        // Send login request
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Save user to localStorage
            currentUser = data.user;
            localStorage.setItem('myshop_user', JSON.stringify(currentUser));
            
            // Save remember me preference
            if (rememberMe) {
                localStorage.setItem('myshop_remember', 'true');
            }
            
            showSuccessMessage(
                'Login Successful!',
                `Welcome back, ${data.user.username || data.user.email}!`
            );
            
            // Update navbar
            updateNavbar();
            
            // Redirect to home page after 2 seconds
            setTimeout(() => {
                window.location.href = '/';
            }, 2000);
            
        } else {
            showError('password-error', data.message || 'Login failed');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showError('password-error', 'Network error. Please try again.');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Handle registration form submission
async function handleRegister(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const full_name = document.getElementById('full_name')?.value.trim() || '';
    const phone = document.getElementById('phone')?.value.trim() || '';
    const password = document.getElementById('password').value;
    const confirm_password = document.getElementById('confirm_password').value;
    const terms = document.getElementById('terms')?.checked || false;
    
    // Clear previous errors
    clearErrors();
    
    // Validation
    let isValid = true;
    
    if (!username) {
        showError('username-error', 'Username is required');
        isValid = false;
    } else if (username.length < 3) {
        showError('username-error', 'Username must be at least 3 characters');
        isValid = false;
    }
    
    if (!email) {
        showError('email-error', 'Email is required');
        isValid = false;
    } else if (!isValidEmail(email)) {
        showError('email-error', 'Please enter a valid email address');
        isValid = false;
    }
    
    if (!password) {
        showError('password-error', 'Password is required');
        isValid = false;
    } else if (password.length < 6) {
        showError('password-error', 'Password must be at least 6 characters');
        isValid = false;
    }
    
    if (!confirm_password) {
        showError('confirm-password-error', 'Please confirm your password');
        isValid = false;
    } else if (password !== confirm_password) {
        showError('confirm-password-error', 'Passwords do not match');
        isValid = false;
    }
    
    if (!terms) {
        showError('terms-error', 'You must agree to the terms and conditions');
        isValid = false;
    }
    
    if (!isValid) return;
    
    // Disable button and show loading
    const submitBtn = document.getElementById('register-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
    submitBtn.disabled = true;
    
    try {
        // Send registration request
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                email,
                password, // In real app, hash this on client side or server side
                full_name,
                phone
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccessMessage(
                'Registration Successful!',
                'Your account has been created. You can now login.'
            );
            
            // Auto login after registration
            setTimeout(async () => {
                try {
                    const loginResponse = await fetch('/api/login', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ email, password })
                    });
                    
                    const loginData = await loginResponse.json();
                    
                    if (loginData.success) {
                        currentUser = loginData.user;
                        localStorage.setItem('myshop_user', JSON.stringify(currentUser));
                        updateNavbar();
                        
                        showSuccessMessage(
                            'Auto Login Successful!',
                            `Welcome to MyShop, ${username}!`
                        );
                        
                        setTimeout(() => {
                            window.location.href = '/';
                        }, 2000);
                    }
                } catch (loginError) {
                    console.error('Auto login error:', loginError);
                    // Redirect to login page
                    window.location.href = '/login.html';
                }
            }, 1500);
            
        } else {
            showError('email-error', data.message || 'Registration failed');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
        
    } catch (error) {
        console.error('Registration error:', error);
        showError('email-error', 'Network error. Please try again.');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Check password strength
function checkPasswordStrength() {
    const password = document.getElementById('password').value;
    const strengthBar = document.querySelector('.strength-bar');
    const strengthText = document.querySelector('.strength-text');
    
    if (!password) {
        strengthBar.style.width = '0%';
        strengthBar.style.backgroundColor = '#ff4757';
        strengthText.textContent = 'Password strength';
        return;
    }
    
    let strength = 0;
    
    // Length check
    if (password.length >= 8) strength += 25;
    
    // Lowercase check
    if (/[a-z]/.test(password)) strength += 25;
    
    // Uppercase check
    if (/[A-Z]/.test(password)) strength += 25;
    
    // Number check
    if (/[0-9]/.test(password)) strength += 25;
    
    // Update UI
    strengthBar.style.width = strength + '%';
    
    if (strength < 50) {
        strengthBar.style.backgroundColor = '#ff4757';
        strengthText.textContent = 'Weak password';
    } else if (strength < 75) {
        strengthBar.style.backgroundColor = '#ffa502';
        strengthText.textContent = 'Fair password';
    } else {
        strengthBar.style.backgroundColor = '#2ed573';
        strengthText.textContent = 'Strong password';
    }
}

// Handle social login
function handleSocialLogin(event) {
    const platform = event.target.classList.contains('google') ? 'Google' : 'Facebook';
    
    showSuccessMessage(
        `${platform} Login`,
        `This would redirect to ${platform} OAuth in a real application.`
    );
    
    // In a real app, you would implement OAuth here
    // window.location.href = `/auth/${platform.toLowerCase()}`;
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show error message
function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.classList.add('show');
        
        // Highlight input field
        const inputId = elementId.replace('-error', '');
        const input = document.getElementById(inputId);
        if (input) {
            input.classList.add('error');
            input.addEventListener('input', () => {
                element.classList.remove('show');
                input.classList.remove('error');
            });
        }
    }
}

// Clear all errors
function clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.classList.remove('show');
        element.textContent = '';
    });
    
    const errorInputs = document.querySelectorAll('.error');
    errorInputs.forEach(input => {
        input.classList.remove('error');
    });
}

// Show success message
function showSuccessMessage(title, message) {
    // Remove existing success messages
    const existingMessages = document.querySelectorAll('.success-message');
    existingMessages.forEach(msg => msg.remove());
    
    const successMessage = document.createElement('div');
    successMessage.className = 'success-message';
    successMessage.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <div class="message-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
        <button class="close-btn" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    document.body.appendChild(successMessage);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (successMessage.parentElement) {
            successMessage.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => successMessage.remove(), 300);
        }
    }, 5000);
}

// Show profile modal
function showProfileModal(event) {
    event.preventDefault();
    
    if (!currentUser) return;
    
    const modalHTML = `
        <div class="profile-modal-overlay" id="profile-modal">
            <div class="profile-modal">
                <div class="modal-header">
                    <h3><i class="fas fa-user-circle"></i> My Profile</h3>
                    <button class="modal-close" onclick="closeProfileModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="profile-info">
                        <div class="info-item">
                            <span class="label"><i class="fas fa-user"></i> Username:</span>
                            <span class="value">${currentUser.username || 'N/A'}</span>
                        </div>
                        <div class="info-item">
                            <span class="label"><i class="fas fa-envelope"></i> Email:</span>
                            <span class="value">${currentUser.email || 'N/A'}</span>
                        </div>
                        <div class="info-item">
                            <span class="label"><i class="fas fa-id-card"></i> Full Name:</span>
                            <span class="value">${currentUser.full_name || 'Not set'}</span>
                        </div>
                        <div class="info-item">
                            <span class="label"><i class="fas fa-phone"></i> Phone:</span>
                            <span class="value">${currentUser.phone || 'Not set'}</span>
                        </div>
                        <div class="info-item">
                            <span class="label"><i class="fas fa-calendar"></i> Member Since:</span>
                            <span class="value">${formatDate(currentUser.created_at) || 'N/A'}</span>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-logout" onclick="logout()">
                        <i class="fas fa-sign-out-alt"></i> Logout
                    </button>
                    <button class="btn-close" onclick="closeProfileModal()">
                        Close
                    </button>
                </div>
            </div>
        </div>
        
        <style>
            .profile-modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                animation: fadeIn 0.3s ease;
            }
            
            .profile-modal {
                background: white;
                border-radius: 15px;
                width: 90%;
                max-width: 500px;
                animation: slideUp 0.3s ease;
            }
            
            .modal-header {
                padding: 20px;
                border-bottom: 1px solid #e0e0e0;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .modal-header h3 {
                margin: 0;
                color: #333;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .modal-close {
                background: none;
                border: none;
                font-size: 1.2rem;
                color: #666;
                cursor: pointer;
                padding: 5px;
            }
            
            .modal-body {
                padding: 20px;
            }
            
            .profile-info {
                display: flex;
                flex-direction: column;
                gap: 15px;
            }
            
            .info-item {
                display: flex;
                justify-content: space-between;
                padding: 10px 0;
                border-bottom: 1px solid #f0f0f0;
            }
            
            .info-item:last-child {
                border-bottom: none;
            }
            
            .label {
                color: #666;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            
            .value {
                font-weight: 600;
                color: #333;
            }
            
            .modal-footer {
                padding: 20px;
                border-top: 1px solid #e0e0e0;
                display: flex;
                gap: 15px;
            }
            
            .btn-logout, .btn-close {
                flex: 1;
                padding: 12px;
                border-radius: 8px;
                font-weight: bold;
                cursor: pointer;
                border: none;
                transition: all 0.3s;
            }
            
            .btn-logout {
                background: #ff4757;
                color: white;
            }
            
            .btn-logout:hover {
                background: #ff3838;
            }
            
            .btn-close {
                background: #e0e0e0;
                color: #333;
            }
            
            .btn-close:hover {
                background: #d0d0d0;
            }
            
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes slideUp {
                from {
                    transform: translateY(50px);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }
        </style>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Close profile modal
function closeProfileModal() {
    const modal = document.getElementById('profile-modal');
    if (modal) {
        modal.remove();
    }
}

// Format date
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('myshop_user');
        updateNavbar();
        closeProfileModal();
        
        showSuccessMessage(
            'Logged Out',
            'You have been successfully logged out.'
        );
        
        setTimeout(() => {
            window.location.href = '/';
        }, 1500);
    }
}

// Toggle mobile menu
function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks) {
        navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        
        if (navLinks.style.display === 'flex') {
            navLinks.style.cssText = `
                display: flex;
                flex-direction: column;
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                background: white;
                padding: 20px;
                box-shadow: 0 10px 20px rgba(0,0,0,0.1);
                z-index: 1000;
            `;
        }
    }
}

// Handle window resize
window.addEventListener('resize', function() {
    const navLinks = document.querySelector('.nav-links');
    if (window.innerWidth > 768 && navLinks) {
        navLinks.style.display = 'flex';
        navLinks.style.cssText = '';
    }
});

// Make functions globally available
window.showProfileModal = showProfileModal;
window.closeProfileModal = closeProfileModal;
window.logout = logout;