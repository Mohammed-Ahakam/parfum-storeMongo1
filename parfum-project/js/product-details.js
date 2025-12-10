document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const urlId = params.get('id'); // Get as string first
    const container = document.getElementById('product-details-container');

    if (!urlId) {
        container.innerHTML = '<p>Product not found (No ID).</p>';
        return;
    }

    // Ensure products are loaded
    if (typeof products === 'undefined' || products.length === 0) {
        try {
            products = await fetchProducts();
        } catch (e) {
            console.error("Error loading products in details page:", e);
        }
    }

    // Find product - handle both string and number IDs
    // The API might return IDs as numbers (seeded) or strings (MongoDB _id)
    const product = products.find(p => p.id == urlId);

    if (!product) {
        // Debugging: Show what we looked for and what we have
        const debugInfo = {
            searchedId: urlId,
            searchedIdType: typeof urlId,
            totalProducts: products.length,
            availableIds: products.slice(0, 5).map(p => `${p.id} (${typeof p.id})`).join(', ')
        };

        container.innerHTML = `
            <div style="text-align: center; padding: 40px;">
                <h2>Product not found</h2>
                <p>We couldn't find a product with ID: <strong>${urlId}</strong></p>
                <div style="background: #333; color: #0f0; padding: 20px; margin-top: 20px; text-align: left; font-family: monospace; overflow: auto;">
                    <strong>Debug Info:</strong><br>
                    ${JSON.stringify(debugInfo, null, 2).replace(/\n/g, '<br>')}
                </div>
                <a href="index.html" class="btn btn-primary" style="margin-top: 20px; display: inline-block;">Return to Home</a>
            </div>
        `;
        return;
    }

    try {
        // Update Page Title
        document.title = `${product.name} - L'Essence`;

        // Default State
        let currentSize = '5ml';
        let currentDelivery = 'standard';
        let currentPrice = product.price;

        // Generate Description if missing
        const description = product.description ||
            `Experience the luxurious essence of ${product.name} by ${product.brand}. This exquisite ${(product.category || 'fragrance').toLowerCase()} fragrance features a harmonious blend of ${(product.notes || 'premium notes').toLowerCase()}, crafted to leave a lasting impression. Perfect for those who appreciate the finer things in life.`;

        // Render
        container.innerHTML = `
            <div class="product-image-large" style="flex: 1;">
                <img src="${product.image}" alt="${product.name}" style="width: 100%; border-radius: 8px; box-shadow: 0 10px 30px rgba(0,0,0,0.1);">
            </div>
            <div class="product-info-large" style="flex: 1;">
                <div class="product-brand" style="font-size: 1rem; margin-bottom: 10px;">${product.brand}</div>
                <h1 style="font-family: var(--font-heading); font-size: 3rem; margin-bottom: 20px;">${product.name}</h1>
                <div class="product-price-large" style="font-size: 2rem; color: var(--accent-color); font-weight: 600; margin-bottom: 30px;">
                    $${product.price.toFixed(2)}
                </div>

                <div class="product-description" style="margin-bottom: 30px; line-height: 1.8; color: var(--light-text);">
                    <h3 style="font-family: var(--font-heading); margin-bottom: 10px; color: var(--text-color);">Description</h3>
                    <p>${description}</p>
                </div>

                <!-- Options -->
                <div class="product-options-container">
                    
                    <!-- Size Selector -->
                    <div class="option-group">
                        <div class="option-title">Size</div>
                        <div class="option-selector">
                            <label class="option-btn selected">
                                <input type="radio" name="size" value="5ml" checked>
                                <span>5ml (Travel Spray)</span>
                            </label>
                            <label class="option-btn">
                                <input type="radio" name="size" value="10ml">
                                <span>10ml (Double Size)</span>
                            </label>
                        </div>
                    </div>

                    <!-- Delivery Selector -->
                    <div class="option-group">
                        <div class="option-title">Delivery Speed</div>
                        <div class="option-selector">
                            <label class="option-btn selected">
                                <input type="radio" name="delivery" value="standard" checked>
                                <span>Standard (3-5 Days) - Free</span>
                            </label>
                            <label class="option-btn">
                                <input type="radio" name="delivery" value="express">
                                <span>Express (1-2 Days) - +$5.00</span>
                            </label>
                        </div>
                    </div>

                    <button id="add-to-cart-page-btn" class="btn btn-primary btn-full add-to-cart-page-btn">
                        Add to Cart - $${product.price.toFixed(2)}
                    </button>
                </div>
            </div>
        `;

        // Logic
        const sizeInputs = document.querySelectorAll('input[name="size"]');
        const deliveryInputs = document.querySelectorAll('input[name="delivery"]');
        const priceDisplay = document.querySelector('.product-price-large');
        const btn = document.getElementById('add-to-cart-page-btn');

        function updatePrice() {
            let basePrice = product.price;

            // Size Multiplier
            if (currentSize === '10ml') {
                basePrice *= 1.8;
            }

            // Delivery Fee
            let deliveryFee = 0;
            if (currentDelivery === 'express') {
                deliveryFee = 5.00;
            }

            let finalPrice = basePrice + deliveryFee;

            priceDisplay.textContent = `$${finalPrice.toFixed(2)}`;
            btn.textContent = `Add to Cart - $${finalPrice.toFixed(2)}`;
            currentPrice = finalPrice;
        }

        function updateSelectedClass(inputs) {
            inputs.forEach(input => {
                const label = input.closest('.option-btn');
                if (input.checked) {
                    label.classList.add('selected');
                } else {
                    label.classList.remove('selected');
                }
            });
        }

        sizeInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                currentSize = e.target.value;
                updatePrice();
                updateSelectedClass(sizeInputs);
            });
        });

        deliveryInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                currentDelivery = e.target.value;
                updatePrice();
                updateSelectedClass(deliveryInputs);
            });
        });

        btn.addEventListener('click', () => {
            if (window.addToCart) {
                window.addToCart(product.id, currentSize, currentPrice, currentDelivery);
            }
        });
    } catch (error) {
        console.error("Error rendering product details:", error);
        container.innerHTML = `<p>Error rendering product details: ${error.message}</p>`;
    }
});
