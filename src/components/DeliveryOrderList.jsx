import React from 'react';
import './DeliveryOrders.css';

// Component to display a list of available orders for pickup
const DeliveryOrderList = ({ orders, onAcceptOrder }) => {
  return (
    <section className="delivery-orders-container">
      <h2>📦 Available Orders ({orders.length})</h2>
      <p>Select an order to accept and deliver.</p>
      
      {orders.length === 0 ? (
        <p className="loading">No new orders available right now.</p>
      ) : (
        <div className="delivery-orders-grid">
          {orders.map((order) => (
            <div key={order._id} className="delivery-card">
              <h3>Order ID: #{order._id.slice(-6)}</h3>
              <p><strong>Restaurant:</strong> {order.restaurant?.name}</p>
              <p><strong>Pickup Address:</strong> {order.restaurant?.address}</p>
              <p>
                <strong>Dropoff Address:</strong> {order.deliveryAddress?.street}, {order.deliveryAddress?.city}
              </p>
              <p><strong>Status:</strong> 
                <span className={`status-badge ${order.status.toLowerCase().replace(' ', '-')}`}>
                  {order.status}
                </span>
              </p>
              <p className="total-amount">Total: ${order.totalAmount.toFixed(2)}</p>

              <button 
                onClick={() => onAcceptOrder(order)} 
                className="btn-delivery-action btn-accept"
              >
                View Details & Accept
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default DeliveryOrderList;