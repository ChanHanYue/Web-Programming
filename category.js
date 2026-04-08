function loadCategoryPage(category) {
    // Get container element
    const comicsContainer = document.getElementById('comics-container');
    
    // Filter comics by category
    const filteredComics = comicDatabase.filter(comic => 
        category === 'all' || comic.categories.includes(category)
    );
    
    // Clear container
    comicsContainer.innerHTML = '';
    
    // Check if any comics were found
    if (filteredComics.length === 0) {
        comicsContainer.innerHTML = '<div class="no-results">No comics found in this category.</div>';
        return;
    }
    
    // Add comics to container
    filteredComics.forEach(comic => {
        // Create comic card
        const comicCard = document.createElement('div');
        comicCard.className = 'comic-card';
        
        // Show bestseller or new badge if applicable
        let badgeHTML = '';
        if (comic.isNew) {
            badgeHTML = '<div class="comic-badge new">NEW</div>';
        } else if (comic.isBestseller) {
            badgeHTML = '<div class="comic-badge bestseller">BESTSELLER</div>';
        }
        
        // Generate stars based on rating
        const fullStars = Math.floor(comic.rating);
        const hasHalfStar = comic.rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        let starsHTML = '';
        for (let i = 0; i < fullStars; i++) {
            starsHTML += '<i class="fas fa-star"></i>';
        }
        if (hasHalfStar) {
            starsHTML += '<i class="fas fa-star-half-alt"></i>';
        }
        for (let i = 0; i < emptyStars; i++) {
            starsHTML += '<i class="far fa-star"></i>';
        }
        
        // Generate HTML for comic card
        comicCard.innerHTML = `
            ${badgeHTML}
            <div class="comic-image">
                <a href="../${comic.link}">
                    <img src="../${comic.image}" alt="${comic.title}">
                    <div class="quick-view">QUICK VIEW</div>
                </a>
            </div>
            <div class="comic-info">
                <h3><a href="../${comic.link}">${comic.title}</a></h3>
                <p class="comic-author">By ${comic.author}</p>
                <div class="comic-categories">
                    ${comic.categories.map(cat => `<span class="tag-${cat}">${cat}</span>`).join('')}
                </div>
                <div class="comic-price">
                    <span class="current-price">RM${comic.price}</span>
                    <span class="original-price">RM${comic.originalPrice}</span>
                    <span class="discount">${comic.discount}</span>
                </div>
                <div class="comic-rating">
                    <div class="stars">${starsHTML}</div>
                    <span class="review-count">(${comic.reviewCount})</span>
                </div>
                <button class="add-to-cart-btn" data-comic-id="${comic.id}">Add to Cart</button>
            </div>
        `;
        
        // Add click event for Add to Cart button
        const addToCartBtn = comicCard.querySelector('.add-to-cart-btn');
        addToCartBtn.addEventListener('click', function() {
            addToCart(comic.id);
        });
        
        // Add to container
        comicsContainer.appendChild(comicCard);
    });
    
    // Add sorting functionality
    const sortSelect = document.getElementById('sort-select');
    sortSelect.addEventListener('change', function() {
        sortComics(this.value, category);
    });
    
    // Update page title and metadata
    document.title = `${category.charAt(0).toUpperCase() + category.slice(1)} Manga | MANGALAH`;
}

function sortComics(sortType, category) {
    // Get container and all comic cards
    const comicsContainer = document.getElementById('comics-container');
    const comicCards = Array.from(comicsContainer.children);
    
    // Get filtered comics
    const filteredComics = comicDatabase.filter(comic => 
        category === 'all' || comic.categories.includes(category)
    );
    
    // Sort comics based on selected option
    switch(sortType) {
        case 'popular':
            filteredComics.sort((a, b) => b.rating - a.rating);
            break;
        case 'newest':
            filteredComics.sort((a, b) => b.isNew - a.isNew);
            break;
        case 'price-low':
            filteredComics.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredComics.sort((a, b) => b.price - a.price);
            break;
    }
    
    // Reload comics with new sort order
    comicsContainer.innerHTML = '';
    loadCategoryPage(category);
}

// Cart functionality
function addToCart(comicId) {
    // Find comic in database
    const comic = comicDatabase.find(c => c.id === comicId);
    
    if (!comic) return;
    
    // Get current cart or initialize empty cart
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if comic already in cart
    const existingItem = cart.find(item => item.id === comicId);
    
    if (existingItem) {
        // Increase quantity
        existingItem.quantity += 1;
    } else {
        // Add new item
        cart.push({
            id: comic.id,
            title: comic.title,
            price: comic.price,
            image: comic.image,
            quantity: 1
        });
    }
    
    // Update cart
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart count display
    updateCartCount();
    
    // Show confirmation
    alert(`${comic.title} added to your cart!`);
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    let totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelector('.cart-count').textContent = totalItems;
}

// Initialize cart count on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
});