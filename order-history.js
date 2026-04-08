// Order History Management for MANGALAH Comic Website

document.addEventListener('DOMContentLoaded', function() {
    // ===============================================
    // AUTHENTICATION CHECK
    // ===============================================
    // Verify user authentication status before allowing access to order history
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        //Redirect unauthorized users to login page
        window.location.href = 'signup.html';
        return;
    }
    
    // ===============================================
    // DOM ELEMENT REFERENCES
    // ===============================================
    
    // Profile elements in sidebar
    const profileImage = document.getElementById('profile-image');
    const profileName = document.getElementById('profile-name');
    const profileEmail = document.getElementById('profile-email');
    
    // Order display containers
    const noOrdersDiv = document.getElementById('no-orders');
    const ordersListDiv = document.getElementById('orders-list');
    
    // Modal dialog containers
    const orderModal = document.getElementById('order-modal');
    const trackingModal = document.getElementById('tracking-modal');

    // ===============================================
    // POPULATE USER PROFILE
    // ===============================================
    // Display user information in the profile sidebar
    profileName.textContent = `${currentUser.firstname} ${currentUser.lastname}`;
    profileEmail.textContent = currentUser.email;
    
    // Set profile image if available
    if (currentUser.profileImage) {
        profileImage.src = currentUser.profileImage;
    }
    
    // ===============================================
    // USER DATA MANAGEMENT
    // ===============================================
    // Extract customer information from order or user data
    function getCustomerInfo(orderDetails) {
        const currentUser = JSON.parse(localStorage.getItem('currentUser')) || {};
        let address;
        if (currentUser.addressLine1) {
            address = currentUser.addressLine2 
                ? `${currentUser.addressLine1}\n${currentUser.addressLine2}` 
                : currentUser.addressLine1;
        }
        // Return a complete customer info object with fallbacks for missing fields
        return {
            name: `${currentUser.firstname || ''} ${currentUser.lastname || ''}`.trim(),
            email: currentUser.email || orderDetails.customerEmail || 'Not available',
            phone: currentUser.phone || 'Not available',
            address: address
        };
    }
    
    // ===============================================
    // LOAD AND DISPLAY ORDERS
    // ===============================================
    // Load orders from localStorage and initialize the display
    function loadOrders() {
        // Get order data from localStorage
        const storedOrderDetails = localStorage.getItem('orderDetails');
        
        // Handle the case of no orders
        if (!storedOrderDetails) {
            showNoOrders();
            return;
        }
        
        // Parse the stored order
        const order = JSON.parse(storedOrderDetails);
        
        // Convert single order to array for consistent processing
        const orders = [order];
        displayOrders(orders);
    }
    
    // Display "no orders" message when user hasn't placed any orders
    function showNoOrders() {
        noOrdersDiv.style.display = 'block';
        ordersListDiv.style.display = 'none';
    }
    
    // Display order cards for each order
    function displayOrders(orders) {
        // Show orders list, hide empty state
        noOrdersDiv.style.display = 'none';
        ordersListDiv.style.display = 'block';
        
        // Clear previous content
        ordersListDiv.innerHTML = '';
        
        // Create HTML for each order
        orders.forEach(order => {
            // Create a card for this order
            const orderCard = document.createElement('div');
            orderCard.className = 'order-card';
            
            // Determine order status based on time since order
            const orderStatus = determineOrderStatus(order.orderDate);
            
            // Format date for readable display
            const formattedDate = formatOrderDate(order.orderDate);
            
            // Calculate order total with fallback for older order format
            const orderTotal = parseFloat(order.summary.total) || 0;
            
            // Build complete HTML for the order card using template literals
            orderCard.innerHTML = `
                <div class="order-header">
                    <div>
                        <div class="order-date">${formattedDate}</div>
                        <div class="order-number">Order #${order.orderId}</div>
                    </div>
                    <div>
                        <span class="order-status status-${orderStatus.toLowerCase()}">${orderStatus}</span>
                        <span class="payment-method">${formatPaymentMethod(order.paymentMethod)}</span>
                    </div>
                </div>
                <div class="order-content">
                    <div class="order-items">
                        ${buildOrderItemsHTML(order.items)}
                    </div>
                    <div class="order-summary">
                        <div class="order-total">
                            <span class="label">Total:</span>RM${orderTotal.toFixed(2)}
                        </div>
                        <div class="order-actions">
                            <button class="order-btn btn-track" data-order-id="${order.orderId}">
                                <i class="fas fa-truck"></i> <span>Track Order</span>
                            </button>
                            <button class="order-btn btn-details" data-order-id="${order.orderId}">
                                <i class="fas fa-info-circle"></i> <span>Details</span>
                            </button>
                            <button class="order-btn btn-invoice" data-order-id="${order.orderId}">
                                <i class="fas fa-file-invoice"></i> <span>Invoice</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
            
            // Add the populated card to the orders list
            ordersListDiv.appendChild(orderCard);
        });
        
        // Set up event listeners for the newly created buttons
        setupButtonListeners();
    }
    
    // Determine order status based on days since order placement
    function determineOrderStatus(orderDate) {
        if (!orderDate) return 'Processing'; // Default for missing date
        
        // Calculate days passed since order was placed
        const orderTime = new Date(orderDate).getTime();
        const now = new Date().getTime();
        const daysPassed = (now - orderTime) / (1000 * 60 * 60 * 24);
        
        // Determine status based on elapsed time
        if (daysPassed > 7) return 'Delivered';   // After 7 days
        if (daysPassed > 2) return 'Shipped';     // After 2 days
        return 'Processing';                      // Initial status
    }
    
    // Format order date into human-readable string
    function formatOrderDate(dateStr) {
        if (!dateStr) return 'Unknown date'; // Fallback for missing date
        
        const date = new Date(dateStr);
        // Format: "APR DD, YYYY, HH:MM AM/PM"
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    // Convert payment method codes to user-friendly display names
    function formatPaymentMethod(method) {
        // Map of internal codes to display names
        const methodMap = {
            'card': 'Credit Card',
            'grabpay': 'GrabPay',
            'tng': 'Touch n Go'
        };
        
        // Return mapped name or the original if not found
        return methodMap[method] || method;
    }
    
    // Build HTML for order item thumbnails
    function buildOrderItemsHTML(items) {
        if (!items || items.length === 0) {
            return '<p>No items found</p>';
        }
        
        // Map each item to its HTML representation and join
        return items.map(item => {
            return `
                <div class="order-item">
                    <img src="${item.image}" alt="${item.title}">
                    <span class="item-count">${item.quantity}</span>
                </div>
            `;
        }).join('');
    }

    // Support contact function
    function contactSupport() {
        alert('Contact our support team at support@mangalah.com or call +6012-3456789');
    }

    // Print the current page
    function printTracking() {
        window.print();
    }

    // Make functions accessible from HTML via window object
    window.contactSupport = contactSupport;
    window.printTracking = printTracking;

    // ===============================================
    // EVENT LISTENERS
    // ===============================================
    
    // Set up click event listeners for all action buttons
    function setupButtonListeners() {
        // Track Order buttons - opens tracking modal
        document.querySelectorAll('.btn-track').forEach(btn => {
            btn.addEventListener('click', function() {
                const orderId = this.getAttribute('data-order-id');
                openTrackingModal(orderId);
            });
        });
        
        // Order Details buttons - opens details modal
        document.querySelectorAll('.btn-details').forEach(btn => {
            btn.addEventListener('click', function() {
                const orderId = this.getAttribute('data-order-id');
                openOrderDetailsModal(orderId);
            });
        });
        
        // Invoice buttons - generates and downloads PDF
        document.querySelectorAll('.btn-invoice').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault(); // Prevent default button behavior
                const orderId = this.getAttribute('data-order-id');
                downloadInvoicePDF(orderId);
            });
        });
    }
    
    // Close modal when clicking the X button
    document.querySelectorAll('.close-modal, .tracking-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            orderModal.style.display = 'none';
            trackingModal.style.display = 'none';
        });
    });
    
    // Close modal when clicking outside the modal content
    window.addEventListener('click', function(event) {
        if (event.target === orderModal) {
            orderModal.style.display = 'none';
        }
        if (event.target === trackingModal) {
            trackingModal.style.display = 'none';
        }
    });
    
    // ===============================================
    // MODAL FUNCTIONS
    // ===============================================
    
    // Open order details modal with comprehensive order information
    function openOrderDetailsModal(orderId) {
        // Get order details from localStorage
        const orderDetails = JSON.parse(localStorage.getItem('orderDetails'));
        
        // Verify order exists and matches requested ID
        if (!orderDetails || orderDetails.orderId !== orderId) {
            alert('Order details not found.');
            return;
        }
        
        // Build HTML for order details modal
        const detailsContent = document.getElementById('order-details-content');
        detailsContent.innerHTML = `
            <h2>Order Details <span class="order-id">#${orderDetails.orderId}</span></h2>
            
            <div class="order-info-section">
                <div class="order-info-row">
                    <div class="order-info-col">
                        <h3>Order Information</h3>
                        <p><strong>Order Date:</strong> ${formatOrderDate(orderDetails.orderDate)}</p>
                        <p><strong>Payment Method:</strong> ${formatPaymentMethod(orderDetails.paymentMethod)}</p>
                        <p><strong>Order Status:</strong> <span class="status-badge status-${determineOrderStatus(orderDetails.orderDate).toLowerCase()}">${determineOrderStatus(orderDetails.orderDate)}</span></p>
                    </div>
                    <div class="order-info-col">
                        <h3>Shipping Address</h3>
                        <p>${formatShippingAddress(orderDetails)}</p>
                    </div>
                </div>
            </div>
            
            <h3>Order Items</h3>
            <div class="order-items-table">
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Price</th>
                            <th>Quantity</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${buildOrderItemsTable(orderDetails.items)}
                    </tbody>
                </table>
            </div>
            
            <div class="order-summary-section">
                <div class="order-summary-row">
                    <span>Subtotal:</span>
                    <span>RM${parseFloat(orderDetails.summary.subtotal).toFixed(2)}</span>
                </div>
                <div class="order-summary-row">
                    <span>Shipping:</span>
                    <span>RM${parseFloat(orderDetails.summary.shipping).toFixed(2)}</span>
                </div>
                ${parseFloat(orderDetails.summary.discount) > 0 ? 
                    `<div class="order-summary-row discount">
                        <span>Discount:</span>
                        <span>-RM${parseFloat(orderDetails.summary.discount).toFixed(2)}</span>
                    </div>` : ''
                }
                <div class="order-summary-row total">
                    <span>Total:</span>
                    <span>RM${parseFloat(orderDetails.summary.total).toFixed(2)}</span>
                </div>
            </div>
        `;
        
        // Add custom styling for the modal content
        detailsContent.innerHTML += `
            <style>
                #order-details-content {
                    padding: 30px;
                }
                #order-details-content h2 {
                    margin-top: 0;
                    border-bottom: 1px solid #eee;
                    padding-bottom: 10px;
                    margin-bottom: 20px;
                    color: var(--secondary);
                }
                .order-id {
                    color: var(--primary);
                    font-size: 0.9em;
                }
                .order-info-section {
                    margin-bottom: 30px;
                }
                .order-info-row {
                    display: flex;
                    gap: 30px;
                }
                .order-info-col {
                    flex: 1;
                }
                .order-info-col h3 {
                    margin-top: 0;
                    font-size: 1.1rem;
                    margin-bottom: 10px;
                    color: var(--secondary);
                }
                .status-badge {
                    display: inline-block;
                    padding: 3px 8px;
                    border-radius: 4px;
                    font-size: 0.8rem;
                    font-weight: 600;
                }
                .order-items-table {
                    margin-bottom: 30px;
                    overflow-x: auto;
                }
                .order-items-table table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .order-items-table th {
                    text-align: left;
                    padding: 10px;
                    border-bottom: 2px solid #eee;
                    color: var(--secondary);
                }
                .order-items-table td {
                    padding: 12px 10px;
                    border-bottom: 1px solid #eee;
                }
                .order-items-table .product-cell {
                    display: flex;
                    align-items: center;
                }
                .order-items-table .product-image {
                    width: 50px;
                    height: 70px;
                    margin-right: 15px;
                    object-fit: cover;
                    border-radius: 4px;
                }
                .order-summary-section {
                    width: 100%;
                    max-width: 400px;
                    margin-left: auto;
                }
                .order-summary-row {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 8px;
                    padding-bottom: 8px;
                    border-bottom: 1px solid #f5f5f5;
                }
                .order-summary-row.total {
                    font-weight: bold;
                    font-size: 1.1rem;
                    border-top: 2px solid #eee;
                    border-bottom: none;
                    padding-top: 8px;
                    margin-top: 8px;
                }
                .order-summary-row.discount {
                    color: var(--primary);
                }
                
                @media (max-width: 768px) {
                    .order-info-row {
                        flex-direction: column;
                        gap: 20px;
                    }
                }
            </style>
        `;
        
        // Display the modal
        orderModal.style.display = 'flex';
    }
    
    // Build HTML table rows for order items
    function buildOrderItemsTable(items) {
        if (!items || items.length === 0) {
            return '<tr><td colspan="4">No items found</td></tr>';
        }
        
        // Map each item to its table row and join the results
        return items.map(item => {
            const itemTotal = item.price * item.quantity;
            return `
                <tr>
                    <td class="product-cell">
                        <img src="${item.image}" alt="${item.title}" class="product-image">
                        <div>
                            <div>${item.title}</div>
                        </div>
                    </td>
                    <td>RM${item.price.toFixed(2)}</td>
                    <td>${item.quantity}</td>
                    <td>RM${itemTotal.toFixed(2)}</td>
                </tr>
            `;
        }).join('');
    }
    
    // Format shipping address for display
    function formatShippingAddress(orderDetails) {
        // Get customer info
        const customerInfo = getCustomerInfo(orderDetails);
        
        // Build address HTML with line breaks
        return `
            ${customerInfo.name || 'No name provided'}<br>
            ${customerInfo.address?.replace(/\n/g, '<br>') || 'No address provided'}<br>
            ${customerInfo.email}<br>
            ${customerInfo.phone || 'No phone provided'}
        `;
    }
    
    // Open order tracking modal with visual timeline
    function openTrackingModal(orderId) {
        // Get order details from localStorage
        const orderDetails = JSON.parse(localStorage.getItem('orderDetails'));
        
        // Verify order exists and matches requested ID
        if (!orderDetails || orderDetails.orderId !== orderId) {
            alert('Order details not found.');
            return;
        }
        
        // Get the tracking content container
        const trackingContent = document.querySelector('.tracking-content');
        
        // Get the actual order date or use current date as fallback
        const orderDate = orderDetails.orderDate ? new Date(orderDetails.orderDate) : new Date();
        
        // Format the order date for display in a shorter format
        const formattedOrderDate = orderDate.toLocaleDateString('en-MY', { 
            day: 'numeric', 
            month: 'short', 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        // Calculate order progress percentage
        const progress = calculateOrderProgress(orderDate);
        
        // Build tracking HTML with visual timeline
        trackingContent.innerHTML = `
            <div class="tracking-header">
                <h2><i class="fas fa-shipping-fast"></i> Track Your Order</h2>
                <div class="order-number">Order #${orderId}</div>
            </div>
            
            <div class="tracking-progress">
                <div class="progress-bar">
                    <div class="progress-fill" id="progressFill" style="width: ${progress}%"></div>
                </div>
                
            <div class="progress-steps">
                <div class="step completed">
                    <div class="step-icon"><i class="fas fa-check"></i></div>
                    <div class="step-label">Order Placed</div>
                    <div class="step-date">${formattedOrderDate}</div>
                </div>
                
                <div class="step completed">
                    <div class="step-icon"><i class="fas fa-check"></i></div>
                    <div class="step-label">Processing</div>
                    <div class="step-date">${formattedOrderDate}</div>
                </div>
                    
                    <div class="step ${getStepClass(2)}">
                        <div class="step-icon">${getStepIcon(2)}</div>
                        <div class="step-label">Shipping</div>
                        <div class="step-date">${getStepDate(2)}</div>
                    </div>
                    
                    <div class="step ${getStepClass(3)}">
                        <div class="step-icon">${getStepIcon(3)}</div>
                        <div class="step-label">In Transit</div>
                        <div class="step-date">${getStepDate(3)}</div>
                    </div>
                    
                    <div class="step ${getStepClass(4)}">
                        <div class="step-icon">${getStepIcon(4)}</div>
                        <div class="step-label">Out for Delivery</div>
                        <div class="step-date">${getStepDate(4)}</div>
                    </div>
                    
                    <div class="step ${getStepClass(5)}">
                        <div class="step-icon">${getStepIcon(5)}</div>
                        <div class="step-label">Delivered</div>
                        <div class="step-date">${getStepDate(5)}</div>
                    </div>
                </div>
            </div>
            
            <div class="tracking-details">
                <div class="detail-card">
                    <h3><i class="fas fa-box-open"></i> Package Details</h3>
                    <div class="detail-row">
                        <span>Items:</span>
                        <span>${orderDetails.items.length} manga</span>
                    </div>
                    <div class="detail-row">
                        <span>Dimensions:</span>
                        <span>22 × 15 × 5 cm</span>
                    </div>
                </div>
                
                <div class="detail-card">
                    <h3><i class="fas fa-map-marker-alt"></i> Shipping Details</h3>
                    <div class="shipping-address">
                        ${formatShippingAddress(orderDetails)}
                    </div>
                    
                    <div class="courier-info">
                        <div class="courier-logo">
                            <img src="image/gdex.jpg" alt="GDEX Express" onerror="this.src='https://via.placeholder.com/80x30?text=GDEX'">
                        </div>
                        <div class="courier-text">
                            <div>Shipped via GDEX Express</div>
                            <div>Tracking: GDX${orderId.replace('MGL-', '').replace('-', '')}</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="tracking-actions">
                <button class="btn" onclick="contactSupport()" style= "font-size: 0.6rem;">
                    <i class="fas fa-headset"></i> Contact Support
                </button>
                <button class="btn btn-primary" onclick="printTracking()" style= "font-size: 0.6rem;>
                    <i class="fas fa-print"></i> Print Details
                </button>
            </div>
        `;
        
        // Display the tracking modal
        trackingModal.style.display = 'flex';
        
        // Animate progress bar with small delay
        setTimeout(() => {
            const progressFill = document.getElementById('progressFill');
            if (progressFill) {
                progressFill.style.width = `${progress}%`;
            }
        }, 100);
    }
    
    // Calculate order progress percentage based on days since order
    function calculateOrderProgress(orderDate) {
        // Calculate days since order was placed
        const daysSinceOrder = Math.floor((new Date() - orderDate) / (1000 * 60 * 60 * 24));
        
        // Map days to progress percentage with thresholds
        if (daysSinceOrder > 7) return 100;  // Delivered after 7 days
        if (daysSinceOrder > 5) return 80;   // Out for delivery after 5 days
        if (daysSinceOrder > 3) return 60;   // In transit after 3 days
        if (daysSinceOrder > 1) return 40;   // Processing after 1 day
        return 20;                           // Order placed (minimum 20%)
    }
    
    // Determine CSS class for tracking step based on progress
    function getStepClass(step) {
        // First two steps (Order Placed and Processing) should always be completed
        if (step <= 1) return 'completed';
        
        // For other steps, get overall progress percentage
        const progress = calculateOrderProgress(new Date(getOrderDate()));
        
        // Determine step state based on current progress
        if (progress >= step * 20) return 'completed'; // Step is done
        if (progress >= (step - 1) * 20) return 'active'; // Step in progress
        return ''; // Step not yet reached
    }
    
    // Get appropriate icon for tracking step based on its state
    function getStepIcon(step) {
        const stepClass = getStepClass(step);
        if (stepClass === 'completed') return '<i class="fas fa-check"></i>'; // Completed step
        if (stepClass === 'active') return '<i class="fas fa-spinner fa-pulse"></i>'; // Active step
        return '<i class="far fa-clock"></i>'; // Future step
    }
    
    // Get display date for tracking step
    function getStepDate(step) {
        // Get order date as base for calculations
        const orderDate = new Date(getOrderDate());
        const daysToAdd = step - 1;
        
        // If step not reached, show 'Pending'
        if (getStepClass(step) === '') return 'Pending';
        // If step in progress, show 'In progress'
        if (getStepClass(step) === 'active') return 'In progress';
        
        // Calculate simulated date for completed steps
        const date = new Date(orderDate);
        date.setDate(date.getDate() + daysToAdd);
        
        // Set specific times for different delivery phases
        switch(step) {
            case 3: // In Transit
                date.setHours(10, 0); // 10:00 AM
                break;
            case 4: // Out for Delivery
                date.setHours(14, 30); // 2:30 PM
                break;
            case 5: // Delivered
                date.setHours(17, 45); // 5:45 PM
                break;
            default: // Order Placed/Processing
                // Keep original time
                break;
        }
        
        // Format date for display with locale-aware formatting
        return date.toLocaleDateString('en-US', { 
            day: 'numeric', 
            month: 'short',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }
    
    // Get order date from localStorage with fallback
    function getOrderDate() {
        const orderDetails = JSON.parse(localStorage.getItem('orderDetails'));
        return orderDetails?.orderDate || new Date().toISOString();
    }
    
    // Generate and download invoice PDF
    function downloadInvoicePDF(orderId) {
        // Get order details from localStorage
        const orderDetails = JSON.parse(localStorage.getItem('orderDetails'));
        
        // Verify order exists and matches requested ID
        if (!orderDetails || orderDetails.orderId !== orderId) {
            alert('Order details not found.');
            return;
        }
        
        // Check if jsPDF library is available
        if (typeof window.jspdf === 'undefined' || !window.jspdf.jsPDF) {
            alert('PDF generation library not loaded. Redirecting to invoice page.');
            window.location.href = `confirmation.html?invoice=${orderId}`;
            return;
        }
        
        // Initialize PDF document with jsPDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Try to use custom font for branding consistency
        try {
            doc.addFont('ConcertOne-Regular.ttf', 'ConcertOne', 'normal');
            doc.setFont('ConcertOne');
        } catch (e) {
            console.log('Using default font as ConcertOne not available for PDF');
            doc.setFont('helvetica');
        }
        
        // Set PDF document metadata
        doc.setProperties({
            title: `MANGALAH Invoice ${orderDetails.orderId}`,
            subject: 'Invoice',
            author: 'MANGALAH',
            creator: 'MANGALAH Invoice System'
        });
        
        // Add header with MANGALAH logo
        doc.setFontSize(20);
        doc.setTextColor(230, 36, 41); // Brand red
        doc.text('MANGALAH', 15, 20);
        doc.setTextColor(0, 0, 0); // Reset to black
        
        // Add invoice title and metadata
        doc.setFontSize(16);
        doc.text('INVOICE', 160, 20);
        
        doc.setFontSize(10);
        const invoiceNumber = 'Invoice #: INV-' + orderDetails.orderId.replace('MGL-', '');
        doc.text(invoiceNumber, 160, 25);
        
        // Format invoice date
        const invoiceDateStr = orderDetails.orderDate 
            ? new Date(orderDetails.orderDate).toLocaleDateString('en-MY', { year: 'numeric', month: 'long', day: 'numeric' })
            : new Date().toLocaleDateString('en-MY', { year: 'numeric', month: 'long', day: 'numeric' });
        doc.text('Date: ' + invoiceDateStr, 160, 30);
        
        doc.text('Order #: ' + orderDetails.orderId, 160, 35);
        
        // Get customer information for invoice
        const customerInfo = getCustomerInfo(orderDetails);
        
        // Add sender and recipient address blocks
        doc.setFontSize(10);
        doc.text('FROM:', 15, 40);
        doc.text('MANGALAH Sdn. Bhd.', 15, 45);
        doc.text('123 Manga Street, Anime District', 15, 50);
        doc.text('50000 Kuala Lumpur, Malaysia', 15, 55);
        doc.text('+60 3-1234 5678', 15, 60);
        doc.text('support@mangalah.com', 15, 65);
        
        let yPosition = 45;
        doc.text('TO:', 120, 40);
        doc.text(customerInfo.name || 'Customer Name', 120, yPosition); 
        yPosition += 5;
        
        // Handle multi-line addresses with text wrapping
        const addressLines = doc.splitTextToSize(
            customerInfo.address || 'Address not provided', 
            70 // Max width in PDF units
        );
        
        // Add each line of the wrapped address
        addressLines.forEach(line => {
            doc.text(line, 120, yPosition);
            yPosition += 5;
        });
        
        // Add phone if available
        if (customerInfo.phone) {
            doc.text(`${customerInfo.phone}`, 120, yPosition);
            yPosition += 5;
        }
        
        // Add email
        doc.text(customerInfo.email || 'No email provided', 120, yPosition);
        yPosition += 10;
        
        // Create items table with autoTable plugin
        const tableHeaders = [['Description', 'Unit Price', 'Quantity', 'Amount']];
        
        // Prepare data for each order item
        const tableData = orderDetails.items.map(item => [
            `${item.title} (${item.format || 'Paperback'})`,
            `RM${parseFloat(item.price).toFixed(2)}`,
            item.quantity.toString(),
            `RM${(parseFloat(item.price) * item.quantity).toFixed(2)}`
        ]);
        
        // Add items table with styling
        doc.autoTable({
            head: tableHeaders,
            body: tableData,
            startY: 75,
            theme: 'grid',
            headStyles: {
                fillColor: [240, 240, 240],
                textColor: [0, 0, 0],
                fontStyle: 'bold',
                font: 'ConcertOne'
            },
            styles: {
                fontSize: 9,
                font: 'ConcertOne'
            }
        });
        
        // Add order summary below table
        const finalY = doc.lastAutoTable.finalY + 10;
        
        // Define positions for alignment
        const leftCol = 130;
        const rightCol = 180;
        
        // Add subtotal
        doc.text('Subtotal:', leftCol, finalY);
        doc.text(`RM${parseFloat(orderDetails.summary.subtotal).toFixed(2)}`, rightCol, finalY, { align: 'right' });
        
        // Add shipping cost
        const shippingValue = parseFloat(orderDetails.summary.shipping) > 0 
            ? `RM${parseFloat(orderDetails.summary.shipping).toFixed(2)}`
            : 'FREE';
        doc.text('Shipping:', leftCol, finalY + 5);
        doc.text(shippingValue, rightCol, finalY + 5, { align: 'right' });
        
        let currentY = finalY + 10;
        
        // Add discount if applicable
        const discount = parseFloat(orderDetails.summary.discount);
        if (discount > 0) {
            doc.text('Discount:', leftCol, finalY + 10);
            doc.text(`-RM${discount.toFixed(2)}`, rightCol, finalY + 10, { align: 'right' });
            currentY += 5;
        }
        
        // Add dividing line before total
        doc.line(leftCol, currentY + 2, rightCol, currentY + 2);
        
        // Add order total with emphasis
        doc.setFontSize(12);
        doc.text('Total:', leftCol, currentY + 9);
        doc.text(`RM${parseFloat(orderDetails.summary.total).toFixed(2)}`, rightCol, currentY + 9, { align: 'right' });
        
        // Add payment method and thank you message
        doc.setFontSize(10);
        currentY += 20;
        
        // Map payment method codes to display names
        const paymentMethodMap = {
            'card': 'Credit Card',
            'grabpay': 'GrabPay',
            'tng': 'Touch n Go'
        };
        const paymentMethodName = paymentMethodMap[orderDetails.paymentMethod] || orderDetails.paymentMethod || 'Credit/Debit Card';
        doc.text(`Payment Method: ${paymentMethodName}`, 15, currentY);
        
        // Add thank you message
        doc.text('Thank you for your purchase! For inquiries, please contact our customer support.', 15, currentY + 10);
        
        // Save the PDF
        doc.save(`MANGALAH-Invoice-${orderDetails.orderId}.pdf`);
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

    // ===============================================
    // PRINT & SUPPORT FUNCTIONS
    // ===============================================
    
    // Define global functions for modal buttons
    window.printTracking = function() {
        window.print();
    };
    
    window.contactSupport = function() {
        alert('Contact our support team at support@mangalah.com or call +6012-3456789');
    };
    
    window.closeTrackingModal = function() {
        trackingModal.style.display = 'none';
    };
    
    // ===============================================
    // INITIALIZATION
    // ===============================================
    
    // Load and display orders when page loads
    loadOrders();
    // Update cart count in header
    updateCartCount();
});