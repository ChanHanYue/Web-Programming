// MANGALAH Comic Website - Header Account Management

// Updates the header UI based on user login status
function updateHeaderLoginStatus() {
    // Find the account link in the header navigation using CSS selector
    const accountLink = document.querySelector('.account-link');
    
    // Exit the function if the account link isn't found on this page
    if (!accountLink) return;
    
    // Retrieve user information from browser's localStorage
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Check if user is logged in by verifying user object exists and has expected properties
    if (currentUser && currentUser.firstname) {
        // User is logged in - Create greeting and dropdown menu
        accountLink.innerHTML = `
            <span class="user-greeting">Hi, ${currentUser.firstname}</span>
            <div class="account-dropdown">
                <ul>
                    <li><a href="../profile.html">My Profile</a></li>
                    <li><a href="../order-history.html">Order History</a></li>
                    <li><a href="#" class="logout-btn">Logout</a></li>
                </ul>
            </div>
        `;
        // Add special styling class for logged-in state
        accountLink.classList.add('logged-in');
        
        // Prevent navigation when clicking the username (dropdown toggles instead)
        accountLink.href = "#"; 
        
        // Add logout functionality to the logout button in the dropdown
        const logoutBtn = accountLink.querySelector('.logout-btn');
        
        // Attach click event handler to the logout button
        logoutBtn.addEventListener('click', function(e) {
            // Prevent default link behavior (navigation to "#")
            e.preventDefault();
            
            // Prevent event bubbling to parent elements
            e.stopPropagation();
            
            // Remove user data from localStorage (effectively logging out)
            localStorage.removeItem('currentUser');
            
            // Refresh the page to update UI to logged-out state
            window.location.reload();
        });
    } else {
        // User is not logged in - Show default "Sign Up/Login" text and link
        accountLink.textContent = "Sign Up/Login";
        
        // Set the link destination to the signup/login page
        accountLink.href = "signup.html";
        
        // Remove logged-in styling class if it exists
        accountLink.classList.remove('logged-in');
    }
}

// Initialize the header state when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Update header based on login status when page loads
    updateHeaderLoginStatus();
});