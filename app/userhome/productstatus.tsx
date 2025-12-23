import { useState, useEffect } from 'react';

// Define a unified interface for product requests (can be extended)
interface ProductRequest {
  _id: string;
  itemName: string;
  status: 'approved' | 'pending' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  itemCategory: 'resale' | 'scrap' | 'business' | 'ngo';
  description?: string;
  quantity?: number;
  contactInfo?: string;
  approvedByAdmin: boolean;
  approvedByScrapDealer?: boolean;
  approvedByBusiness?: boolean;
  approvedByNgo?: boolean;
  receiverName?: string;
  // Add any other fields from your product data
}

export default function ProductStatus() {
  const [userId, setUserId] = useState<string | null>(null);
  const [productRequests, setProductRequests] = useState<ProductRequest[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<ProductRequest | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    // Get user ID from localStorage or auth context
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        if (userData._id) {
          setUserId(userData._id);
        }
      } catch {
        setUserId(null);
      }
    }
  }, []);

  useEffect(() => {
    if (!userId) return;

    let intervalId: NodeJS.Timeout;

    async function fetchProductRequests() {
      try {
        const res = await fetch(`/api/products/user/${userId}`);
        if (res.ok) {
          const data = await res.json();
          setProductRequests(data);
        } else {
          setProductRequests([]);
        }
      } catch (error) {
        console.error('Failed to fetch product requests:', error);
        setProductRequests([]);
      }
    }

    fetchProductRequests();

    // Poll every 5 seconds
    intervalId = setInterval(fetchProductRequests, 5000);

    return () => clearInterval(intervalId);
  }, [userId]);

  const filteredRequests = productRequests.filter(req => activeTab === 'all' || req.status === activeTab);

  return (
    <div className="product-status-container">
      {/* Tabs */}
      <div>
        {['all', 'pending', 'approved', 'rejected'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={activeTab === tab ? 'active-tab' : ''}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* List */}
      <div>
        {filteredRequests.length === 0 ? (
          <p>No products found.</p>
        ) : (
          filteredRequests.map(product => (
            <div key={product._id} onClick={() => setSelectedProduct(product)}>
              <h3>{product.itemName}</h3>
              <p>Status: {product.status}</p>
              <p>Category: {product.itemCategory}</p>
            </div>
          ))
        )}
      </div>

      {/* Details Modal */}
      {selectedProduct && (
        <div className="modal" onClick={() => setSelectedProduct(null)}>
          <div onClick={e => e.stopPropagation()}>
            <h2>{selectedProduct.itemName}</h2>
            <p>Description: {selectedProduct.description}</p>
            <p>Quantity: {selectedProduct.quantity}</p>
            <p>Status: {selectedProduct.status}</p>
            <p>Receiver: {selectedProduct.receiverName || 'N/A'}</p>
            {/* Add more fields as needed */}
            <button onClick={() => setSelectedProduct(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}