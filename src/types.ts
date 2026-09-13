export type FuelType = 'Petrol' | 'Diesel' | 'EV' | 'CNG';

export type JobStatus = 
  | 'inspection_pending' // 1. Vehicle Received & Inspection Done
  | 'estimate_pending'   // 2. Estimate Approved
  | 'in_progress'        // 3. Work in Progress
  | 'testing'            // 4. Quality Check & Testing
  | 'ready';             // 5. Ready for Delivery / Payment Complete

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
  id: string; // e.g. "VEL-TN-2026-101"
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
  createdAt: string;
  completedAt?: string;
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
