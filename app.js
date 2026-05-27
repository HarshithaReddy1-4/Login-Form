/**
 * AuraAuth Authentication Portal - Core Logic Engine
 * Provides theme management, panel switches, real-time advanced input validation,
 * dynamic password strength checklist tracking, and mockup submission execution.
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // DOM ELEMENTS CACHING
    // ==========================================================================
    
    // Theme Switcher Elements
    const themeToggleBtn = document.getElementById('theme-toggle');
    
    // Auth Main Card
    const authCard = document.getElementById('auth-card');
    
    // Panels
    const loginPanel = document.getElementById('login-panel');
    const registerPanel = document.getElementById('register-panel');
    const forgotPanel = document.getElementById('forgot-panel');
    const successPanel = document.getElementById('success-panel');
    const panels = [loginPanel, registerPanel, forgotPanel, successPanel];

    // Navigation Buttons
    const toRegisterBtn = document.getElementById('to-register-btn');
    const toLoginBtn = document.getElementById('to-login-btn');
    const toForgotBtn = document.getElementById('to-forgot-btn');
    const forgotBackBtn = document.getElementById('forgot-back-btn');
    const signOutBtn = document.getElementById('sign-out-btn');
    
    // Forms
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const forgotForm = document.getElementById('forgot-form');

    // Login Input Fields
    const loginEmailInput = document.getElementById('login-email');
    const loginPasswordInput = document.getElementById('login-password');
    const loginEmailError = document.getElementById('login-email-error');
    const loginPasswordError = document.getElementById('login-password-error');
    const loginSubmitBtn = document.getElementById('login-submit');

    // Register Input Fields
    const registerNameInput = document.getElementById('register-name');
    const registerEmailInput = document.getElementById('register-email');
    const registerPasswordInput = document.getElementById('register-password');
    const registerConfirmInput = document.getElementById('register-confirm-password');
    const registerTermsInput = document.getElementById('register-terms');
    
    // Register Error Elements
    const registerNameError = document.getElementById('register-name-error');
    const registerEmailError = document.getElementById('register-email-error');
    const registerPasswordError = document.getElementById('register-password-error');
    const registerConfirmError = document.getElementById('register-confirm-error');
    const registerTermsError = document.getElementById('register-terms-error');
    const registerSubmitBtn = document.getElementById('register-submit');
    
    // Password Strength Meter Elements
    const strengthFill = document.getElementById('strength-fill');
    const strengthText = document.getElementById('strength-text');
    const strengthChecklist = document.getElementById('strength-checklist');
    
    // Forgot Password Input Fields
    const forgotEmailInput = document.getElementById('forgot-email');
    const forgotEmailError = document.getElementById('forgot-email-error');
    const forgotSuccessBanner = document.getElementById('forgot-success-banner');
    const forgotSubmitBtn = document.getElementById('forgot-submit');

    // Success Screen Elements
    const avatarInitials = document.getElementById('avatar-initials');
    const userDisplayName = document.getElementById('user-display-name');
    const userDisplayEmail = document.getElementById('user-display-email');

    // Global session state to store successful mock registrations
    let registeredUser = null;

    // ==========================================================================
    // 1. THEME MANAGER (Light / Dark Toggle)
    // ==========================================================================
    const initTheme = () => {
        const storedTheme = localStorage.getItem('aura-theme');
        // Standardize to dark mode if no selection, otherwise load user preference
        if (storedTheme) {
            document.documentElement.setAttribute('data-theme', storedTheme);
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('aura-theme', 'dark');
        }
    };

    const toggleTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('aura-theme', newTheme);
    };

    themeToggleBtn.addEventListener('click', toggleTheme);
    initTheme();

    // ==========================================================================
    // 2. PANEL ROUTER / NAVIGATION HANDLERS
    // ==========================================================================
    
    /**
     * Swaps the visible form panel with a sleek scaling/fade transition.
     * @param {HTMLElement} targetPanel - The panel to animate into view
     */
    const switchPanel = (targetPanel) => {
        // Clear all active validation error highlights from previous forms during transition
        resetAllValidationStates();
        
        // Hide success banner on recovery pane if switching panels
        if (forgotSuccessBanner) forgotSuccessBanner.classList.add('hidden');

        // Animate the card container border glow momentarily during panel change
        authCard.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 25px var(--primary-glow)';
        setTimeout(() => {
            authCard.style.boxShadow = '';
        }, 600);

        // Transition panels
        panels.forEach(panel => {
            if (panel.classList.contains('active')) {
                panel.style.opacity = '0';
                panel.style.transform = 'translateY(-15px) scale(0.98)';
                setTimeout(() => {
                    panel.classList.remove('active');
                    
                    // Activate and fade in new panel
                    targetPanel.classList.add('active');
                    // Force repaint
                    targetPanel.offsetHeight;
                    targetPanel.style.opacity = '1';
                    targetPanel.style.transform = 'translateY(0) scale(1)';
                }, 350); // Matches transitions defined in CSS
            }
        });
    };

    // Navigation triggers
    toRegisterBtn.addEventListener('click', () => switchPanel(registerPanel));
    toLoginBtn.addEventListener('click', () => switchPanel(loginPanel));
    toForgotBtn.addEventListener('click', () => switchPanel(forgotPanel));
    forgotBackBtn.addEventListener('click', () => switchPanel(loginPanel));
    signOutBtn.addEventListener('click', () => {
        // Log out reset
        loginForm.reset();
        switchPanel(loginPanel);
    });

    // ==========================================================================
    // 3. SHOW / HIDE PASSWORD CONTROLLER
    // ==========================================================================
    const passwordToggleButtons = document.querySelectorAll('.password-toggle');
    
    passwordToggleButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            // Search inside the local input-wrapper for the password element
            const wrapper = btn.closest('.input-wrapper');
            const passwordInput = wrapper.querySelector('input');
            const eyeOpenIcon = btn.querySelector('.eye-open');
            const eyeClosedIcon = btn.querySelector('.eye-closed');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                eyeOpenIcon.classList.add('hidden');
                eyeClosedIcon.classList.remove('hidden');
                btn.setAttribute('aria-label', 'Hide password');
            } else {
                passwordInput.type = 'password';
                eyeOpenIcon.classList.remove('hidden');
                eyeClosedIcon.classList.add('hidden');
                btn.setAttribute('aria-label', 'Show password');
            }
            // Keep user cursor in focus on the password field
            passwordInput.focus();
        });
    });

    // ==========================================================================
    // 4. CORE VALIDATION RULES & METER EVALUATOR
    // ==========================================================================
    
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // Validation State Object
    const validationStates = {
        login: { email: false, password: false },
        register: { name: false, email: false, password: false, confirm: false, terms: false },
        forgot: { email: false }
    };

    // Helper: Mark field error state in UI
    const showFieldError = (input, errorEl, message) => {
        const wrapper = input.closest('.input-wrapper');
        wrapper.classList.add('field-error');
        errorEl.textContent = message;
        errorEl.classList.add('visible');
    };

    // Helper: Clear field error state in UI
    const clearFieldError = (input, errorEl) => {
        const wrapper = input.closest('.input-wrapper');
        wrapper.classList.remove('field-error');
        errorEl.textContent = '';
        errorEl.classList.remove('visible');
    };

    // Helper: Apply shake keyframes to form on validation errors
    const triggerShake = (formEl) => {
        formEl.classList.remove('shake');
        // Force layout repaint to re-trigger animation
        formEl.offsetWidth;
        formEl.classList.add('shake');
        setTimeout(() => formEl.classList.remove('shake'), 400);
    };

    // Reset all form validation visual error indicators
    const resetAllValidationStates = () => {
        document.querySelectorAll('.input-wrapper').forEach(wrapper => {
            wrapper.classList.remove('field-error');
        });
        document.querySelectorAll('.error-msg').forEach(msg => {
            msg.textContent = '';
            msg.classList.remove('visible');
        });
    };

    // Individual Input Validators
    const checkName = (input, errorEl, isLive = false) => {
        const val = input.value.trim();
        if (val === '') {
            if (!isLive) showFieldError(input, errorEl, 'Full name is required');
            return false;
        }
        if (val.length < 2) {
            showFieldError(input, errorEl, 'Name must be at least 2 characters');
            return false;
        }
        clearFieldError(input, errorEl);
        return true;
    };

    const checkEmail = (input, errorEl, isLive = false) => {
        const val = input.value.trim();
        if (val === '') {
            if (!isLive) showFieldError(input, errorEl, 'Email address is required');
            return false;
        }
        if (!emailRegex.test(val)) {
            showFieldError(input, errorEl, 'Enter a valid email structure (e.g. user@domain.com)');
            return false;
        }
        clearFieldError(input, errorEl);
        return true;
    };

    const checkPassword = (input, errorEl, isLive = false) => {
        const val = input.value;
        if (val === '') {
            if (!isLive) showFieldError(input, errorEl, 'Password is required');
            return false;
        }
        if (val.length < 8) {
            showFieldError(input, errorEl, 'Password must be at least 8 characters');
            return false;
        }
        clearFieldError(input, errorEl);
        return true;
    };

    const checkConfirmPassword = (passInput, confirmInput, errorEl) => {
        const pass = passInput.value;
        const confirm = confirmInput.value;
        
        if (confirm === '') {
            showFieldError(confirmInput, errorEl, 'Please re-type your password');
            return false;
        }
        if (pass !== confirm) {
            showFieldError(confirmInput, errorEl, 'Passwords do not match');
            return false;
        }
        clearFieldError(confirmInput, errorEl);
        return true;
    };

    const checkTerms = (input, errorEl) => {
        if (!input.checked) {
            showFieldError(input, errorEl, 'You must accept the terms & privacy policy');
            return false;
        }
        clearFieldError(input, errorEl);
        return true;
    };

    // ==========================================================================
    // 5. LIVE EVALUATORS & REAL-TIME PASSWORD STRENGTH INDICATOR
    // ==========================================================================
    
    /**
     * Evaluates security strength of password as the user types and updates indicators.
     * @param {string} passwordValue - Raw password input value
     */
    const evaluatePasswordStrength = (passwordValue) => {
        const rules = {
            length: passwordValue.length >= 8,
            uppercase: /[A-Z]/.test(passwordValue),
            number: /[0-9]/.test(passwordValue),
            special: /[^A-Za-z0-9]/.test(passwordValue)
        };

        // Track score out of 4 criteria met
        let score = 0;
        
        // Loop and update visual strength checklist HUD state
        for (const rule in rules) {
            const satisfied = rules[rule];
            const checkEl = strengthChecklist.querySelector(`[data-rule="${rule}"]`);
            const iconEl = checkEl.querySelector('.check-icon');
            
            if (satisfied) {
                checkEl.classList.add('satisfied');
                iconEl.textContent = '✓';
                score++;
            } else {
                checkEl.classList.remove('satisfied');
                iconEl.textContent = '✕';
            }
        }

        // Reset fill classes
        strengthFill.className = 'strength-fill';
        
        // Handle visual feedback transitions for score ranges
        if (passwordValue.length === 0) {
            strengthText.textContent = 'Empty';
            strengthText.style.color = '';
        } else if (score <= 1) {
            strengthFill.classList.add('strength-weak');
            strengthText.textContent = 'Weak (Insecure)';
            strengthText.style.color = 'var(--error)';
        } else if (score === 2) {
            strengthFill.classList.add('strength-fair');
            strengthText.textContent = 'Fair';
            strengthText.style.color = 'hsl(40, 95%, 52%)';
        } else if (score === 3) {
            strengthFill.classList.add('strength-medium');
            strengthText.textContent = 'Medium (Satisfactory)';
            strengthText.style.color = 'hsl(190, 95%, 45%)';
        } else if (score === 4) {
            strengthFill.classList.add('strength-strong');
            strengthText.textContent = 'Strong (Excellent)';
            strengthText.style.color = 'var(--success)';
        }
        
        return score >= 3; // Regard score of 3+ as validation pass criteria
    };

    // Live inputs checks listeners (blur & inputs)
    loginEmailInput.addEventListener('input', () => checkEmail(loginEmailInput, loginEmailError, true));
    loginEmailInput.addEventListener('blur', () => checkEmail(loginEmailInput, loginEmailError, false));
    loginPasswordInput.addEventListener('input', () => checkPassword(loginPasswordInput, loginPasswordError, true));
    loginPasswordInput.addEventListener('blur', () => checkPassword(loginPasswordInput, loginPasswordError, false));

    registerNameInput.addEventListener('input', () => checkName(registerNameInput, registerNameError, true));
    registerNameInput.addEventListener('blur', () => checkName(registerNameInput, registerNameError, false));
    registerEmailInput.addEventListener('input', () => checkEmail(registerEmailInput, registerEmailError, true));
    registerEmailInput.addEventListener('blur', () => checkEmail(registerEmailInput, registerEmailError, false));
    
    registerPasswordInput.addEventListener('input', (e) => {
        const val = e.target.value;
        evaluatePasswordStrength(val);
        checkPassword(registerPasswordInput, registerPasswordError, true);
    });
    registerPasswordInput.addEventListener('blur', () => checkPassword(registerPasswordInput, registerPasswordError, false));
    
    registerConfirmInput.addEventListener('input', () => checkConfirmPassword(registerPasswordInput, registerConfirmInput, registerConfirmError));
    registerTermsInput.addEventListener('change', () => checkTerms(registerTermsInput, registerTermsError));

    forgotEmailInput.addEventListener('input', () => checkEmail(forgotEmailInput, forgotEmailError, true));
    forgotEmailInput.addEventListener('blur', () => checkEmail(forgotEmailInput, forgotEmailError, false));

    // ==========================================================================
    // 6. FORM SUBMISSIONS & SECURE SUCCESS FLOWS (Mock API)
    // ==========================================================================
    
    /**
     * Toggles visual loading states on card submit buttons
     * @param {HTMLButtonElement} btn - Target submit button
     * @param {boolean} isLoading - Loading state
     */
    const toggleButtonLoading = (btn, isLoading) => {
        const textEl = btn.querySelector('.btn-text');
        const spinnerEl = btn.querySelector('.btn-spinner');
        
        if (isLoading) {
            btn.disabled = true;
            textEl.classList.add('hidden');
            spinnerEl.classList.remove('hidden');
        } else {
            btn.disabled = false;
            textEl.classList.remove('hidden');
            spinnerEl.classList.add('hidden');
        }
    };

    /**
     * Triggers dynamic dashboard population when authentication resolves.
     * @param {string} email - Auth email account
     * @param {string} fullName - Full name if available
     */
    const handleAuthSuccess = (email, fullName = '') => {
        // Derive clean username values
        const derivedName = fullName.trim() !== '' ? fullName : email.split('@')[0];
        
        // Extract initials for mock avatar
        const nameParts = derivedName.split(' ');
        let initials = '';
        if (nameParts.length >= 2) {
            initials = nameParts[0][0] + nameParts[1][0];
        } else {
            initials = derivedName.substring(0, 2);
        }
        
        // Hydrate successes elements
        avatarInitials.textContent = initials.toUpperCase();
        userDisplayName.textContent = derivedName;
        userDisplayEmail.textContent = email;
        
        // Switch panel to Mock Dashboard
        switchPanel(successPanel);
    };

    // FORM 1 SUBMISSION: LOGIN
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Fire all validators
        const isEmailValid = checkEmail(loginEmailInput, loginEmailError, false);
        const isPasswordValid = checkPassword(loginPasswordInput, loginPasswordError, false);
        
        if (!isEmailValid || !isPasswordValid) {
            triggerShake(loginForm);
            return;
        }

        // Simulating server authentication handshake
        toggleButtonLoading(loginSubmitBtn, true);
        
        setTimeout(() => {
            toggleButtonLoading(loginSubmitBtn, false);
            
            const emailVal = loginEmailInput.value.trim();
            const passVal = loginPasswordInput.value;

            // Handle credential lookup check with registered simulation database
            if (registeredUser && emailVal === registeredUser.email && passVal === registeredUser.password) {
                // Success Login with freshly registered account!
                handleAuthSuccess(registeredUser.email, registeredUser.name);
            } else if (emailVal === 'admin@aura.io' && passVal === 'AuraAuth2026!') {
                // Hardcoded fallback admin success mockup credentials
                handleAuthSuccess('admin@aura.io', 'Admin Aura Manager');
            } else if (passVal === 'password') {
                // Generous test credential fallback for smooth manual inspection
                handleAuthSuccess(emailVal);
            } else {
                // Display custom server rejection error simulation
                showFieldError(loginPasswordInput, loginPasswordError, 'Invalid security key credentials provided');
                triggerShake(loginForm);
            }
        }, 1500); // 1.5s visual network handshake lag
    });

    // FORM 2 SUBMISSION: REGISTRATION
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Fire all validator checklists
        const isNameValid = checkName(registerNameInput, registerNameError, false);
        const isEmailValid = checkEmail(registerEmailInput, registerEmailError, false);
        const isPasswordValid = checkPassword(registerPasswordInput, registerPasswordError, false);
        const isConfirmValid = checkConfirmPassword(registerPasswordInput, registerConfirmInput, registerConfirmError);
        const isTermsValid = checkTerms(registerTermsInput, registerTermsError);

        // In addition, password strength should be medium+ (at least score of 3)
        const passwordScoreSatisfies = evaluatePasswordStrength(registerPasswordInput.value);

        if (!isNameValid || !isEmailValid || !isPasswordValid || !isConfirmValid || !isTermsValid) {
            triggerShake(registerForm);
            return;
        }

        if (!passwordScoreSatisfies) {
            showFieldError(registerPasswordInput, registerPasswordError, 'Password is too weak. Satisfy more criteria below.');
            triggerShake(registerForm);
            return;
        }

        // Mocking user database insertion
        toggleButtonLoading(registerSubmitBtn, true);

        setTimeout(() => {
            toggleButtonLoading(registerSubmitBtn, false);
            
            // Create local mock DB session record
            registeredUser = {
                name: registerNameInput.value.trim(),
                email: registerEmailInput.value.trim(),
                password: registerPasswordInput.value
            };

            // Transition automatically into success dashboard
            handleAuthSuccess(registeredUser.email, registeredUser.name);
            
            // Reset register form for next clean attempt
            registerForm.reset();
            evaluatePasswordStrength(''); // Reset strength bar indicators
        }, 1500);
    });

    // FORM 3 SUBMISSION: FORGOT PASSWORD
    forgotForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const isEmailValid = checkEmail(forgotEmailInput, forgotEmailError, false);

        if (!isEmailValid) {
            triggerShake(forgotForm);
            return;
        }

        toggleButtonLoading(forgotSubmitBtn, true);

        setTimeout(() => {
            toggleButtonLoading(forgotSubmitBtn, false);
            
            // Trigger visual success notification banner
            forgotSuccessBanner.classList.remove('hidden');
            
            // Reset form input
            forgotForm.reset();
        }, 1200);
    });
});
