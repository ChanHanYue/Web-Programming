// User Profile Management System for MANGALAH Comic Website

// Execute code when DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // ===============================================
    // AUTHENTICATION CHECK
    // ===============================================
    
    // Check if user is logged in by looking for user data in localStorage
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        // Redirect to login page if not logged in (security measure)
        // This creates a simple authentication barrier requiring login
        window.location.href = 'signup.html';
        return;
    }
    
    // ===============================================
    // DOM ELEMENT REFERENCES
    // ===============================================
    
    // Get references to important DOM elements for manipulation
    const profileForm = document.getElementById('profile-form');
    const profileMessage = document.getElementById('profile-message');
    const cancelBtn = document.querySelector('.cancel-btn');
    const avatarUpload = document.getElementById('avatar-upload');
    const profileImage = document.getElementById('profile-image');
    
    // ===============================================
    // POPULATE USER INTERFACE
    // ===============================================
    
    // Display user's name and email in the sidebar
    document.getElementById('profile-name').textContent = `${currentUser.firstname} ${currentUser.lastname}`;
    document.getElementById('profile-email').textContent = currentUser.email;
    
    // Fill form fields with existing user data
    document.getElementById('firstname').value = currentUser.firstname || '';
    document.getElementById('lastname').value = currentUser.lastname || '';
    document.getElementById('email').value = currentUser.email || '';
    document.getElementById('phone').value = currentUser.phone || '';
    document.getElementById('addressLine1').value = currentUser.addressLine1 || '';
    document.getElementById('addressLine2').value = currentUser.addressLine2 || '';
    
    // Set profile image if user has previously uploaded one
    if (currentUser.profileImage) {
        profileImage.src = currentUser.profileImage;
    }
    
    // ===============================================
    // FORM SUBMISSION HANDLER
    // ===============================================
    
    // Handle profile form submission (save button)
    profileForm.addEventListener('submit', function(e) {
        e.preventDefault(); // Prevent default form submission
        
        // Collect form values into an object for easier handling
        const formData = {
            firstname: document.getElementById('firstname').value.trim(),
            lastname: document.getElementById('lastname').value.trim(),
            email: currentUser.email, // Email used as unique identifier
            phone: document.getElementById('phone').value.trim(),
            addressLine1: document.getElementById('addressLine1').value.trim(),
            addressLine2: document.getElementById('addressLine2').value.trim(),
            profileImage: currentUser.profileImage,
            password: currentUser.password
        };
        
        // Extract password fields for separate validation
        const currentPassword = document.getElementById('current-password').value;
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        // ===============================================
        // FORM VALIDATION
        // ===============================================
        // Check required fields (first and last name)
        if (!formData.firstname || !formData.lastname) {
            showMessage('First name and last name are required', 'error');
            return;
        }
        
        // Validate address line 1 (required)
        if (!formData.addressLine1) {
            showMessage('Address Line 1 is required for delivery', 'error');
            return;
        }
        
        // ===============================================
        // PASSWORD CHANGE LOGIC
        // ===============================================
        
        // process password change if any password field is filled
        if (currentPassword || newPassword || confirmPassword) {         
            // Step 1: Verify current password matches stored password
            if (currentPassword !== currentUser.password) {
                showMessage('Current password is incorrect', 'error');
                return;
            }
            
            // Step 2: Validate new password strength (minimum 8 characters)
            if (newPassword.length < 8) {
                showMessage('New password must be at least 8 characters long', 'error');
                return;
            }
            
            // Step 3: Ensure new password and confirmation match
            if (newPassword !== confirmPassword) {
                showMessage('New passwords do not match', 'error');
                return;
            }
            
            // If all validations pass, update password in the form data
            formData.password = newPassword;
        }
        
        // ===============================================
        // SAVE UPDATED USER DATA
        // ===============================================
        
        // Update user data in localStorage using helper function
        updateUserData(formData);
        
        // Update shipping address in any existing orders
        updateOrdersShippingAddress(currentUser.email, formData.addressLine1);
        
        // Clear password fields for security
        document.getElementById('current-password').value = '';
        document.getElementById('new-password').value = '';
        document.getElementById('confirm-password').value = '';
        
        // Show success message to provide user feedback
        showMessage('Profile updated successfully!', 'success');
    });
    
    // ===============================================
    // CANCEL BUTTON HANDLER
    // ===============================================
    
    // Reset form to original values when cancel button is clicked
    cancelBtn.addEventListener('click', function() {
        // Reset form fields to current user data
        document.getElementById('firstname').value = currentUser.firstname || '';
        document.getElementById('lastname').value = currentUser.lastname || '';
        document.getElementById('phone').value = currentUser.phone || '';
        document.getElementById('addressLine1').value = currentUser.addressLine1 || '';
        document.getElementById('addressLine2').value = currentUser.addressLine2 || '';
        
        // Clear all password fields
        document.getElementById('current-password').value = '';
        document.getElementById('new-password').value = '';
        document.getElementById('confirm-password').value = '';
        
        // Hide any displayed messages
        profileMessage.className = 'message-container';
        profileMessage.style.display = 'none';
    });
    
    // ===============================================
    // PROFILE IMAGE UPLOAD HANDLER
    // ===============================================
    
    // Handle profile image upload via file input
    avatarUpload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            // Create a FileReader instance to read the image file asynchronously
            const reader = new FileReader();
            
            // Set up an event handler for when file reading is complete
            reader.onload = function(event) {
                // The result property contains the data URL
                const imageDataUrl = event.target.result;
                
                // Update image preview on the page
                profileImage.src = imageDataUrl;
                
                // Store image data in current user object
                currentUser.profileImage = imageDataUrl;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                // Update image in users array
                updateUserData({ profileImage: imageDataUrl });
            };
            
            // Start reading the file as a data URL
            reader.readAsDataURL(file);
        }
    });
    
    // ===============================================
    // HELPER FUNCTIONS
    // ===============================================
    
    // Shows a message to the user (success or error)
    function showMessage(message, type) {
        // Update message element
        profileMessage.textContent = message;
        profileMessage.className = 'message-container';
        profileMessage.classList.add(`${type}-message`);
        profileMessage.style.display = 'block';
        
        // Scroll to message to ensure user sees it
        profileMessage.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Updates user data in both currentUser and users array in localStorage
    function updateUserData(formData) {
        // Merge existing user data with new form data
        const updatedUser = {...currentUser, ...formData};
        
        // Update current session user
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        
        // Update user in the users array
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Find the index of the current user in the users array
        const userIndex = users.findIndex(user => user.email === currentUser.email);
        
        if (userIndex !== -1) {
            // Replace the user object at the found index
            users[userIndex] = updatedUser;
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Update displayed name in profile immediately
        document.getElementById('profile-name').textContent = `${updatedUser.firstname} ${updatedUser.lastname}`;
    }
    
    // Updates shipping address in all orders belonging to this user
    function updateOrdersShippingAddress(userEmail, newAddress) {
        // Get all orders from localStorage
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        let updated = false;
        
        // Map through orders and update shipping address for matching user
        const updatedOrders = orders.map(order => {
            if (order.userId === userEmail) {
                updated = true;
                // Create a new order object with updated shipping address
                return {
                    ...order,
                    shippingAddress: newAddress
                };
            }
            return order; // Return unchanged for orders
        });
        
        // Only update localStorage if changes were made
        if (updated) {
            localStorage.setItem('orders', JSON.stringify(updatedOrders));
            console.log('Updated shipping address in existing orders');
        }
    }
    // ===============================================
    // CART FUNCTIONS
    // ===============================================
    function updateCartCount() {
        // Get cart from localStorage
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        // Calculate total number of items
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        // Update cart count display in header
        const cartCountElement = document.querySelector('.cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
        }
    }

    // Update cart count in header
    updateCartCount();
});