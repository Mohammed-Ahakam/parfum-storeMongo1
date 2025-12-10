const API_URL = 'http://127.0.0.1:5000';

async function fetchProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }
        const data = await response.json();
        return data.map(p => ({
            ...p,
            id: p.id || p._id // Fallback to MongoDB _id if id is missing
        })).filter(p => p.category && p.name && p.price); // Filter out incomplete products to prevent crashes
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}
