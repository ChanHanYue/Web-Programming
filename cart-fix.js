// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Override the updateCartSummary function to fix the subtotal issue
    window.updateCartSummary = function() {
        const cart = getCart();
        
        // Calculate the actual cart total (sum of price × quantity for all items)
        let cartTotal = 0;
        cart.forEach(item => {
            cartTotal += item.price * item.quantity;
        });
        
        // Rest of calculation remains the same
        let shipping = cartTotal > 0 ? 5.00 : 0;
        let discount = 0;
        
        if (cartTotal >= 300) {
            discount = cartTotal * 0.3;
            shipping = 0;
        }
        
        const total = cartTotal + shipping - discount;
        
        // IMPORTANT FIX: Set the subtotal to match cart total
        document.querySelector('.subtotal').textContent = `RM${cartTotal.toFixed(2)}`;
        
        // Rest of the display logic remains the same
        document.querySelector('.summary-item:nth-child(2) div:last-child').textContent = 
            shipping === 0 ? 'FREE' : `RM${shipping.toFixed(2)}`;
        
        const discountElement = document.querySelector('.discount-item');
        if (discount > 0) {
            discountElement.style.display = 'flex';
            document.querySelector('.discount').textContent = `-RM${discount.toFixed(2)}`;
        } else {
            discountElement.style.display = 'none';
        }
        
        document.querySelector('.total-price').textContent = `RM${total.toFixed(2)}`;
        
        console.log('Fixed Cart Summary:', {
            cartTotal: cartTotal,
            shipping: shipping,
            discount: discount,
            total: total
        });
    };
    
    // Force an update after a short delay to ensure it overrides any previous calculations
    setTimeout(function() {
        renderCart();
        updateCartCount();
    }, 100);
});