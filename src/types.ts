export type FuelType = 'Petrol' | 'Diesel' | 'EV' | 'CNG';

export type UserRole = 'customer' | 'admin' | 'guest';

export type JobStatus = 
  | 'vehicle_received'      // 1. Vehicle Received
  | 'inspection_completed'  // 2. Inspection Completed
  | 'estimate_prepared'     // 3. Estimate Prepared
  | 'customer_approval'     // 4. Customer Approval
  | 'in_progress'           // 5. Work In Progress
  | 'quality_check'         // 6. Quality Check
  | 'ready_for_delivery'    // 7. Ready for Delivery
  | 'completed'             // 8. Completed
  // Compatibility aliases with initial records
  | 'inspection_pending'
  | 'estimate_pending'
  | 'testing'
  | 'ready';

export interface Vehicle {
  vehicleId: string;
  registrationNumber: string; // e.g. "TN 07 CB 4921"
  make: string;               // e.g. "Hyundai"
  model: string;              // e.g. "Creta 1.5 SX"
  fuelType: FuelType;
  odometer: number;
  year?: number;
}

export interface Customer {
  customerId: string;
  name: string;
  mobile: string;             // 10 digits clean
  email?: string;
  city: string;
  vehicles: Vehicle[];
  createdAt: string;
}

export interface PartUsed {
  id: string;
  name: string;
  partNumber: string;
  quantity: number;
  unitPrice: number; // in INR
  gstRate: number;   // e.g. 18 for 18%
}

export interface LaborCharge {
  id: string;
  description: string;
  amount: number;
  gstRate: number; // 18%
}

export interface ServiceRequest {
  id: string; // e.g. "VEL-2026-0001"
  customerId: string; // Required for customer data isolation
  vehicleId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  city: string; // Tamil Nadu city e.g. Chennai, Coimbatore, Madurai, Salem
  vehicleMake: string; // e.g. "Hyundai"
  vehicleModel: string; // e.g. "Creta 1.5 SX"
  regNumber: string; // e.g. "TN 07 CB 4921"
  fuelType: FuelType;
  odometer: number;
  issueTags: string[];
  customIssue: string;
  mediaUrls?: string[];
  bookingDate: string;
  scheduledDate: string;
  preferredTime?: string;
  assignedMechanic?: string;
  mechanicPhone?: string;
  status: JobStatus;
  statusNotes?: string;
  estimatedDeliveryTime?: string;
  partsUsed: PartUsed[];
  laborCharges: LaborCharge[];
  discount: number;
  isEstimateApprovedByCustomer: boolean;
  paymentStatus: 'Pending' | 'Paid' | 'Advance Paid';
  paymentMethod?: 'UPI / GPay' | 'Cash' | 'Card' | 'NetBanking';
  transactionId?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Enquiry {
  id: string; // e.g. "ENQ-2026-0001"
  name: string;
  phone: string;
  vehicleModel?: string;
  regNumber?: string;
  city: string;
  serviceNeeded: string;
  enquiryType?: string;
  message?: string;
  status: 'Pending' | 'Contacted' | 'Resolved';
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  partNumber: string;
  category: 'Fluids & Oils' | 'Brakes & Suspension' | 'Filters' | 'Electrical' | 'Engine Parts';
  stockQuantity: number;
  minStockAlert: number;
  unitCost: number;
  sellingPrice: number;
  compatibleModels: string;
}

export interface Mechanic {
  id: string;
  name: string;
  specialty: string;
  experienceYears: number;
  phone: string;
  avatar: string;
  currentJobsCount: number;
}

export type Language = 'en' | 'ta';
