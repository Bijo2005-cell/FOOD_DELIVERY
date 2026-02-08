import React from 'react';
import './DeliveryOrders.css';

// Utility function to format status for CSS
const formatStatus = (status) => status.toLowerCase().replace(' ', '-');

// Component to show detailed order information and delivery actions
const DeliveryOrderDetails = ({ order, onUpdateStatus, onBack }) => {
  
  // Determine the next action button text based on current status
  const getNextAction = (currentStatus) => {
    switch (currentStatus) {
      case 'Confirmed':
      case 'Ready for Pickup':
        return { action: 'Pick Up Order', newStatus: 'Out for Delivery', className: 'btn-accept' };
      case 'Out for Delivery':
        return { action: 'Mark as Delivered', newStatus: 'Delivered', className: 'btn-delivered' };
      default:
        return null;
    }
  };

  const action = getNextAction(order.status);
  
  const handleAction = () => {
      if (action) {
          onUpdateStatus(order._id, action.newStatus);
      }
  };

  return (
    <div className="order-detail-view">
        <div className="detail-main-content">
            <button onClick={onBack} className="btn-back">← Back to List</button>
            <h2>Order Details: #{order._id.slice(-6)}</h2>
            <span className={`status-badge ${formatStatus(order.status)}`}>
                {order.status}
            </span>

            {/* --- Pickup & Dropoff Info --- */}
            <h3 style={{ marginTop: '20px' }}>Route Information</h3>
            <p><strong>Restaurant:</strong> {order.restaurant?.name}</p>
            <p><strong>Pickup:</strong> {order.restaurant?.address} (Coords: {order.restaurant?.location.coordinates.join(', ')})</p>
            <p><strong>Customer:</strong> {order.customer?.username}</p>
            <p><strong>Dropoff:</strong> {order.deliveryAddress?.street}, {order.deliveryAddress?.city} (Coords: {order.deliveryAddress?.coordinates.coordinates.join(', ')})</p>

            {/* --- Order Items --- */}
            <h3 style={{ marginTop: '30px' }}>Items Ordered</h3>
            <ul className="order-items-list">
                {order.items.map((item, index) => (
                    <li key={index}>
                        <span><span className="item-quantity">{item.quantity}x</span> {item.name}</span>
                        <span>${(item.quantity * item.price).toFixed(2)}</span>
                    </li>
                ))}
            </ul>

            <div className="total-amount">
                Total: ${order.totalAmount.toFixed(2)}
            </div>
        </div>

        {/* --- Sidebar (Map and Actions) --- */}
        <div className="detail-sidebar">
            <div className="map-placeholder">
                Map View (Restaurant → Dropoff)
            </div>
            
            <div className="action-panel">
                <h3>Delivery Actions</h3>
                {action ? (
                    <button 
                        onClick={handleAction} 
                        className={`btn-delivery-action ${action.className}`}
                    >
                        {action.action}
                    </button>
                ) : (
                    <p>Order is {order.status}. No further action required.</p>
                )}
            </div>
        </div>
    </div>
  );
};

export default DeliveryOrderDetails;