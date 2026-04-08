// MANGALAH Comics Website - Authentication System

// ===============================================
// DOM ELEMENT REFERENCES
// ===============================================

// Main form containers
const loginForm = document.getElementById('login');
const registerForm = document.getElementById('register');

// Button references
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');

// Navigation menu
const navMenu = document.getElementById('navMenu');

// Error message containers
let loginErrorMsg = null;
let registerErrorMsg = null;

// ===============================================
// HEADER STATUS MANAGEMENT
// ===============================================
// Updates the header UI based on user login status

function updateHeaderLoginStatus() {
    // Find the account link in the header
    const accountLink = document.querySelector('.active-account');
    
    // Exit if account link isn't found
    if (!accountLink) return;
    
    // Get current user data from localStorage
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // If user is logged in
    if (currentUser && currentUser.firstname) {
        // Reset classes and add logged-in class
        accountLink.className = '';
        accountLink.classList.add('logged-in');
        accountLink.href = "#"; // Prevent navigation when clicking
        
        // Create dropdown menu with account options
        accountLink.innerHTML = `
            <span class="user-greeting">Hi, ${currentUser.firstname}</span>
            <div class="account-dropdown">
                <ul>
                    <li><a href="#">My Profile</a></li>
                    <li><a href="#">Order History</a></li>
                    <li><a href="#" class="logout-btn">Logout</a></li>
                </ul>
            </div>
        `;
        
        // Add logout functionality to the logout button
        const logoutBtn = accountLink.querySelector('.logout-btn');
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();          // Prevent link navigation
            e.stopPropagation();         // Prevent event bubbling to parent elements
            localStorage.removeItem('currentUser');  // Remove user session
            window.location.reload();    // Refresh page to update UI
        });
    } else {
        // User is not logged in, show default "Sign Up/Login" text
        accountLink.textContent = "Sign Up/Login";
        accountLink.className = 'active-account';
    }
}

// ===============================================
// RESPONSIVE MENU TOGGLE
// ===============================================

// Toggles responsive menu for mobile view
function myMenuFunction() {
    if(navMenu.className === "nav-menu") {
        navMenu.className += " responsive";  // Show menu
    } else {
        navMenu.className = "nav-menu";      // Hide menu
    }
}

// ===============================================
// FORM SWITCHING ANIMATIONS
// ===============================================

// Switches to login form with animation
function login() {
    // Position login form in view
    loginForm.style.left = "4px";
    // Move register form out of view
    registerForm.style.right = "-520px";
    // Update button styles for visual indication
    loginBtn.className += " white-btn";
    registerBtn.className = "btn";
    // Fade in login form, fade out register form
    loginForm.style.opacity = 1;
    registerForm.style.opacity = 0;
}

// Switches to register form with animation
function register() {
    // Move login form out of view
    loginForm.style.left = "-510px";
    // Position register form in view
    registerForm.style.right = "5px";
    // Update button styles for visual indication
    loginBtn.className = "btn";
    registerBtn.className += " white-btn";
    // Fade out login form, fade in register form
    loginForm.style.opacity = 0;
    registerForm.style.opacity = 1;
}

// ===============================================
// ERROR HANDLING UTILITIES
// ===============================================

// Creates an error message element and appends it to a parent
function createErrorElement(parent) {
    // Create new div for error message
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    // Style the error message
    errorElement.style.color = 'red';
    errorElement.style.fontSize = '14px';
    errorElement.style.marginTop = '5px';
    errorElement.style.marginBottom = '10px';
    // Add to parent element
    parent.appendChild(errorElement);
    return errorElement;
}

// ===============================================
// FORM INITIALIZATION
// ===============================================

// Initializes form validation and event listeners
function initForms() {
    // Create error message containers for both forms
    loginErrorMsg = createErrorElement(loginForm);
    registerErrorMsg = createErrorElement(registerForm);
    
    // Get submit buttons from both forms
    const loginSubmit = loginForm.querySelector('.submit');
    const registerSubmit = registerForm.querySelector('.submit');
    
    // Attach validation handlers to submit buttons
    loginSubmit.addEventListener('click', validateLoginForm);
    registerSubmit.addEventListener('click', validateRegistrationForm);
}

// ===============================================
// VALIDATION HELPERS
// ===============================================

// Validates if an email address is properly formatted
function isValidEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
}

// Checks if a password meets minimum strength requirements
function isStrongPassword(password) {
    return password.length >= 8; // Minimum 8 characters
}

// ===============================================
// FORM VALIDATION & SUBMISSION
// ===============================================

// Validates login form input and attempts user login
function validateLoginForm(e) {
    e.preventDefault(); // Prevent form submission
    
    // Get form field values
    const email = loginForm.querySelector('input[placeholder="Email"]').value;
    const password = loginForm.querySelector('input[placeholder="Password"]').value;
    
    // Clear any previous error messages
    loginErrorMsg.textContent = '';
    
    // Validate required fields
    if (!email || !password) {
        loginErrorMsg.textContent = 'Please fill in all fields';
        return;
    }
    
    // Attempt to find user with matching credentials
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => (u.email === email));
    
    // Check if user exists and password matches
    if (user && user.password === password) {
        // Successful login - store user in localStorage
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        // Show success message
        loginErrorMsg.textContent = 'Login successful!';
        loginErrorMsg.style.color = 'green';
        
        // Update header immediately with user info
        updateHeaderLoginStatus();
        
        // Redirect to homepage after short delay
        setTimeout(() => {
            window.location.href = 'homepage.html';
        }, 1000);
    } else {
        // Invalid credentials
        loginErrorMsg.textContent = 'Invalid email or password';
    }
}

// Validates registration form input and creates new user account
function validateRegistrationForm(e) {
    e.preventDefault(); // Prevent form submission
    
    // Get form field values
    const firstname = registerForm.querySelector('input[placeholder="Firstname"]').value;
    const lastname = registerForm.querySelector('input[placeholder="Lastname"]').value;
    const email = registerForm.querySelector('input[placeholder="Email"]').value;
    const password = registerForm.querySelector('input[placeholder="Password"]').value;
    const termsAccepted = registerForm.querySelector('#terms-check').checked;
    
    // Clear any previous error messages
    registerErrorMsg.textContent = '';
    
    // Validate required fields
    if (!firstname || !lastname || !email || !password) {
        registerErrorMsg.textContent = 'Please fill in all fields';
        return;
    }
    
    // Validate email format
    if (!isValidEmail(email)) {
        registerErrorMsg.textContent = 'Please enter a valid email address';
        return;
    }
    
    // Validate password strength
    if (!isStrongPassword(password)) {
        registerErrorMsg.textContent = 'Password must be at least 8 characters long';
        return;
    }

    // Validate terms acceptance
    if (!termsAccepted) {
        registerErrorMsg.textContent = 'You must accept the Terms & Conditions to register';
        return;
    }
    
    // Check if email is already registered
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.some(user => user.email === email)) {
        registerErrorMsg.textContent = 'Email already registered';
        return;
    }
    
    // Create and save new user
    const newUser = { firstname, lastname, email, password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Show success message
    registerErrorMsg.textContent = 'Registration successful!';
    registerErrorMsg.style.color = 'green';
    
    // Switch to login form after short delay
    setTimeout(() => {
        login(); // Switch to login form
        alert('Registration successful! Please login with your credentials.');
    }, 1000);
}

// ===============================================
// SHOPPING CART FUNCTIONS
// ===============================================

// Updates the cart item count in the header
function updateCartCount() {
    // Get cart from localStorage
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Calculate total number of items (sum of quantities)
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Update the cart count display in header
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

// ===============================================
// INITIALIZATION
// ===============================================

// Initialize the page when DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    initForms();           // Set up form validation
    updateCartCount();     // Update cart badge count
    updateHeaderLoginStatus(); // Update header based on login status
});