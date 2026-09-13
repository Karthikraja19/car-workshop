import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  ServiceRequest, 
  InventoryItem, 
  Mechanic, 
  Language, 
  JobStatus, 
  PartUsed, 
  LaborCharge 
} from '../types';
import { 
  initialServiceRequests, 
  initialInventory, 
  initialMechanics 
} from '../data/initialData';
import { translations } from '../data/translations';

interface WorkshopContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations['en'];
  
  // Navigation View
  activeView: 'landing' | 'customer-portal' | 'admin-dashboard' | 'booking';
  setActiveView: (view: 'landing' | 'customer-portal' | 'admin-dashboard' | 'booking') => void;

  // Requests
  serviceRequests: ServiceRequest[];
  selectedJobId: string | null;
  setSelectedJobId: (id: string | null) => void;
  
  // Actions
  bookService: (request: Omit<ServiceRequest, 'id' | 'createdAt' | 'status' | 'partsUsed' | 'laborCharges' | 'discount' | 'isEstimateApprovedByCustomer' | 'paymentStatus'>) => string;
  updateJobStatus: (id: string, status: JobStatus, notes?: string) => void;
  updateJobSheet: (id: string, updates: {
    assignedMechanic?: string;
    partsUsed?: PartUsed[];
    laborCharges?: LaborCharge[];
    discount?: number;
    estimatedDeliveryTime?: string;
    statusNotes?: string;
  }) => void;
  approveEstimate: (id: string) => void;
  markPaymentPaid: (id: string, method?: 'UPI / GPay' | 'Cash' | 'Card' | 'NetBanking') => void;

  // Customer Auth
  customerPhone: string | null;
  customerName: string | null;
  isCustomerLoggedIn: boolean;
  loginCustomer: (phone: string, name?: string) => void;
  logoutCustomer: () => void;

  // Admin Auth
  isAdminLoggedIn: boolean;
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;

  // Inventory & Mechanics
  inventory: InventoryItem[];
  mechanics: Mechanic[];
  updateInventoryStock: (id: string, quantityChange: number) => void;

  // Direct Tracking
  trackSearchQuery: string;
  setTrackSearchQuery: (query: string) => void;
  findRequestByRegOrId: (query: string) => ServiceRequest | undefined;
}

const WorkshopContext = createContext<WorkshopContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_REQUESTS = 'vel_workshop_service_requests_v1';
const LOCAL_STORAGE_KEY_INVENTORY = 'vel_workshop_inventory_v1';
const LOCAL_STORAGE_KEY_LANG = 'vel_workshop_language_v1';
const LOCAL_STORAGE_KEY_CUSTOMER = 'vel_workshop_customer_v1';
const LOCAL_STORAGE_KEY_ADMIN = 'vel_workshop_admin_v1';

export const WorkshopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_LANG);
    return (saved === 'ta' || saved === 'en') ? saved : 'en';
  });

  const [activeView, setActiveView] = useState<'landing' | 'customer-portal' | 'admin-dashboard' | 'booking'>('landing');

  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_REQUESTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return initialServiceRequests;
  });

  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_INVENTORY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return initialInventory;
  });

  const [mechanics] = useState<Mechanic[]>(initialMechanics);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [trackSearchQuery, setTrackSearchQuery] = useState<string>('');

  // Customer Auth
  const [customerPhone, setCustomerPhone] = useState<string | null>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_CUSTOMER);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.phone || null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [customerName, setCustomerName] = useState<string | null>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_CUSTOMER);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.name || null;
      } catch {
        return null;
      }
    }
    return null;
  });

  // Admin Auth
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem(LOCAL_STORAGE_KEY_ADMIN) === 'true';
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_REQUESTS, JSON.stringify(serviceRequests));
  }, [serviceRequests]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_INVENTORY, JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_LANG, language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const loginCustomer = (phone: string, name?: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const determinedName = name || (cleanPhone === '9840123456' ? 'Karthik Raja' : cleanPhone === '9443219870' ? 'Muthu Kumar' : 'Customer');
    setCustomerPhone(cleanPhone);
    setCustomerName(determinedName);
    localStorage.setItem(LOCAL_STORAGE_KEY_CUSTOMER, JSON.stringify({ phone: cleanPhone, name: determinedName }));
  };

  const logoutCustomer = () => {
    setCustomerPhone(null);
    setCustomerName(null);
    localStorage.removeItem(LOCAL_STORAGE_KEY_CUSTOMER);
  };

  const loginAdmin = (password: string) => {
    if (password === 'admin123' || password === 'vel2026' || password === '') {
      setIsAdminLoggedIn(true);
      localStorage.setItem(LOCAL_STORAGE_KEY_ADMIN, 'true');
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem(LOCAL_STORAGE_KEY_ADMIN);
  };

  const bookService = (data: Omit<ServiceRequest, 'id' | 'createdAt' | 'status' | 'partsUsed' | 'laborCharges' | 'discount' | 'isEstimateApprovedByCustomer' | 'paymentStatus'>) => {
    const nextSeq = serviceRequests.length + 101;
    const newId = `VEL-TN-2026-${nextSeq}`;
    const newRequest: ServiceRequest = {
      ...data,
      id: newId,
      status: 'inspection_pending',
      partsUsed: [],
      laborCharges: [
        {
          id: `l-init-${Date.now()}`,
          description: 'Initial Diagnostic & Comprehensive 40-Point Inspection',
          amount: 499,
          gstRate: 18
        }
      ],
      discount: 0,
      isEstimateApprovedByCustomer: false,
      paymentStatus: 'Pending',
      createdAt: new Date().toISOString()
    };

    setServiceRequests(prev => [newRequest, ...prev]);
    setSelectedJobId(newId);
    return newId;
  };

  const updateJobStatus = (id: string, status: JobStatus, notes?: string) => {
    setServiceRequests(prev => prev.map(req => {
      if (req.id === id) {
        return {
          ...req,
          status,
          statusNotes: notes !== undefined ? notes : req.statusNotes,
          completedAt: status === 'ready' ? (req.completedAt || new Date().toISOString()) : req.completedAt
        };
      }
      return req;
    }));
  };

  const updateJobSheet = (id: string, updates: {
    assignedMechanic?: string;
    partsUsed?: PartUsed[];
    laborCharges?: LaborCharge[];
    discount?: number;
    estimatedDeliveryTime?: string;
    statusNotes?: string;
  }) => {
    setServiceRequests(prev => prev.map(req => {
      if (req.id === id) {
        return {
          ...req,
          ...updates
        };
      }
      return req;
    }));
  };

  const approveEstimate = (id: string) => {
    setServiceRequests(prev => prev.map(req => {
      if (req.id === id) {
        return {
          ...req,
          isEstimateApprovedByCustomer: true,
          status: req.status === 'estimate_pending' ? 'in_progress' : req.status,
          statusNotes: 'Customer approved estimate online. Work in progress.'
        };
      }
      return req;
    }));
  };

  const markPaymentPaid = (id: string, method: 'UPI / GPay' | 'Cash' | 'Card' | 'NetBanking' = 'UPI / GPay') => {
    setServiceRequests(prev => prev.map(req => {
      if (req.id === id) {
        return {
          ...req,
          paymentStatus: 'Paid',
          paymentMethod: method,
          status: req.status !== 'ready' ? 'ready' : req.status
        };
      }
      return req;
    }));
  };

  const updateInventoryStock = (id: string, delta: number) => {
    setInventory(prev => prev.map(item => {
      if (item.id === id) {
        const nextQty = Math.max(0, item.stockQuantity + delta);
        return { ...item, stockQuantity: nextQty };
      }
      return item;
    }));
  };

  const findRequestByRegOrId = (query: string): ServiceRequest | undefined => {
    if (!query.trim()) return undefined;
    const cleanQuery = query.toLowerCase().replace(/[\s-]/g, '');
    return serviceRequests.find(r => {
      const regClean = r.regNumber.toLowerCase().replace(/[\s-]/g, '');
      const idClean = r.id.toLowerCase().replace(/[\s-]/g, '');
      const phoneClean = r.customerPhone.replace(/[\s-]/g, '');
      return regClean.includes(cleanQuery) || idClean.includes(cleanQuery) || phoneClean.includes(cleanQuery);
    });
  };

  const t = translations[language];

  return (
    <WorkshopContext.Provider value={{
      language,
      setLanguage,
      t,
      activeView,
      setActiveView,
      serviceRequests,
      selectedJobId,
      setSelectedJobId,
      bookService,
      updateJobStatus,
      updateJobSheet,
      approveEstimate,
      markPaymentPaid,
      customerPhone,
      customerName,
      isCustomerLoggedIn: Boolean(customerPhone),
      loginCustomer,
      logoutCustomer,
      isAdminLoggedIn,
      loginAdmin,
      logoutAdmin,
      inventory,
      mechanics,
      updateInventoryStock,
      trackSearchQuery,
      setTrackSearchQuery,
      findRequestByRegOrId
    }}>
      {children}
    </WorkshopContext.Provider>
  );
};

export const useWorkshop = () => {
  const context = useContext(WorkshopContext);
  if (!context) {
    throw new Error('useWorkshop must be used within a WorkshopProvider');
  }
  return context;
};
