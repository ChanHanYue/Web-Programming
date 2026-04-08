// MANGALAH Comics Website - Password Reset System

// ===============================================
// DOM ELEMENT REFERENCES
// ===============================================

// Step containers
const step1Container = document.getElementById('step1');
const step2Container = document.getElementById('step2');
const step3Container = document.getElementById('step3');
const step4Container = document.getElementById('step4');

// Step 1: Email input elements
const resetEmailInput = document.getElementById('reset-email');
const continueBtn = document.getElementById('continue-btn');
const step1Error = document.getElementById('step1-error');

// Step 2: Verification elements
const emailDisplay = document.getElementById('email-display'); // Shows masked email
const codeInputs = document.querySelectorAll('.code-input');   // Array of 6 single-digit inputs
const verifyBtn = document.getElementById('verify-btn');
const timerElement = document.getElementById('timer');         // Countdown display
const backToStep1 = document.getElementById('back-to-step1');
const step2Error = document.getElementById('step2-error');

// Step 3: Password reset elements
const newPasswordInput = document.getElementById('new-password');
const confirmPasswordInput = document.getElementById('confirm-password');
const resetBtn = document.getElementById('reset-btn');
const reqLength = document.getElementById('req-length');       // Requirement indicator for password length
const reqMatch = document.getElementById('req-match');         // Requirement indicator for password match
const backToStep2 = document.getElementById('back-to-step2');
const step3Error = document.getElementById('step3-error');

// ===============================================
// STATE VARIABLES
// ===============================================

/**
 * Verification code for email validation
 * Populated by generateVerificationCode()
 */
let verificationCode = '';

/**
 * Timer interval reference for the countdown
 */
let timerInterval;

/**
 * Timer countdown in seconds
 * Set to 60 seconds (1 minute) for verification timeout
 */
let timerCount = 60;

/**
 * Stores the validated email address
 * Used across steps to identify the user account
 */
let resetEmail = '';

// ===============================================
// EVENT LISTENERS
// ===============================================


//Ensures all elements are available before attaching behaviors
document.addEventListener('DOMContentLoaded', function() {
    // Maintains consistent cart display across all pages
    updateCartCount();
});

// Step 1: Process email when Continue button is clicked
// Triggers email validation and account verification
continueBtn.addEventListener('click', function() {
    processStep1();
});

// Step 1: Allow form submission via Enter key
resetEmailInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault(); // Prevents default form submission behavior
        processStep1();     // Process the email same as clicking Continue
    }
});

// Step 2: Navigation back to email entry
// Allows user to correct email if entered incorrectly
backToStep1.addEventListener('click', function(e) {
    e.preventDefault();     // Prevent default behavior
    showStep(1);            // Return to Step 1
});

// Step 3: Navigation back to verification code
// Allows user to return if they made a mistake or need a new code
backToStep2.addEventListener('click', function(e) {
    e.preventDefault();     // Prevent default behavior
    showStep(2);            // Return to Step 2
});

// Step 2: Enhanced verification code input experience
// Creates a seamless code entry process with auto-advancement
codeInputs.forEach((input, index) => {
    input.addEventListener('keyup', function(e) {
        // Auto-advance to next input when current one is filled
        if (this.value.length === this.maxLength && index < codeInputs.length - 1) {
            codeInputs[index + 1].focus();
        }
        // Move to previous input when current is empty
        if (e.key === 'Backspace' && index > 0 && this.value.length === 0) {
            codeInputs[index - 1].focus();
        }
    });
});

// Step 2: Validate verification code when Verify button is clicked
// Checks the entered code against the generated one
verifyBtn.addEventListener('click', function() {
    verifyCode();
});

// Step 3: Real-time password validation
// Provides immediate feedback as the user types
newPasswordInput.addEventListener('input', validatePasswordRequirements);
confirmPasswordInput.addEventListener('input', validatePasswordRequirements);

// Step 3: Process password reset when Reset button is clicked
// Final step that updates the user's password in storage
resetBtn.addEventListener('click', function() {
    resetPassword();
});

// ===============================================
// FUNCTIONS
// ===============================================

// Update the cart count in header (from signup.js)
// Reused from signup.js
function updateCartCount() {
    // Retrieve cart from localStorage with empty array fallback
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    // Calculate total items across all cart entries
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    // Update the cart count badge in the header
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

/**
 * Process email input and move to verification step
 * 
 * 1. Validates the email format
 * 2. Checks if the email exists in the user database
 * 3. Generates a verification code
 * 4. Sets up the verification UI
 * 5. Advances to Step 2
 */
function processStep1() {
    // Get email input
    const email = resetEmailInput.value.trim();
    step1Error.textContent = '';
    
    // Validate email presence
    if (!email) {
        step1Error.textContent = 'Please enter your email address';
        return;
    }
    
    // Validate email format
    if (!isValidEmail(email)) {
        step1Error.textContent = 'Please enter a valid email address';
        return;
    }
    
    // Security check: Verify email exists in system
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email);
    
    if (!user) {
        step1Error.textContent = 'No account found with this email address';
        return;
    }
    
    // Store email for subsequent steps
    resetEmail = email;
    
    // Generate a random 6-digit verification code
    verificationCode = generateVerificationCode();
    console.log('Verification code:', verificationCode);
    
    // Security feature: Email masking in the UI
    emailDisplay.textContent = maskEmail(email);
    
    // Start countdown timer for verification code expiration
    startResendTimer();
    
    // Advance to verification code entry
    showStep(2);
}

/**
 * Verify the entered verification code
 * 
 * 1. Collects the code from separate input fields
 * 2. Validates it's complete
 * 3. Checks it against the generated code
 * 4. Advances to Step 3 if valid
 */
function verifyCode() {
    step2Error.textContent = '';
    
    // Combine separate inputs into a single code string
    let enteredCode = '';
    codeInputs.forEach(input => {
        enteredCode += input.value;
    });
    
    // Validate code completeness
    if (enteredCode.length !== 6) {
        step2Error.textContent = 'Please enter the complete 6-digit code';
        return;
    }
    
    // Validate code correctness
    if (enteredCode !== verificationCode) {
        step2Error.textContent = 'Invalid verification code. Please try again.';
        
        // Clear inputs for retry and focus the first field
        codeInputs.forEach(input => {
            input.value = '';
        });
        codeInputs[0].focus();
        return;
    }
    
    // Advance to password reset
    showStep(3);
}

/**
 * Validate password requirements in real-time
 * 
 * This function provides feedback on:
 * 1. Password length requirement (min 8 characters)
 * 2. Password match between both fields
 */
function validatePasswordRequirements() {
    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    
    // Check minimum length requirement (8 characters)
    if (newPassword.length >= 8) {
        reqLength.classList.add('valid');
    } else {
        reqLength.classList.remove('valid');
    }
    
    // Check password match (only if both fields have content)
    if (newPassword && confirmPassword) {
        if (newPassword === confirmPassword) {
            reqMatch.classList.add('valid');
        } else {
            reqMatch.classList.remove('valid');
        }
    } else {
        reqMatch.classList.remove('valid');     // Default state when fields incomplete
    }
}

/**
 * Reset the user's password
 * 
 * 1. Validates the new password meets requirements
 * 2. Updates the user record in storage
 * 3. Advances to success screen
 */
function resetPassword() {
    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    step3Error.textContent = '';
    
    // Validate password presence
    if (!newPassword || !confirmPassword) {
        step3Error.textContent = 'Please fill in all fields';
        return;
    }
    
    // Validate password length
    if (newPassword.length < 8) {
        step3Error.textContent = 'Password must be at least 8 characters long';
        return;
    }
    
    // Validate password match
    if (newPassword !== confirmPassword) {
        step3Error.textContent = 'Passwords do not match';
        return;
    }
    
    // Update password in localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.email === resetEmail);
    
    // Handle error if user record is not found
    if (userIndex === -1) {
        step3Error.textContent = 'Error updating password. Please try again.';
        return;
    }
    
    // Update the user's password
    users[userIndex].password = newPassword;
    localStorage.setItem('users', JSON.stringify(users));
    
    // Show success message
    showStep(4);
}

/**
 * Shows the specified step and hides others
 * 
 * 1. Hides all step containers first
 * 2. Shows only the requested step
 * 3. Sets focus to the appropriate input field for accessibility
 */
function showStep(stepNumber) {
    // Hide all steps first
    step1Container.style.display = 'none';
    step2Container.style.display = 'none';
    step3Container.style.display = 'none';
    step4Container.style.display = 'none';
    
    // Show the requested step and set appropriate focus
    switch(stepNumber) {
        case 1:
            step1Container.style.display = 'block';
            resetEmailInput.focus();    // Focus email input for immediate typing
            break;
        case 2:
            step2Container.style.display = 'block';
            codeInputs[0].focus();      // Focus first code digit for immediate entry
            break;
        case 3:
            step3Container.style.display = 'block';
            newPasswordInput.focus();   // Focus password field for immediate typing
            break;
        case 4:
            step4Container.style.display = 'block';
            // No focus needed on success screen (no inputs)
            break;
    }
}

/**
 * Generates a random 6-digit verification code
 * 
 * Algorithm:
 * 1. Math.random() generates a number between 0 and 1
 * 2. Multiply by 900000 to get a number between 0 and 900000
 * 3. Add 100000 to ensure the result is between 100000 and 999999
 * 4. Floor to get an integer and convert to string
 */
function generateVerificationCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Validates if an email address is properly formatted
 * 
 * Check For:
 * - Has characters before @
 * - Has @ symbol
 * - Has characters after @
 * - Has a dot after @
 * - Has characters after the dot
 */
function isValidEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
}

/**
 * Masks an email address for privacy
 * 
 * Algorithm:
 * 1. Split email into username and domain parts at "@"
 * 2. Take first character of username and replace rest with asterisks
 * 3. Combine with @ and original domain
 */
function maskEmail(email) {
    // Split email into username and domain parts
    const [username, domain] = email.split('@');
    
    // Create masked username with first character visible and rest as asterisks
    let maskedUsername = username.charAt(0) + '*'.repeat(username.length - 1);
    
    // Combine masked username with original domain
    return `${maskedUsername}@${domain}`;
}

/**
 * Starts the resend timer countdown
 * 
 * Creates a 60-second countdown that:
 * 1. Updates the timer display every second
 * 2. Automatically stops when reaching zero
 */
function startResendTimer() {
    // Reset timer to 60 seconds
    timerCount = 60;
    timerElement.textContent = timerCount;
    
    // Clear any existing interval to prevent duplicates
    clearInterval(timerInterval);
    
    // Start a new countdown interval
    timerInterval = setInterval(() => {
        // Decrement counter and update display
        timerCount--;
        timerElement.textContent = timerCount;
        
        // Stop the timer when it reaches zero
        if (timerCount <= 0) {
            clearInterval(timerInterval);
        }
    }, 1000); // Update every 1000ms (1 second)
}