import { ServiceRequest, InventoryItem, Mechanic } from '../types';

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
    descEn: 'Laser dent pulling, primer treatment, computer color matching in dust-free spray booth with 3-year warranty.',
    descTa: 'லேசர் டிங்கிங், கம்ப்யூட்டர் வண்ணப் பொருத்தம், தூசி இல்லாத பெயிண்ட் பூத்தில் பெயிண்டிங் மற்றும் 3 ஆண்டு வாரண்டி.',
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
    descEn: 'High-grade fully synthetic / semi-synthetic engine oil (Mobil / Castrol / Motul) + OEM filter replacement.',
    descTa: 'உயர்தர சிந்தடிக் ஆயில் (Mobil / Castrol) மற்றும் புதிய ஆயில் பில்டர் மாற்றம்.',
    iconName: 'Droplet',
    startingPrice: 1999,
    duration: '45 Mins'
  },
  {
    id: 'wheel-alignment',
    titleEn: '3D Laser Wheel Alignment & Balancing',
    titleTa: '3D வீல் அலைன்மென்ட் & பேலன்சிங்',
    descEn: 'State-of-the-art 3D laser alignment, rim truing, tire rotation & high-speed electronic wheel balancing.',
    descTa: 'நவீன 3D லேசர் அலைன்மென்ட், டயர் சுழற்சி மற்றும் அதிவேக எலக்ட்ரானிக் பேலன்சிங்.',
    iconName: 'Disc',
    startingPrice: 850,
    duration: '1 Hour'
  }
];

export const initialMechanics: Mechanic[] = [
  {
    id: 'mech-1',
    name: 'S. Velmurugan',
    specialty: 'Chief Master Technician & Engine Overhaul',
    experienceYears: 16,
    phone: '+91 98420 54321',
    avatar: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=150&auto=format&fit=crop&q=80',
    currentJobsCount: 2
  },
  {
    id: 'mech-2',
    name: 'K. Arumugam',
    specialty: 'HVAC, Electrical & Hybrid Systems',
    experienceYears: 11,
    phone: '+91 94431 67890',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    currentJobsCount: 1
  },
  {
    id: 'mech-3',
    name: 'R. Vignesh',
    specialty: 'Brakes, Suspension & Transmission',
    experienceYears: 9,
    phone: '+91 97890 12345',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    currentJobsCount: 1
  },
  {
    id: 'mech-4',
    name: 'M. Selvaraj',
    specialty: 'Bodyshop, Denting & Paint Matching',
    experienceYears: 14,
    phone: '+91 99440 98765',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    currentJobsCount: 2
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
    name: 'Maruti Genuine Oil Filter (Swift / Dzire / Baleno)',
    partNumber: 'MGP-OF-16510',
    category: 'Filters',
    stockQuantity: 35,
    minStockAlert: 10,
    unitCost: 140,
    sellingPrice: 280,
    compatibleModels: 'Maruti Suzuki 1.2L K-Series'
  },
  {
    id: 'inv-4',
    name: 'Denso AC Cabin Air Filter (Carbon Activated)',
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
    name: 'NGK Iridium Spark Plug (Set of 4)',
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

export const initialServiceRequests: ServiceRequest[] = [
  {
    id: 'VEL-TN-2026-101',
    customerName: 'Karthik Raja',
    customerPhone: '9840123456',
    customerEmail: 'karthik.tn@gmail.com',
    city: 'Chennai',
    vehicleMake: 'Hyundai',
    vehicleModel: 'Creta 1.5 SX(O)',
    regNumber: 'TN 07 CB 4921',
    fuelType: 'Diesel',
    odometer: 48250,
    issueTags: ['AC not cooling', 'Brake vibration', 'Periodic service'],
    customIssue: 'AC takes too long to cool cabin in the afternoon sun. Slight vibrating shudder felt through brake pedal during 70+ km/h deceleration.',
    mediaUrls: [
      'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=600&auto=format&fit=crop&q=80'
    ],
    bookingDate: '2026-09-11',
    scheduledDate: '2026-09-12',
    assignedMechanic: 'S. Velmurugan',
    mechanicPhone: '+91 98420 54321',
    status: 'in_progress',
    statusNotes: 'Front disc skimming completed. Currently charging AC compressor with high-purity R134a refrigerant.',
    estimatedDeliveryTime: 'Today by 5:30 PM',
    partsUsed: [
      {
        id: 'p1',
        name: 'Bosch Premium Front Brake Pads Set',
        partNumber: 'BOS-BP-774',
        quantity: 1,
        unitPrice: 2150,
        gstRate: 18
      },
      {
        id: 'p2',
        name: 'R134a Refrigerant Gas Canister',
        partNumber: 'REF-R134-CAN',
        quantity: 1,
        unitPrice: 950,
        gstRate: 18
      },
      {
        id: 'p3',
        name: 'Mobil 1 Synthetic 5W-40 (4L)',
        partNumber: 'MOB-5W40-04',
        quantity: 1,
        unitPrice: 3450,
        gstRate: 18
      }
    ],
    laborCharges: [
      {
        id: 'l1',
        description: 'Brake Disc Machining & Caliper Overhaul',
        amount: 850,
        gstRate: 18
      },
      {
        id: 'l2',
        description: 'AC System Evacuation, Leak Test & Gas Charge',
        amount: 900,
        gstRate: 18
      },
      {
        id: 'l3',
        description: 'Periodic 50K Service Labor & Inspection',
        amount: 1200,
        gstRate: 18
      }
    ],
    discount: 300,
    isEstimateApprovedByCustomer: true,
    paymentStatus: 'Pending',
    createdAt: '2026-09-11T10:15:00.000Z'
  },
  {
    id: 'VEL-TN-2026-102',
    customerName: 'Muthu Kumar',
    customerPhone: '9443219870',
    customerEmail: 'muthu.cbe@yahoo.com',
    city: 'Coimbatore',
    vehicleMake: 'Maruti Suzuki',
    vehicleModel: 'Swift ZXI+',
    regNumber: 'TN 38 BJ 8842',
    fuelType: 'Petrol',
    odometer: 32100,
    issueTags: ['Strange noise from engine', 'Periodic service'],
    customIssue: 'Clicking sound from fan belt area when revving engine. Routine 30,000 km oil service required.',
    mediaUrls: [],
    bookingDate: '2026-09-12',
    scheduledDate: '2026-09-12',
    assignedMechanic: 'R. Vignesh',
    mechanicPhone: '+91 97890 12345',
    status: 'testing',
    statusNotes: 'Serpentine belt tensioner pulley replaced. 15 km road test underway to confirm zero vibration.',
    estimatedDeliveryTime: 'Today by 3:00 PM',
    partsUsed: [
      {
        id: 'p1',
        name: 'Maruti Genuine Oil Filter',
        partNumber: 'MGP-OF-16510',
        quantity: 1,
        unitPrice: 280,
        gstRate: 18
      },
      {
        id: 'p2',
        name: 'Idemitsu Semi-Synthetic 5W-30 (3.5L)',
        partNumber: 'IDE-5W30-35',
        quantity: 1,
        unitPrice: 1950,
        gstRate: 18
      },
      {
        id: 'p3',
        name: 'Alternator / Fan Belt Tensioner Pulley',
        partNumber: 'MGP-PUL-440',
        quantity: 1,
        unitPrice: 1100,
        gstRate: 18
      }
    ],
    laborCharges: [
      {
        id: 'l1',
        description: 'Engine Belt Replacement & Tensioner Labor',
        amount: 650,
        gstRate: 18
      },
      {
        id: 'l2',
        description: 'General Periodic Service & Underbody Wash',
        amount: 1100,
        gstRate: 18
      }
    ],
    discount: 0,
    isEstimateApprovedByCustomer: true,
    paymentStatus: 'Pending',
    createdAt: '2026-09-12T08:30:00.000Z'
  },
  {
    id: 'VEL-TN-2026-103',
    customerName: 'Anitha Sundaram',
    customerPhone: '9841199220',
    customerEmail: 'anitha.chennai@outlook.com',
    city: 'Chennai',
    vehicleMake: 'Tata',
    vehicleModel: 'Nexon EV Fearless',
    regNumber: 'TN 01 AW 9090',
    fuelType: 'EV',
    odometer: 19800,
    issueTags: ['Wheel pulling / alignment issue', 'Periodic service'],
    customIssue: 'Steering slightly veers to left on highway. Requesting EV high-voltage insulation check and 3D wheel alignment.',
    mediaUrls: [],
    bookingDate: '2026-09-10',
    scheduledDate: '2026-09-11',
    assignedMechanic: 'K. Arumugam',
    mechanicPhone: '+91 94431 67890',
    status: 'ready',
    statusNotes: '3D laser alignment completed. High-voltage battery coolant level checked. Vehicle fully foam washed and dried.',
    estimatedDeliveryTime: 'Ready for Collection',
    partsUsed: [
      {
        id: 'p1',
        name: 'EV Low-Conductivity Battery Coolant Topup',
        partNumber: 'EV-COOL-101',
        quantity: 1,
        unitPrice: 850,
        gstRate: 18
      }
    ],
    laborCharges: [
      {
        id: 'l1',
        description: '3D Laser Wheel Alignment & Electronic Balancing (4 wheels)',
        amount: 850,
        gstRate: 18
      },
      {
        id: 'l2',
        description: 'EV Diagnostic Health Scan & Brake Calliper Service',
        amount: 950,
        gstRate: 18
      },
      {
        id: 'l3',
        description: 'Premium Pressure Foam Wash & Vacuuming',
        amount: 450,
        gstRate: 18
      }
    ],
    discount: 200,
    isEstimateApprovedByCustomer: true,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI / GPay',
    createdAt: '2026-09-10T11:00:00.000Z',
    completedAt: '2026-09-11T16:45:00.000Z'
  },
  {
    id: 'VEL-TN-2026-104',
    customerName: 'Dinesh Balaji',
    customerPhone: '9790887766',
    customerEmail: 'dinesh.salem@gmail.com',
    city: 'Salem',
    vehicleMake: 'Honda',
    vehicleModel: 'City 1.5 i-VTEC',
    regNumber: 'TN 27 DA 3456',
    fuelType: 'Petrol',
    odometer: 64500,
    issueTags: ['Clutch hardness / slipping', 'AC not cooling'],
    customIssue: 'Heavy clutch pedal feel, difficult to shift into 1st and reverse gears. AC cooling diminishes in traffic.',
    mediaUrls: [],
    bookingDate: '2026-09-12',
    scheduledDate: '2026-09-13',
    status: 'estimate_pending',
    statusNotes: 'Vehicle received. Initial diagnostic shows clutch release bearing wear and weak AC condenser fan.',
    estimatedDeliveryTime: 'Tomorrow by 6:00 PM',
    partsUsed: [
      {
        id: 'p1',
        name: 'Valeo Clutch Plate & Pressure Plate Kit',
        partNumber: 'VAL-CK-HON-15',
        quantity: 1,
        unitPrice: 5400,
        gstRate: 18
      },
      {
        id: 'p2',
        name: 'Clutch Release Bearing OEM',
        partNumber: 'HON-CRB-12',
        quantity: 1,
        unitPrice: 1250,
        gstRate: 18
      }
    ],
    laborCharges: [
      {
        id: 'l1',
        description: 'Gearbox Removal, Clutch Overhaul & Flywheel Facing',
        amount: 2400,
        gstRate: 18
      },
      {
        id: 'l2',
        description: 'AC Condenser Fan Motor Service',
        amount: 600,
        gstRate: 18
      }
    ],
    discount: 0,
    isEstimateApprovedByCustomer: false, // Customer needs to approve estimate
    paymentStatus: 'Pending',
    createdAt: '2026-09-12T09:10:00.000Z'
  }
];

export const WORKSHOP_DETAILS = {
  name: "Vel Automobile Workshop",
  tamilName: "வேல் ஆட்டோமொபைல் ஒர்க்ஷாப்",
  legalName: "Vel Automobile Engineering Services Pvt. Ltd.",
  gstin: "33AAAPV1234F1Z8", // 33 is Tamil Nadu state code
  stateCode: "33 - Tamil Nadu",
  address: "Plot 42/B, Industrial Estate Bypass, Near Guindy Flyover",
  city: "Chennai, Tamil Nadu - 600032",
  phone: "+91 98420 12345",
  emergencyPhone: "+91 94431 88990",
  email: "service@velautomobiles.in",
  website: "www.velautomobiles.in",
  upiId: "velautomobiles@okhdfcbank"
};
