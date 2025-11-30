import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Customer } from '../types';
import { authAPI, customersAPI } from '../services/api';

interface AuthContextType {
  user: User | null;
  customer: Customer | null;
  login: (email: string, password: string) => Promise<void>;
  devLogin: (role: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      
      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          
          // Get customer profile
          const response = await authAPI.getProfile();
          if (response.data.success && response.data.data) {
            setCustomer(response.data.data);
          }
        } catch (error) {
          console.error('Auth initialization error:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login(email, password);
      
      if (response.data.success && response.data.data) {
        const { token, user: userData } = response.data.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        
        // Get customer profile
        const profileResponse = await authAPI.getProfile();
        if (profileResponse.data.success && profileResponse.data.data) {
          setCustomer(profileResponse.data.data);
        }
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  };

  const register = async (userData: any) => {
    try {
      // Create customer using CRUD endpoint
      // Transform userData to match customer table schema
      const baseData: any = {
        Name: `${userData.first_name} ${userData.last_name}`.trim(),
        email: userData.email,
        UserName: userData.email.split('@')[0], // Use email prefix as username
        Password: userData.password,
        Contact_number: userData.phone?.trim(),
        Address: userData.address?.trim(),
        // Do NOT include NIC when not provided; backend validator treats null as invalid
      };
      // Remove undefined/empty optional fields to satisfy backend validators
      const customerData = Object.fromEntries(
        Object.entries(baseData).filter(
          ([, v]) => v !== undefined && v !== null && String(v).trim() !== ''
        )
      );

      const response = await customersAPI.createCustomer(customerData);
      
      if (response.data.success) {
        // After creating customer, try to login with the credentials
        try {
          const loginResponse = await authAPI.login(userData.email, userData.password);
          
          if (loginResponse.data.success && loginResponse.data.data) {
            const { token, user: newUser } = loginResponse.data.data;
            
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(newUser));
            setUser(newUser);
            
            // Get customer profile
            const profileResponse = await authAPI.getProfile();
            if (profileResponse.data.success && profileResponse.data.data) {
              setCustomer(profileResponse.data.data);
            }
          }
        } catch (loginError) {
          // If login fails, registration was successful but login failed
          throw new Error('Registration successful, but auto-login failed. Please login manually.');
        }
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Registration failed');
    }
  };

  const devLogin = async (role: string) => {
    try {
      const response = await authAPI.devLogin(role);
      
      if (response.data.success && response.data.data) {
        const { token, user: userData } = response.data.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        
        // Try to get customer profile if role is customer
        if (role === 'customer') {
          try {
            const profileResponse = await authAPI.getProfile();
            if (profileResponse.data.success && profileResponse.data.data) {
              setCustomer(profileResponse.data.data);
            }
          } catch (error) {
            // Profile might not exist for dev user, that's okay
            console.log('No customer profile found for dev user');
          }
        }
      } else {
        throw new Error(response.data.message || 'Development login failed');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Development login failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCustomer(null);
  };

  const value: AuthContextType = {
    user,
    customer,
    login,
    devLogin,
    register,
    logout,
    loading,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};









