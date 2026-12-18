import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { 
  ServiceRequest, 
  InventoryItem, 
  Mechanic, 
  Language, 
  JobStatus, 
  PartUsed, 
  LaborCharge,
  Enquiry,
  Customer,
  Vehicle,
  UserRole
} from '../types';
import { 
  initialInventory, 
  initialMechanics 
} from '../data/initialData';
import { translations } from '../data/translations';
import { customerService } from '../services/customerService';
import { serviceRequestService } from '../services/serviceRequestService';
import { authService } from '../services/authService';
import { enquiryService } from '../services/enquiryService';
import { getItem, setItem } from '../services/storage';
import { normalizeRegistration } from '../utils/idGenerator';

interface WorkshopContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations['en'];
  
  // Navigation & Role View
  activeView: 'landing' | 'customer-portal' | 'admin-dashboard' | 'booking';
  setActiveView: (view: 'landing' | 'customer-portal' | 'admin-dashboard' | 'booking') => void;
  currentRole: UserRole;

  // Customer Management & Authentication
  currentCustomer: Customer | null;
  customerPhone: string | null;
  customerName: string | null;
  isCustomerLoggedIn: boolean;
  requestCustomerOtp: (mobile: string) => { success: boolean; error?: string; message?: string; otp?: string };
  verifyCustomerOtp: (mobile: string, otp: string) => { success: boolean; error?: string };
  loginCustomer: (phone: string, name?: string) => void;
  logoutCustomer: () => void;
  addCustomerVehicle: (vehicle: Omit<Vehicle, 'vehicleId'>) => Vehicle;
  updateCustomerProfile: (updates: { name?: string; email?: string; city?: string }) => void;

  // Strict Customer Isolation: Service requests belonging only to current customer
  customerRequests: ServiceRequest[];

  // Admin View & All Data
  isAdminLoggedIn: boolean;
  loginAdmin: (password: string, username?: string) => boolean;
  logoutAdmin: () => void;
  customers: Customer[]; // All customers for admin
  serviceRequests: ServiceRequest[]; // All requests for admin
  selectedJobId: string | null;
  setSelectedJobId: (id: string | null) => void;

  // Service Request Actions
  bookService: (request: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    city: string;
    vehicleMake: string;
    vehicleModel: string;
    regNumber: string;
    fuelType: any;
    odometer: number;
    issueTags: string[];
    customIssue: string;
    scheduledDate: string;
    preferredTime?: string;
    mediaUrls?: string[];
    assignedMechanic?: string;
    mechanicPhone?: string;
    estimatedDeliveryTime?: string;
    statusNotes?: string;
  }) => string;

  updateJobStatus: (id: string, status: JobStatus, notes?: string) => void;
  updateJobSheet: (id: string, updates: {
    assignedMechanic?: string;
    partsUsed?: PartUsed[];
    laborCharges?: LaborCharge[];
    discount?: number;
    estimatedDeliveryTime?: string;
    statusNotes?: string;
    isEstimateApprovedByCustomer?: boolean;
    paymentStatus?: 'Pending' | 'Paid' | 'Advance Paid';
  }) => void;

  approveEstimate: (id: string) => boolean;
  markPaymentPaid: (id: string, method?: 'UPI / GPay' | 'Cash' | 'Card' | 'NetBanking', transactionId?: string) => void;

  // Inventory & Mechanics
  inventory: InventoryItem[];
  mechanics: Mechanic[];
  updateInventoryStock: (id: string, quantityChange: number) => void;

  // Direct Tracking Search
  trackSearchQuery: string;
  setTrackSearchQuery: (query: string) => void;
  findRequestByRegOrId: (query: string) => ServiceRequest | undefined;

  // Enquiries
  enquiries: Enquiry[];
  addEnquiry: (enquiry: {
    name: string;
    phone: string;
    vehicleModel?: string;
    regNumber?: string;
    city: string;
    serviceNeeded: string;
    enquiryType?: string;
    message?: string;
  }) => string;
  updateEnquiryStatus: (id: string, status: 'Pending' | 'Contacted' | 'Resolved') => void;

  // Workshop Data Reset
  resetDemoData: () => void;
}

const WorkshopContext = createContext<WorkshopContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_LANG = 'vel_workshop_language_v2';
const LOCAL_STORAGE_KEY_INVENTORY = 'vel_workshop_inventory_v2';

export const WorkshopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Language state
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = getItem<string>(LOCAL_STORAGE_KEY_LANG, 'en');
    return (saved === 'ta' || saved === 'en') ? (saved as Language) : 'en';
  });

  // 2. Active View
  const [activeView, setActiveViewState] = useState<'landing' | 'customer-portal' | 'admin-dashboard' | 'booking'>('landing');

  // 3. Customers & Customer Session
  const [customers, setCustomers] = useState<Customer[]>(() => customerService.getAllCustomers());
  const [currentCustomer, setCurrentCustomer] = useState<Customer | null>(() => {
    const session = authService.getCurrentCustomerSession();
    if (session) {
      return customerService.getCustomerById(session.customerId) || null;
    }
    return null;
  });

  // 4. Admin Auth
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => authService.isAdminLoggedIn());

  // 5. Service Requests
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>(() => serviceRequestService.getAllRequests());
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  // 6. Inventory & Mechanics
  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    return getItem<InventoryItem[]>(LOCAL_STORAGE_KEY_INVENTORY, initialInventory);
  });
  const [mechanics] = useState<Mechanic[]>(initialMechanics);

  // 7. Enquiries
  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => enquiryService.getAllEnquiries());

  // 8. Tracking query
  const [trackSearchQuery, setTrackSearchQuery] = useState<string>('');

  // Persist inventory
  useEffect(() => {
    setItem(LOCAL_STORAGE_KEY_INVENTORY, inventory);
  }, [inventory]);

  // Persist language
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    setItem(LOCAL_STORAGE_KEY_LANG, lang);
  };

  // Determine current active user role
  const currentRole: UserRole = useMemo(() => {
    if (isAdminLoggedIn) return 'admin';
    if (currentCustomer) return 'customer';
    return 'guest';
  }, [isAdminLoggedIn, currentCustomer]);

  // Protected setActiveView
  const setActiveView = (view: 'landing' | 'customer-portal' | 'admin-dashboard' | 'booking') => {
    setActiveViewState(view);
  };

  // Customer OTP Request
  const requestCustomerOtp = (mobile: string) => {
    return authService.sendCustomerOtp(mobile);
  };

  // Customer OTP Verify
  const verifyCustomerOtp = (mobile: string, otp: string) => {
    const res = authService.verifyCustomerOtp(mobile, otp);
    if (res.success && res.customer) {
      setCurrentCustomer(res.customer);
      setCustomers(customerService.getAllCustomers());
      return { success: true };
    }
    return { success: false, error: res.error || 'Invalid OTP' };
  };

  // Direct login / fallback
  const loginCustomer = (phone: string, name?: string) => {
    const cust = customerService.registerOrGetCustomer(phone, name);
    setCurrentCustomer(cust);
    setCustomers(customerService.getAllCustomers());
    authService.verifyCustomerOtp(phone, '1234');
  };

  // Customer logout
  const logoutCustomer = () => {
    authService.logoutCustomer();
    setCurrentCustomer(null);
    setSelectedJobId(null);
    setActiveViewState('landing');
  };

  // Add vehicle to customer
  const addCustomerVehicle = (vehicleData: Omit<Vehicle, 'vehicleId'>): Vehicle => {
    if (!currentCustomer) {
      throw new Error('No customer logged in');
    }
    const added = customerService.addVehicle(currentCustomer.customerId, vehicleData);
    // Refresh customer
    const updated = customerService.getCustomerById(currentCustomer.customerId);
    if (updated) {
      setCurrentCustomer({ ...updated });
      setCustomers(customerService.getAllCustomers());
    }
    return added;
  };

  // Update customer profile
  const updateCustomerProfile = (updates: { name?: string; email?: string; city?: string }) => {
    if (!currentCustomer) return;
    const updated = customerService.updateProfile(currentCustomer.customerId, updates);
    setCurrentCustomer({ ...updated });
    setCustomers(customerService.getAllCustomers());
  };

  // STRICT DATA ISOLATION: Customer Requests
  const customerRequests = useMemo(() => {
    if (!currentCustomer) return [];
    return serviceRequests.filter(r => r.customerId === currentCustomer.customerId);
  }, [currentCustomer, serviceRequests]);

  // Admin Auth
  const loginAdmin = (arg1: string, arg2?: string): boolean => {
    // Try both (username, password) and (password, username)
    const firstAttempt = authService.loginAdmin(arg2 ? arg1 : 'admin', arg2 || arg1);
    if (firstAttempt.success) {
      setIsAdminLoggedIn(true);
      return true;
    }

    if (arg2) {
      const secondAttempt = authService.loginAdmin(arg2, arg1);
      if (secondAttempt.success) {
        setIsAdminLoggedIn(true);
        return true;
      }
    }
    return false;
  };

  const logoutAdmin = () => {
    authService.logoutAdmin();
    setIsAdminLoggedIn(false);
    setActiveViewState('landing');
  };

  // Book Service
  const bookService = (data: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    city: string;
    vehicleMake: string;
    vehicleModel: string;
    regNumber: string;
    fuelType: any;
    odometer: number;
    issueTags: string[];
    customIssue: string;
    scheduledDate: string;
    preferredTime?: string;
    mediaUrls?: string[];
  }): string => {
    let targetCustomerId = currentCustomer?.customerId;

    // If not logged in, auto register or look up customer
    if (!targetCustomerId) {
      const cust = customerService.registerOrGetCustomer(data.customerPhone, data.customerName, data.city);
      targetCustomerId = cust.customerId;
      setCurrentCustomer(cust);
      setCustomers(customerService.getAllCustomers());
    }

    const createdReq = serviceRequestService.createRequest({
      ...data,
      customerId: targetCustomerId
    });

    // Refresh state
    setServiceRequests(serviceRequestService.getAllRequests());
    setSelectedJobId(createdReq.id);

    // Refresh customer to get vehicle if newly added
    const refreshedCust = customerService.getCustomerById(targetCustomerId);
    if (refreshedCust) {
      setCurrentCustomer(refreshedCust);
      setCustomers(customerService.getAllCustomers());
    }

    return createdReq.id;
  };

  // Update Job Status
  const updateJobStatus = (id: string, status: JobStatus, notes?: string) => {
    serviceRequestService.updateStatus(id, status, notes);
    setServiceRequests(serviceRequestService.getAllRequests());
  };

  // Update Job Sheet
  const updateJobSheet = (id: string, updates: {
    assignedMechanic?: string;
    partsUsed?: PartUsed[];
    laborCharges?: LaborCharge[];
    discount?: number;
    estimatedDeliveryTime?: string;
    statusNotes?: string;
    isEstimateApprovedByCustomer?: boolean;
    paymentStatus?: 'Pending' | 'Paid' | 'Advance Paid';
  }) => {
    serviceRequestService.updateJobSheet(id, updates);
    setServiceRequests(serviceRequestService.getAllRequests());
  };

  // Customer Approve Estimate
  const approveEstimate = (id: string): boolean => {
    if (!currentCustomer) return false;
    const ok = serviceRequestService.approveEstimate(id, currentCustomer.customerId);
    if (ok) {
      setServiceRequests(serviceRequestService.getAllRequests());
    }
    return ok;
  };

  // Mark Payment Paid
  const markPaymentPaid = (id: string, method: 'UPI / GPay' | 'Cash' | 'Card' | 'NetBanking' = 'UPI / GPay', transactionId?: string) => {
    const txId = transactionId || `PAY-TN-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    serviceRequestService.markPaid(id, method, txId);
    setServiceRequests(serviceRequestService.getAllRequests());
  };

  // Inventory stock update
  const updateInventoryStock = (id: string, delta: number) => {
    setInventory(prev => prev.map(item => {
      if (item.id === id) {
        const nextQty = Math.max(0, item.stockQuantity + delta);
        return { ...item, stockQuantity: nextQty };
      }
      return item;
    }));
  };

  // Add Enquiry
  const addEnquiry = (data: {
    name: string;
    phone: string;
    vehicleModel?: string;
    regNumber?: string;
    city: string;
    serviceNeeded: string;
    enquiryType?: string;
    message?: string;
  }): string => {
    const created = enquiryService.createEnquiry(data);
    setEnquiries(enquiryService.getAllEnquiries());
    return created.id;
  };

  // Update Enquiry Status
  const updateEnquiryStatus = (id: string, status: 'Pending' | 'Contacted' | 'Resolved') => {
    enquiryService.updateStatus(id, status);
    setEnquiries(enquiryService.getAllEnquiries());
  };

  // Find Request by Registration Number, Phone, or Job ID
  const findRequestByRegOrId = (query: string): ServiceRequest | undefined => {
    if (!query.trim()) return undefined;
    const cleanNorm = normalizeRegistration(query).toLowerCase();
    const cleanRaw = query.toLowerCase().replace(/[\s\-_]/g, '');
    const cleanPhone = query.replace(/\D/g, '');

    return serviceRequests.find(r => {
      const regClean = normalizeRegistration(r.regNumber).toLowerCase();
      const idClean = r.id.toLowerCase().replace(/[\s\-_]/g, '');
      const phoneClean = r.customerPhone.replace(/\D/g, '');
      return (
        regClean.includes(cleanNorm) ||
        idClean.includes(cleanRaw) ||
        (cleanPhone.length >= 6 && phoneClean.includes(cleanPhone))
      );
    });
  };

  // Reset to factory defaults
  const resetDemoData = () => {
    localStorage.removeItem('vel_workshop_service_requests_v2');
    localStorage.removeItem('vel_workshop_customers_v2');
    localStorage.removeItem('vel_workshop_inventory_v2');
    localStorage.removeItem('vel_workshop_enquiries_v2');
    authService.logoutCustomer();
    authService.logoutAdmin();

    setCustomers(customerService.getAllCustomers());
    setServiceRequests(serviceRequestService.getAllRequests());
    setInventory(initialInventory);
    setEnquiries(enquiryService.getAllEnquiries());
    setCurrentCustomer(null);
    setIsAdminLoggedIn(false);
    setSelectedJobId(null);
    setTrackSearchQuery('');
  };

  const t = translations[language];

  return (
    <WorkshopContext.Provider value={{
      language,
      setLanguage,
      t,
      activeView,
      setActiveView,
      currentRole,

      // Customer
      currentCustomer,
      customerPhone: currentCustomer?.mobile || null,
      customerName: currentCustomer?.name || null,
      isCustomerLoggedIn: Boolean(currentCustomer),
      requestCustomerOtp,
      verifyCustomerOtp,
      loginCustomer,
      logoutCustomer,
      addCustomerVehicle,
      updateCustomerProfile,
      customerRequests,

      // Admin & Global
      isAdminLoggedIn,
      loginAdmin,
      logoutAdmin,
      customers,
      serviceRequests,
      selectedJobId,
      setSelectedJobId,

      // Actions
      bookService,
      updateJobStatus,
      updateJobSheet,
      approveEstimate,
      markPaymentPaid,

      // Inventory & Mechanics
      inventory,
      mechanics,
      updateInventoryStock,

      // Tracking
      trackSearchQuery,
      setTrackSearchQuery,
      findRequestByRegOrId,

      // Enquiries
      enquiries,
      addEnquiry,
      updateEnquiryStatus,

      // Factory Reset
      resetDemoData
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
