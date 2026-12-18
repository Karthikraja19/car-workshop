import { ServiceRequest, InventoryItem, Mechanic, Customer } from '../types';

export interface ServiceOffering {
  id: string;
  titleEn: string;
  titleTa: string;
  descEn: string;
  descTa: string;
  iconName: string;
  startingPrice: number;
  duration: string;
  popular?: boolean;
}

// In production, start with a clean state. Real customers register via OTP and real jobs are created.
export const initialCustomers: Customer[] = [];

export const initialServices: ServiceOffering[] = [
  {
    id: 'periodic-maintenance',
    titleEn: 'Periodic Maintenance Service',
    titleTa: 'ஆவர்த்தன பராமரிப்பு சேவை',
    descEn: 'Full 40-point vehicle checkup, engine oil flush, oil & air filter replacement, coolant top-up & brake cleaning.',
    descTa: '40 முக்கிய பாகங்கள் ஆய்வு, எஞ்சின் ஆயில் மாற்றம், ஏர் பில்டர் மாற்றுதல், கூலன்ட் மற்றும் பிரேக் சுத்தம்.',
    iconName: 'Wrench',
    startingPrice: 2499,
    duration: '3 - 4 Hours',
    popular: true
  },
  {
    id: 'engine-diagnostics',
    titleEn: 'Engine Diagnostics & Tuning',
    titleTa: 'இன்ஜின் பரிசோதனை & டியூனிங்',
    descEn: 'OBD-II computer scanning, spark plug check, fuel injector cleaning, sensor calibration & emissions check.',
    descTa: 'OBD-II கணினி ஸ்கேனிங், ஸ்பார்க் பிளக் மற்றும் சென்சார் பரிசோதனை, இன்ஜெக்டர் சுத்தம்.',
    iconName: 'Cpu',
    startingPrice: 1299,
    duration: '2 Hours'
  },
  {
    id: 'ac-service',
    titleEn: 'AC Repair & Gas Recharge',
    titleTa: 'கார் ஏசி பழுதுநீக்கம் & கேஸ் நிரப்புதல்',
    descEn: 'Cooling coil cleaning, compressor health diagnosis, cabin filter replacement & R134a refrigerant charging.',
    descTa: 'கூலிங் காயில் சுத்தம், கம்ப்ரசர் பரிசோதனை, கேபின் பில்டர் மாற்றம் மற்றும் R134a கேஸ் நிரப்புதல்.',
    iconName: 'Snowflake',
    startingPrice: 1850,
    duration: '2.5 Hours',
    popular: true
  },
  {
    id: 'denting-painting',
    titleEn: 'Denting & Premium Spray Painting',
    titleTa: 'டிங்கரிங் & பிரீமியம் பெயிண்டிங்',
    descEn: 'Laser dent pulling, primer treatment, computer color matching in dust-free spray booth.',
    descTa: 'லேசர் டிங்கிங், கம்ப்யூட்டர் வண்ணப் பொருத்தம், தூசி இல்லாத பெயிண்ட் பூத்தில் பெயிண்டிங்.',
    iconName: 'Palette',
    startingPrice: 2999,
    duration: '1 - 2 Days'
  },
  {
    id: 'brake-service',
    titleEn: 'Brake Service & Disc Resurfacing',
    titleTa: 'பிரேக் சர்வீஸ் & டிஸ்க் பராமரிப்பு',
    descEn: 'Brake pad replacement, disc rotor inspection/machining, caliper greasing & DOT-4 fluid bleed.',
    descTa: 'பிரேக் பேட் மாற்றம், டிஸ்க் ரோட்டார் ஆய்வு, காலிபர் கிரீசிங் மற்றும் DOT-4 ஆயில் மாற்றம்.',
    iconName: 'ShieldAlert',
    startingPrice: 1450,
    duration: '1.5 Hours'
  },
  {
    id: 'oil-change',
    titleEn: 'Synthetic Engine Oil & Lube',
    titleTa: 'சிந்தடிக் எஞ்சின் ஆயில் மாற்றம்',
    descEn: 'High-grade fully synthetic / semi-synthetic engine oil + OEM filter replacement.',
    descTa: 'உயர்தர சிந்தடிக் ஆயில் மற்றும் புதிய ஆயில் பில்டர் மாற்றம்.',
    iconName: 'Droplet',
    startingPrice: 1999,
    duration: '45 Mins'
  },
  {
    id: 'wheel-alignment',
    titleEn: '3D Laser Wheel Alignment & Balancing',
    titleTa: '3D வீல் அலைன்மென்ட் & பேலன்சிங்',
    descEn: 'Precision 3D alignment, rim truing, tire rotation & electronic wheel balancing.',
    descTa: 'நவீன 3D லேசர் அலைன்மென்ட், டயர் சுழற்சி மற்றும் எலக்ட்ரானிக் பேலன்சிங்.',
    iconName: 'Disc',
    startingPrice: 850,
    duration: '1 Hour'
  }
];

export const initialMechanics: Mechanic[] = [
  {
    id: 'mech-1',
    name: 'A. Jaibaskar, DME., B.E.',
    specialty: 'Proprietor & Automobile Engineer',
    experienceYears: 15,
    phone: '8148198181',
    avatar: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=150&auto=format&fit=crop&q=80',
    currentJobsCount: 0
  },
  {
    id: 'mech-2',
    name: 'Senior Mechanical Technician',
    specialty: 'Engine Overhaul & Mechanical Jobs',
    experienceYears: 10,
    phone: '8248071076',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    currentJobsCount: 0
  },
  {
    id: 'mech-3',
    name: 'Electrical & Diagnostic Specialist',
    specialty: 'OBD-II Scanning, Wiring & HVAC AC Systems',
    experienceYears: 8,
    phone: '8148198181',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    currentJobsCount: 0
  },
  {
    id: 'mech-4',
    name: 'Bodyshop & Tinkering Expert',
    specialty: 'Denting, Tinkering, Body Realignment & Paint',
    experienceYears: 12,
    phone: '8248071076',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    currentJobsCount: 0
  }
];

export const initialInventory: InventoryItem[] = [
  {
    id: 'inv-1',
    name: 'Mobil 1 Fully Synthetic 5W-40 (4L)',
    partNumber: 'MOB-5W40-04',
    category: 'Fluids & Oils',
    stockQuantity: 28,
    minStockAlert: 8,
    unitCost: 2600,
    sellingPrice: 3450,
    compatibleModels: 'Universal (Petrol & Diesel)'
  },
  {
    id: 'inv-2',
    name: 'Bosch Premium Front Brake Pads Set',
    partNumber: 'BOS-BP-774',
    category: 'Brakes & Suspension',
    stockQuantity: 14,
    minStockAlert: 5,
    unitCost: 1400,
    sellingPrice: 2150,
    compatibleModels: 'Hyundai Creta, Kia Seltos, Venue'
  },
  {
    id: 'inv-3',
    name: 'Maruti Genuine Oil Filter',
    partNumber: 'MGP-OF-16510',
    category: 'Filters',
    stockQuantity: 35,
    minStockAlert: 10,
    unitCost: 140,
    sellingPrice: 280,
    compatibleModels: 'Maruti Suzuki Petrol/Diesel'
  },
  {
    id: 'inv-4',
    name: 'Denso AC Cabin Air Filter',
    partNumber: 'DEN-CAB-901',
    category: 'Filters',
    stockQuantity: 18,
    minStockAlert: 6,
    unitCost: 450,
    sellingPrice: 790,
    compatibleModels: 'Honda City, Civic, WR-V'
  },
  {
    id: 'inv-5',
    name: 'R134a Refrigerant Gas Canister (450g)',
    partNumber: 'REF-R134-CAN',
    category: 'Fluids & Oils',
    stockQuantity: 22,
    minStockAlert: 5,
    unitCost: 550,
    sellingPrice: 950,
    compatibleModels: 'All Automotive ACs'
  },
  {
    id: 'inv-6',
    name: 'Exide Epiq 12V 45Ah Maintenance-Free Battery',
    partNumber: 'EXD-EP-45L',
    category: 'Electrical',
    stockQuantity: 6,
    minStockAlert: 4,
    unitCost: 4100,
    sellingPrice: 5600,
    compatibleModels: 'Mid-size sedans & compact SUVs'
  },
  {
    id: 'inv-7',
    name: 'NGK Spark Plug Set',
    partNumber: 'NGK-IR-492',
    category: 'Engine Parts',
    stockQuantity: 12,
    minStockAlert: 4,
    unitCost: 1600,
    sellingPrice: 2400,
    compatibleModels: 'Petrol 1.2L - 1.6L'
  },
  {
    id: 'inv-8',
    name: 'Castrol DOT-4 High Temp Brake Fluid (500ml)',
    partNumber: 'CAS-BF-DOT4',
    category: 'Fluids & Oils',
    stockQuantity: 19,
    minStockAlert: 5,
    unitCost: 220,
    sellingPrice: 390,
    compatibleModels: 'All Disc & Drum systems'
  }
];

// Production initial service requests start empty. Real requests are created upon customer booking or admin job card generation.
export const initialServiceRequests: ServiceRequest[] = [];

export const WORKSHOP_DETAILS = {
  name: "VEIL MULTI CAR SERVICE CENTRE",
  tamilName: "வெயில் மல்டி கார் சர்வீஸ் சென்டர்",
  proprietor: "A. Jaibaskar, DME., B.E.",
  proprietorTitle: "Proprietor / Engineer",
  tagline: "All Kinds of Vehicles Jobs Undertaken",
  tamilTagline: "அனைத்து வகையான வாகன வேலைகளும் செய்து தரப்படும்",
  address: "Durgai Amman Nagar, Thuthareegampattu, Arni Tk, T.V.M. Dt.",
  city: "Thuthareegampattu, Arni, Tiruvannamalai Dt.",
  district: "Tiruvannamalai Dt. (T.V.M. Dt.)",
  taluk: "Arni Tk",
  phone: "8148198181",
  secondaryPhone: "8248071076",
  phones: ["8148198181", "8248071076"],
  whatsappPhone: "918148198181",
  upiId: "8148198181@upi"
};
