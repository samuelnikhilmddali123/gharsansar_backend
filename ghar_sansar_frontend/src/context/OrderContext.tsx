import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  selectedSize?: string;
  selectedColor?: string;
  isReturnGift?: boolean;
}

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod: string;
  paymentId?: string;
  trackingNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface OrderContextType {
  orders: Order[];
  loading: boolean;
  createOrder: (orderData: Partial<Order>) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  updatePaymentStatus: (orderId: string, paymentStatus: 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded') => Promise<void>;
  getOrderById: (orderId: string) => Order | undefined;
  getUserOrders: (email: string) => Order[];
  fetchUserOrders: () => Promise<void>;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used within OrderProvider');
  return context;
};

const BACKEND_URL = import.meta.env.VITE_AWS_API_URL || "/api";

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    const userId = getUserId();
    const headers: Record<string, string> = {
      "user-id": userId,
      "Content-Type": "application/json"
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  };

  const getUserId = (): string => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        return u.id || u.email || "guest";
      } catch (e) {
        return "guest";
      }
    }
    return "guest";
  };

  const fetchUserOrders = async () => {
    const userId = getUserId();
    const token = localStorage.getItem("token");

    // Do not call server for guest users without token
    if (!token || userId === "guest") {
      setOrders([]);
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(`${BACKEND_URL}/v1/orders`, {
        headers: getAuthHeaders()
      });
      setOrders(res.data?.orders || res.data || []);
    } catch (error: any) {
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        setOrders([]);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      } else {
        console.warn("Could not fetch user orders:", error?.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch orders on mount and on auth change
  useEffect(() => {
    fetchUserOrders();

    const handleLogin = () => {
      fetchUserOrders();
    };

    const handleLogout = () => {
      setOrders([]);
    };

    window.addEventListener("auth_login", handleLogin);
    window.addEventListener("auth_logout", handleLogout);

    return () => {
      window.removeEventListener("auth_login", handleLogin);
      window.removeEventListener("auth_logout", handleLogout);
    };
  }, []);

  const createOrder = async (orderData: Partial<Order>): Promise<Order | null> => {
    const userId = getUserId();
    setLoading(true);
    try {
      const payload = {
        customer: orderData.customer!,
        items: orderData.items!,
        subtotal: orderData.subtotal || 0,
        shipping: orderData.shipping || 0,
        tax: orderData.tax || 0,
        total: orderData.total || 0,
        paymentStatus: orderData.paymentStatus || 'unpaid',
        paymentId: orderData.paymentId || '',
        paymentMethod: orderData.paymentMethod || 'whatsapp'
      };

      const res = await axios.post(`${BACKEND_URL}/v1/orders`, payload, {
        headers: getAuthHeaders()
      });

      if (res.data.success && res.data.order) {
        const order = res.data.order;
        setOrders(prev => [...prev, order]);
        return order;
      }
      return null;
    } catch (error) {
      console.error('Order creation error:', error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setLoading(true);
    try {
      setOrders(prev => 
        prev.map(order => 
          order.id === orderId 
            ? { ...order, status, updatedAt: new Date().toISOString() }
            : order
        )
      );
    } catch (error) {
      console.error('Order update error:', error);
    } finally {
      setLoading(false);
    }
  };

  const updatePaymentStatus = async (orderId: string, paymentStatus: 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded') => {
    try {
      await axios.patch(`${BACKEND_URL}/v1/orders/${orderId}/status`, { paymentStatus }, {
        headers: getAuthHeaders()
      });
      setOrders(prev =>
        prev.map(order =>
          order.id === orderId
            ? { ...order, paymentStatus, updatedAt: new Date().toISOString() }
            : order
        )
      );
    } catch (error) {
      console.error('Payment status update error:', error);
    }
  };

  const getOrderById = (orderId: string): Order | undefined => {
    return orders.find(order => order.id === orderId);
  };

  const getUserOrders = (email: string): Order[] => {
    return orders.filter(order => order.customer.email === email);
  };

  return (
    <OrderContext.Provider value={{ 
      orders, 
      loading, 
      createOrder, 
      updateOrderStatus, 
      updatePaymentStatus,
      getOrderById,
      getUserOrders,
      fetchUserOrders
    }}>
      {children}
    </OrderContext.Provider>
  );
};

