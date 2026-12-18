import React, { useState } from 'react';
import { 
  Car, 
  Wrench, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Phone, 
  FileText, 
  Upload, 
  X, 
  CreditCard, 
  ShieldCheck, 
  AlertCircle, 
  ChevronRight, 
  PlusCircle, 
  LogOut, 
  Check,
  User,
  ArrowRight,
  Plus,
  Edit3
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { FuelType, JobStatus, ServiceRequest, Vehicle } from '../types';
import { InvoiceModal } from './InvoiceModal';
import { BookingSuccessModal } from './BookingSuccessModal';
import { PaymentModal } from './PaymentModal';
import { calculateInvoiceTotals } from '../utils/invoiceCalculator';
import { WORKSHOP_DETAILS } from '../data/initialData';

export const CustomerPortal: React.FC = () => {
  const { 
    t, 
    language, 
    activeView,
    currentCustomer,
    customerPhone, 
    customerName, 
    isCustomerLoggedIn, 
    requestCustomerOtp,
    verifyCustomerOtp,
    logoutCustomer, 
    addCustomerVehicle,
    updateCustomerProfile,
    customerRequests, 
    selectedJobId, 
    setSelectedJobId,
    bookService,
    approveEstimate,
    markPaymentPaid
  } = useWorkshop();

  // Auth local states
  const [phoneInput, setPhoneInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [sentOtpCode, setSentOtpCode] = useState('1234');
  const [authError, setAuthError] = useState('');
  const [authInfoMsg, setAuthInfoMsg] = useState('');

  // Active portal tab
  const [activeTab, setActiveTab] = useState<'tracker' | 'vehicles' | 'booking' | 'history'>(() => {
    return activeView === 'booking' ? 'booking' : 'tracker';
  });

  React.useEffect(() => {
    if (activeView === 'booking') {
      setActiveTab('booking');
    }
  }, [activeView]);

  // Profile modal state
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editCity, setEditCity] = useState('');

  // Add Vehicle modal state
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [newVehReg, setNewVehReg] = useState('');
  const [newVehMake, setNewVehMake] = useState('Hyundai');
  const [newVehModel, setNewVehModel] = useState('');
  const [newVehFuel, setNewVehFuel] = useState<FuelType>('Petrol');
  const [newVehKm, setNewVehKm] = useState<number>(25000);
  const [addVehError, setAddVehError] = useState('');

  // Booking form states
  const [selectedVehicleReg, setSelectedVehicleReg] = useState<string>('');
  const [vehicleMake, setVehicleMake] = useState('Hyundai');
  const [vehicleModel, setVehicleModel] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [fuelType, setFuelType] = useState<FuelType>('Petrol');
  const [odometer, setOdometer] = useState<number>(35000);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Periodic service']);
  const [customIssue, setCustomIssue] = useState('');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().split('T')[0]);
  const [uploadedMedia, setUploadedMedia] = useState<string[]>([]);
  const [bookingSuccessData, setBookingSuccessData] = useState<{
    jobId: string;
    vehicleMake: string;
    vehicleModel: string;
    regNumber: string;
    scheduledDate: string;
    customerName: string;
    customerPhone: string;
    assignedMechanic: string;
  } | null>(null);

  // Invoice modal
  const [viewingInvoiceReq, setViewingInvoiceReq] = useState<ServiceRequest | null>(null);

  // Payment modal state
  const [payingJob, setPayingJob] = useState<ServiceRequest | null>(null);
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState<string | null>(null);

  // Current active job being tracked (strictly from customer's isolated requests)
  const activeJob = customerRequests.find(r => r.id === selectedJobId) || customerRequests[0];

  const commonIssueTags = [
    'Periodic service (10,000 km)',
    'Strange noise from engine',
    'AC not cooling properly',
    'Brake vibration / squeal',
    'Clutch hardness / slipping',
    'Wheel pulling / alignment issue',
    'Denting & scratch touchup',
    'Battery discharge / starting trouble',
    'Suspension thud on road bumps',
    'Water wash & foam detailing'
  ];

  // Request OTP handler
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = phoneInput.replace(/\D/g, '');
    if (clean.length !== 10) {
      setAuthError('Please enter a valid 10-digit mobile number');
      return;
    }
    const res = requestCustomerOtp(clean);
    if (res.success) {
      setOtpSent(true);
      setSentOtpCode(res.otp || '1234');
      setAuthError('');
      setAuthInfoMsg(res.message || `OTP generated: ${res.otp || '1234'}`);
    } else {
      setAuthError(res.error || 'Failed to send OTP');
    }
  };

  // Verify OTP handler
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput.trim().length < 4) {
      setAuthError('Please enter a valid 4-digit OTP');
      return;
    }
    const res = verifyCustomerOtp(phoneInput, otpInput);
    if (res.success) {
      setOtpSent(false);
      setPhoneInput('');
      setOtpInput('');
      setAuthError('');
      setAuthInfoMsg('');
    } else {
      setAuthError(res.error || 'Invalid OTP. Please try again.');
    }
  };

  const handleOpenProfileModal = () => {
    if (currentCustomer) {
      setEditName(currentCustomer.name || '');
      setEditEmail(currentCustomer.email || '');
      setEditCity(currentCustomer.city || 'Chennai');
      setShowProfileModal(true);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile({
      name: editName,
      email: editEmail,
      city: editCity
    });
    setShowProfileModal(false);
  };

  // Add Vehicle handler
  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehReg.trim() || !newVehModel.trim()) {
      setAddVehError('Please fill in vehicle registration number and model.');
      return;
    }
    try {
      addCustomerVehicle({
        registrationNumber: newVehReg.toUpperCase().trim(),
        make: newVehMake,
        model: newVehModel.trim(),
        fuelType: newVehFuel,
        odometer: Number(newVehKm) || 0
      });
      setShowAddVehicleModal(false);
      setNewVehReg('');
      setNewVehModel('');
      setAddVehError('');
    } catch (err: any) {
      setAddVehError(err.message || 'Failed to add vehicle');
    }
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const fakeUrl = URL.createObjectURL(file);
      setUploadedMedia(prev => [...prev, fakeUrl]);
    }
  };

  // Pre-fill form if existing vehicle selected
  const handleSelectCustomerVehicleForBooking = (reg: string) => {
    setSelectedVehicleReg(reg);
    if (reg === 'new') {
      setVehicleModel('');
      setRegNumber('');
      return;
    }
    const veh = currentCustomer?.vehicles.find(v => v.registrationNumber === reg);
    if (veh) {
      setVehicleMake(veh.make);
      setVehicleModel(veh.model);
      setRegNumber(veh.registrationNumber);
      setFuelType(veh.fuelType);
      if (veh.odometer) setOdometer(veh.odometer);
    }
  };

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleModel || !regNumber) {
      alert('Please fill in vehicle model and registration number.');
      return;
    }

    const newJobId = bookService({
      customerName: currentCustomer?.name || 'Customer',
      customerPhone: currentCustomer?.mobile || customerPhone || '',
      customerEmail: currentCustomer?.email,
      city: currentCustomer?.city || 'Chennai',
      vehicleMake,
      vehicleModel,
      regNumber: regNumber.toUpperCase().trim(),
      fuelType,
      odometer: Number(odometer) || 10000,
      issueTags: selectedTags,
      customIssue: customIssue || 'Periodic service inspection requested.',
      mediaUrls: uploadedMedia,
      scheduledDate,
      assignedMechanic: 'S. Velmurugan (Master Tech)',
      mechanicPhone: '+91 98420 54321',
      statusNotes: 'Booking confirmed. Awaiting vehicle arrival at workshop bay.'
    });

    setBookingSuccessData({
      jobId: newJobId,
      vehicleMake,
      vehicleModel,
      regNumber: regNumber.toUpperCase().trim(),
      scheduledDate,
      customerName: currentCustomer?.name || 'Customer',
      customerPhone: currentCustomer?.mobile || customerPhone || '',
      assignedMechanic: `${WORKSHOP_DETAILS.proprietor} (${WORKSHOP_DETAILS.proprietorTitle})`
    });
    setSelectedJobId(newJobId);
  };

  const getStepNumber = (status: JobStatus): number => {
    switch (status) {
      case 'vehicle_received':
      case 'inspection_pending':
      case 'inspection_completed': 
        return 1;
      case 'estimate_pending':
      case 'estimate_prepared':
      case 'customer_approval': 
        return 2;
      case 'in_progress': 
        return 3;
      case 'testing':
      case 'quality_check': 
        return 4;
      case 'ready':
      case 'ready_for_delivery':
      case 'completed': 
        return 5;
      default: 
        return 1;
    }
  };

  // IF NOT LOGGED IN: Render Clean Customer Authentication Screen
  if (!isCustomerLoggedIn) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-slate-950">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Header */}
          <div className="text-center space-y-2 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
              <User className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-black text-white">{t.customerLoginTitle}</h2>
            <p className="text-xs text-slate-400">
              {language === 'ta' 
                ? 'உங்கள் பதிவு செய்யப்பட்ட மொபைல் எண்ணை உள்ளிட்டு நிலையை அறியவும்' 
                : 'Enter your 10-digit mobile number to track repairs, approve estimates & view invoices'}
            </p>
          </div>

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  {t.enterMobile}
                </label>
                <div className="flex rounded-xl overflow-hidden border border-slate-700 bg-slate-950 focus-within:border-amber-500">
                  <span className="px-3.5 py-3 bg-slate-800 text-slate-300 text-sm font-semibold border-r border-slate-700 flex items-center">
                    +91
                  </span>
                  <input
                    id="customer-mobile-input"
                    type="tel"
                    maxLength={10}
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="98401 23456"
                    className="w-full bg-transparent px-4 py-3 text-white text-base tracking-wider font-mono focus:outline-none placeholder:text-slate-600"
                    autoFocus
                  />
                </div>
                {authError && (
                  <p className="text-rose-400 text-xs mt-2 font-medium">{authError}</p>
                )}
              </div>

              <button
                type="submit"
                id="customer-send-otp-btn"
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl shadow-lg transition-all"
              >
                {t.sendOtp}
              </button>

              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-center">
                <p className="text-[11px] text-slate-400">
                  💡 <span className="text-slate-300 font-semibold">Preview Mode:</span> Physical SMS gateway is not connected. Clicking above will generate instant OTP <span className="text-amber-400 font-mono font-bold">1234</span> on screen.
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {/* Active OTP simulation callout */}
              <div className="p-4 bg-emerald-950/70 border border-emerald-500/40 rounded-2xl text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-300 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Verification Code Ready</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpInput('');
                      setAuthError('');
                    }}
                    className="text-slate-400 hover:text-white underline text-[11px]"
                  >
                    Change Number
                  </button>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  No cellular SMS sent to physical SIM. Your simulated login code is:
                </p>
                <div className="flex items-center justify-between bg-slate-950/90 p-2.5 rounded-xl border border-emerald-500/30">
                  <span className="text-xl font-bold font-mono tracking-widest text-emerald-300 px-2">
                    {sentOtpCode}
                  </span>
                  <button
                    type="button"
                    id="customer-autofill-otp-btn"
                    onClick={() => {
                      setOtpInput(sentOtpCode);
                      setAuthError('');
                    }}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors shadow"
                  >
                    <span>⚡ Auto-fill {sentOtpCode}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Enter 4-Digit Verification Code
                </label>
                <input
                  id="customer-otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="1234"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-center text-white text-2xl tracking-[0.5em] font-mono focus:outline-none focus:border-amber-500"
                  autoFocus
                />
                {authError && (
                  <p className="text-rose-400 text-xs mt-2 font-medium">{authError}</p>
                )}
              </div>

              <button
                type="submit"
                id="customer-verify-otp-btn"
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-lg transition-all"
              >
                {t.verifyOtp}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSentOtpCode('1234');
                    setAuthInfoMsg(`New OTP sent to +91 ${phoneInput}`);
                  }}
                  className="text-xs text-slate-400 hover:text-amber-400 transition-colors"
                >
                  Didn't receive code? Reset OTP
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Calculate current active job estimate totals
  const activeTotals = activeJob ? calculateInvoiceTotals(activeJob) : null;
  const currentStep = activeJob ? getStepNumber(activeJob.status) : 1;

  // LOGGED IN CUSTOMER PORTAL
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Customer Header Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-xl shadow-lg shadow-amber-500/20">
              {currentCustomer?.name ? currentCustomer.name.charAt(0) : 'C'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-white">{currentCustomer?.name || 'Customer'}</h1>
                <button 
                  onClick={handleOpenProfileModal}
                  title="Edit Profile"
                  className="p-1 text-slate-400 hover:text-amber-400 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-full">
                  Verified Motorist
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                +91 {currentCustomer?.mobile} • ID: {currentCustomer?.customerId} • {currentCustomer?.city || 'Tamil Nadu'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="customer-new-book-btn"
              onClick={() => setActiveTab('booking')}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t.bookNewService}</span>
            </button>

            <button
              id="customer-logout-btn"
              onClick={logoutCustomer}
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Global Notification Banner if Payment Successful */}
        {paymentSuccessMsg && (
          <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500 text-emerald-300 text-sm flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{paymentSuccessMsg}</span>
            </div>
            <button onClick={() => setPaymentSuccessMsg(null)} className="text-emerald-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Portal Tabs Bar */}
        <div className="flex border-b border-slate-800 space-x-2 sm:space-x-8 overflow-x-auto">
          <button
            id="tab-tracker-btn"
            onClick={() => setActiveTab('tracker')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'tracker'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{t.liveRepairTracker}</span>
            {activeJob && (
              <span className="px-2 py-0.5 bg-slate-800 rounded text-xs font-mono text-slate-300">
                {activeJob.regNumber}
              </span>
            )}
          </button>

          <button
            id="tab-vehicles-btn"
            onClick={() => setActiveTab('vehicles')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'vehicles'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Car className="w-4 h-4" />
            <span>My Vehicles ({currentCustomer?.vehicles.length || 0})</span>
          </button>

          <button
            id="tab-booking-btn"
            onClick={() => setActiveTab('booking')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'booking'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>{t.bookNewService}</span>
          </button>

          <button
            id="tab-history-btn"
            onClick={() => setActiveTab('history')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'history'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{t.pastRepairs} ({customerRequests.length})</span>
          </button>
        </div>

        {/* TAB 1: LIVE REPAIR TRACKER (STRICTLY FOR CURRENT CUSTOMER) */}
        {activeTab === 'tracker' && (
          <div className="space-y-8">
            {activeJob ? (
              <div className="space-y-6">
                {/* Vehicle Selection Bar if user has multiple cars */}
                {customerRequests.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-2">
                    <span className="text-xs text-slate-400 font-semibold shrink-0">Select Vehicle:</span>
                    {customerRequests.map(req => (
                      <button
                        key={req.id}
                        onClick={() => setSelectedJobId(req.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold shrink-0 border transition-all ${
                          req.id === activeJob.id
                            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow'
                            : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                        }`}
                      >
                        {req.regNumber} ({req.vehicleModel})
                      </button>
                    ))}
                  </div>
                )}

                {/* Main Card: Vehicle Status */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-8">
                  {/* Top info */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-800">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xl sm:text-2xl font-black text-amber-400 bg-slate-950 px-3 py-1 rounded-xl border border-slate-800 tracking-wider">
                          {activeJob.regNumber}
                        </span>
                        <h3 className="text-xl font-bold text-white">
                          {activeJob.vehicleMake} {activeJob.vehicleModel}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-400 mt-2 flex items-center gap-3">
                        <span>Job Card: <b className="font-mono text-slate-200">{activeJob.id}</b></span>
                        <span>•</span>
                        <span>Odometer: <b className="text-slate-200">{activeJob.odometer.toLocaleString('en-IN')} KM</b></span>
                        <span>•</span>
                        <span>Fuel: <b className="text-slate-200">{activeJob.fuelType}</b></span>
                      </p>
                    </div>

                    <div className="text-left sm:text-right space-y-1">
                      <span className="text-[11px] text-slate-400 block font-medium">Estimated Delivery</span>
                      <p className="text-sm sm:text-base font-bold text-amber-400 font-mono">
                        {activeJob.estimatedDeliveryTime || 'Under Inspection'}
                      </p>
                    </div>
                  </div>

                  {/* 5-STEP VISUAL TRACKER */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                        {t.liveRepairTracker}
                      </h4>
                      <span className="text-xs font-bold text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30">
                        Step {currentStep} of 5
                      </span>
                    </div>

                    {/* Progress Steps Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      {/* Step 1 */}
                      <div className={`p-4 rounded-2xl border transition-all ${
                        currentStep >= 1
                          ? 'bg-slate-800/90 border-amber-500/50 shadow-md'
                          : 'bg-slate-950/40 border-slate-800/60 opacity-60'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            currentStep > 1 ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500 text-slate-950'
                          }`}>
                            {currentStep > 1 ? <Check className="w-4 h-4 stroke-[3]" /> : '1'}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">Received</span>
                        </div>
                        <h5 className="font-bold text-xs text-white leading-snug">{t.step1}</h5>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{t.step1Desc}</p>
                      </div>

                      {/* Step 2 */}
                      <div className={`p-4 rounded-2xl border transition-all ${
                        currentStep >= 2
                          ? 'bg-slate-800/90 border-amber-500/50 shadow-md'
                          : 'bg-slate-950/40 border-slate-800/60 opacity-60'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            currentStep > 2 ? 'bg-emerald-500 text-slate-950' : currentStep === 2 ? 'bg-amber-500 text-slate-950 animate-pulse' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {currentStep > 2 ? <Check className="w-4 h-4 stroke-[3]" /> : '2'}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">Estimate</span>
                        </div>
                        <h5 className="font-bold text-xs text-white leading-snug">{t.step2}</h5>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{t.step2Desc}</p>
                      </div>

                      {/* Step 3 */}
                      <div className={`p-4 rounded-2xl border transition-all ${
                        currentStep >= 3
                          ? 'bg-slate-800/90 border-amber-500/50 shadow-md'
                          : 'bg-slate-950/40 border-slate-800/60 opacity-60'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            currentStep > 3 ? 'bg-emerald-500 text-slate-950' : currentStep === 3 ? 'bg-amber-500 text-slate-950 animate-pulse' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {currentStep > 3 ? <Check className="w-4 h-4 stroke-[3]" /> : '3'}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">In Progress</span>
                        </div>
                        <h5 className="font-bold text-xs text-white leading-snug">{t.step3}</h5>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{t.step3Desc}</p>
                      </div>

                      {/* Step 4 */}
                      <div className={`p-4 rounded-2xl border transition-all ${
                        currentStep >= 4
                          ? 'bg-slate-800/90 border-amber-500/50 shadow-md'
                          : 'bg-slate-950/40 border-slate-800/60 opacity-60'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            currentStep > 4 ? 'bg-emerald-500 text-slate-950' : currentStep === 4 ? 'bg-amber-500 text-slate-950 animate-pulse' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {currentStep > 4 ? <Check className="w-4 h-4 stroke-[3]" /> : '4'}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">Quality Check</span>
                        </div>
                        <h5 className="font-bold text-xs text-white leading-snug">{t.step4}</h5>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{t.step4Desc}</p>
                      </div>

                      {/* Step 5 */}
                      <div className={`p-4 rounded-2xl border transition-all ${
                        currentStep >= 5
                          ? 'bg-slate-800/90 border-emerald-500/50 shadow-md'
                          : 'bg-slate-950/40 border-slate-800/60 opacity-60'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            currentStep === 5 ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {currentStep === 5 ? <Check className="w-4 h-4 stroke-[3]" /> : '5'}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">Ready / Done</span>
                        </div>
                        <h5 className="font-bold text-xs text-white leading-snug">{t.step5}</h5>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{t.step5Desc}</p>
                      </div>
                    </div>

                    {/* Progress line bar */}
                    <div className="relative w-full h-2.5 bg-slate-800 rounded-full overflow-hidden mt-4">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-all duration-500 rounded-full"
                        style={{ width: `${(currentStep / 5) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Status Notes from Workshop */}
                  {activeJob.statusNotes && (
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
                      <div>
                        <span className="font-bold block uppercase tracking-wider text-[10px] text-amber-400">
                          Workshop Supervisor Log Update:
                        </span>
                        <p className="mt-0.5 leading-relaxed text-slate-200">{activeJob.statusNotes}</p>
                      </div>
                    </div>
                  )}

                  {/* ESTIMATE APPROVAL SECTION (IF PENDING ESTIMATE APPROVAL) */}
                  {!activeJob.isEstimateApprovedByCustomer && activeTotals && (
                    <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-900 border-2 border-amber-500/60 shadow-xl space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm">Service Estimate Awaiting Your Approval</h4>
                            <p className="text-xs text-slate-400">Review parts and labor charges below and authorize work</p>
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-bold">
                          Approval Required
                        </span>
                      </div>

                      {/* Estimate itemized preview */}
                      <div className="border border-slate-800 rounded-xl overflow-hidden text-xs">
                        <table className="w-full text-left">
                          <thead className="bg-slate-800 text-slate-300">
                            <tr>
                              <th className="p-2.5">Item / Service Description</th>
                              <th className="p-2.5 text-center">Type</th>
                              <th className="p-2.5 text-right">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800 text-slate-300">
                            {activeJob.partsUsed.map(p => (
                              <tr key={p.id}>
                                <td className="p-2.5 font-medium text-white">{p.name} (Qty: {p.quantity})</td>
                                <td className="p-2.5 text-center text-slate-400">Part</td>
                                <td className="p-2.5 text-right font-mono">₹{(p.unitPrice * p.quantity).toLocaleString('en-IN')}</td>
                              </tr>
                            ))}
                            {activeJob.laborCharges.map(l => (
                              <tr key={l.id}>
                                <td className="p-2.5 font-medium text-white">{l.description}</td>
                                <td className="p-2.5 text-center text-slate-400">Labor</td>
                                <td className="p-2.5 text-right font-mono">₹{l.amount.toLocaleString('en-IN')}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2">
                        <div>
                          <p className="text-xs text-slate-400">Total Estimated Cost (with 18% GST):</p>
                          <p className="text-xl font-black text-amber-400 font-mono">
                            ₹{activeTotals.grandTotal.toLocaleString('en-IN')}
                          </p>
                        </div>

                        <div className="flex gap-3 w-full sm:w-auto">
                          <button
                            id="customer-approve-estimate-btn"
                            onClick={() => {
                              const ok = approveEstimate(activeJob.id);
                              if (ok) {
                                alert('Thank you! Estimate approved. Mechanics will now begin service.');
                              }
                            }}
                            className="flex-1 sm:flex-initial px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Approve Estimate & Authorize Work</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Assigned Mechanic & Payment Actions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
                    {/* Chief Mechanic */}
                    <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                        <Wrench className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 uppercase font-semibold block">
                          Assigned Workshop Master Tech
                        </span>
                        <p className="font-bold text-white text-sm">
                          {activeJob.assignedMechanic || 'S. Velmurugan (Chief Supervisor)'}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Phone className="w-3 h-3 text-amber-400" />
                          <a href={`tel:${activeJob.mechanicPhone || '+919842054321'}`} className="text-xs text-amber-400 font-mono hover:underline">
                            {activeJob.mechanicPhone || '+91 98420 54321'}
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Bill / Payment Actions */}
                    <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between gap-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Payment Status:</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                          activeJob.paymentStatus === 'Paid'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {activeJob.paymentStatus}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          id="view-job-invoice-btn"
                          onClick={() => setViewingInvoiceReq(activeJob)}
                          className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
                        >
                          <FileText className="w-4 h-4 text-amber-400" />
                          <span>{t.viewBill}</span>
                        </button>

                        {activeJob.paymentStatus !== 'Paid' && (
                          <button
                            id="pay-job-bill-btn"
                            onClick={() => setPayingJob(activeJob)}
                            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow"
                          >
                            <CreditCard className="w-4 h-4" />
                            <span>Pay via UPI / Card</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-4">
                <Car className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-lg font-bold text-white">No Active Service In Bay</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  You do not have any vehicle currently in progress at {WORKSHOP_DETAILS.name}. Book a service or view registered vehicles below.
                </p>
                <button
                  onClick={() => setActiveTab('booking')}
                  className="px-6 py-3 bg-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow"
                >
                  {t.bookNewService}
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MY VEHICLES (DATA ISOLATED) */}
        {activeTab === 'vehicles' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-xl font-bold text-white">My Registered Vehicles</h3>
                <p className="text-xs text-slate-400">
                  Vehicles registered under your mobile account (+91 {currentCustomer?.mobile})
                </p>
              </div>
              <button
                onClick={() => setShowAddVehicleModal(true)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shadow"
              >
                <Plus className="w-4 h-4" />
                <span>Add Another Vehicle</span>
              </button>
            </div>

            {(!currentCustomer?.vehicles || currentCustomer.vehicles.length === 0) ? (
              <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-3xl text-slate-400 text-xs space-y-3">
                <p>No vehicles added yet to your profile.</p>
                <button
                  onClick={() => setShowAddVehicleModal(true)}
                  className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs"
                >
                  + Register Your First Car
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {currentCustomer.vehicles.map((veh) => {
                  const hasActiveJob = customerRequests.some(
                    r => r.regNumber.replace(/[\s-]/g, '') === veh.registrationNumber.replace(/[\s-]/g, '') &&
                    r.status !== 'completed'
                  );
                  return (
                    <div
                      key={veh.vehicleId}
                      className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 hover:border-slate-700 transition-all shadow"
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 bg-slate-950 font-mono font-black text-amber-400 text-sm rounded-xl border border-slate-800">
                          {veh.registrationNumber}
                        </span>
                        {hasActiveJob ? (
                          <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold rounded-full">
                            In Bay
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-slate-800 text-slate-400 text-[10px] font-medium rounded-full">
                            Idle
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="font-bold text-white text-base">{veh.make} {veh.model}</h4>
                        <p className="text-xs text-slate-400 font-mono mt-1">
                          Fuel: {veh.fuelType} • {veh.odometer ? `${veh.odometer.toLocaleString('en-IN')} KM` : 'Odometer not logged'}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-800/80 flex gap-2">
                        <button
                          onClick={() => {
                            handleSelectCustomerVehicleForBooking(veh.registrationNumber);
                            setActiveTab('booking');
                          }}
                          className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
                        >
                          Book Service
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: BOOK NEW SERVICE */}
        {activeTab === 'booking' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8">
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white">{t.bookNewService}</h3>
              <p className="text-xs text-slate-400">
                Select your car or enter vehicle details. Our service advisors will perform diagnostic inspection upon bay arrival.
              </p>
            </div>

            {/* Quick selector from registered vehicles */}
            {currentCustomer && currentCustomer.vehicles.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Select Registered Vehicle:
                </span>
                <div className="flex flex-wrap gap-2">
                  {currentCustomer.vehicles.map((v) => (
                    <button
                      key={v.vehicleId}
                      type="button"
                      onClick={() => handleSelectCustomerVehicleForBooking(v.registrationNumber)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                        selectedVehicleReg === v.registrationNumber
                          ? 'bg-amber-500 text-slate-950 border-amber-500 shadow'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      {v.registrationNumber} ({v.model})
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleSelectCustomerVehicleForBooking('new')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      selectedVehicleReg === 'new'
                        ? 'bg-amber-500 text-slate-950 border-amber-500 shadow'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    + Enter Different Vehicle
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleCreateBooking} className="space-y-6">
              {/* Vehicle Specs Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Vehicle Make */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Vehicle Brand / Make
                  </label>
                  <select
                    id="booking-make-select"
                    value={vehicleMake}
                    onChange={(e) => setVehicleMake(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-sm focus:outline-none focus:border-amber-500"
                  >
                    <option value="Hyundai">Hyundai</option>
                    <option value="Maruti Suzuki">Maruti Suzuki</option>
                    <option value="Tata Motors">Tata Motors</option>
                    <option value="Mahindra">Mahindra</option>
                    <option value="Honda">Honda</option>
                    <option value="Toyota">Toyota</option>
                    <option value="Kia">Kia</option>
                    <option value="Volkswagen">Volkswagen</option>
                    <option value="Skoda">Skoda</option>
                    <option value="MG">MG Motor</option>
                    <option value="Other">Other Brand</option>
                  </select>
                </div>

                {/* Vehicle Model */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Model & Variant
                  </label>
                  <input
                    id="booking-model-input"
                    type="text"
                    required
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="e.g. Creta 1.5 SX / Swift ZXI"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-sm focus:outline-none focus:border-amber-500 placeholder:text-slate-600"
                  />
                </div>

                {/* Registration Number (Tamil Nadu) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Registration No (TN Plate)
                  </label>
                  <div className="relative">
                    <input
                      id="booking-reg-input"
                      type="text"
                      required
                      value={regNumber}
                      onChange={(e) => setRegNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. TN 07 CB 4921"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-sm font-mono tracking-wider uppercase focus:outline-none focus:border-amber-500 placeholder:text-slate-600"
                    />
                    <span className="absolute right-2.5 top-3 text-[10px] font-bold text-amber-400 font-mono bg-amber-500/10 px-1.5 py-0.5 rounded">
                      TN
                    </span>
                  </div>
                </div>

                {/* Fuel Type */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Fuel Type
                  </label>
                  <select
                    id="booking-fuel-select"
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value as FuelType)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-sm focus:outline-none focus:border-amber-500"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="EV">EV (Electric)</option>
                    <option value="CNG">CNG / Hybrid</option>
                  </select>
                </div>
              </div>

              {/* Odometer & Preferred Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Odometer Reading (KM)
                  </label>
                  <input
                    id="booking-odometer-input"
                    type="number"
                    value={odometer}
                    onChange={(e) => setOdometer(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-sm font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Preferred Drop-off Date
                  </label>
                  <input
                    id="booking-date-input"
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Common Issue Clickable Tags */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Select Common Issues (Click to toggle):
                </label>
                <div className="flex flex-wrap gap-2">
                  {commonIssueTags.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 border-amber-500 font-bold shadow'
                            : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Issue Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Detailed Issue Description & Specific Complaints
                </label>
                <textarea
                  id="booking-custom-issue-input"
                  rows={3}
                  value={customIssue}
                  onChange={(e) => setCustomIssue(e.target.value)}
                  placeholder="Describe when the noise happens, vibration at high speed, AC smell, dent repair locations, etc."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-white text-sm focus:outline-none focus:border-amber-500 placeholder:text-slate-600"
                />
              </div>

              {/* Photo & Video Upload */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Upload Photo or Short Video of Damage / Issue (Optional)
                </label>

                <div className="border-2 border-dashed border-slate-800 hover:border-slate-700 rounded-2xl p-6 text-center bg-slate-950/40 transition-colors">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Upload className="w-8 h-8 text-amber-400" />
                    <p className="text-xs text-slate-300 font-medium">
                      Select damaged panel photos or inspection videos from your device
                    </p>
                    <p className="text-[11px] text-slate-500">Supports JPG, PNG, MP4 up to 25MB</p>

                    <div className="flex gap-2 pt-2">
                      <label className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl cursor-pointer transition-colors border border-slate-700">
                        Choose File
                        <input
                          type="file"
                          accept="image/*,video/*"
                          onChange={handleMediaUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Uploaded media previews */}
                  {uploadedMedia.length > 0 && (
                    <div className="flex flex-wrap gap-3 pt-4 justify-center">
                      {uploadedMedia.map((url, idx) => (
                        <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-700">
                          <img src={url} alt="Damage Preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setUploadedMedia(uploadedMedia.filter((_, i) => i !== idx))}
                            className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-900/80 text-rose-400 hover:text-white"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-slate-800 flex justify-end">
                <button
                  type="submit"
                  id="submit-service-booking-btn"
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{t.confirmBooking}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: SERVICE HISTORY & PAST INVOICES */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-white">{t.pastRepairs}</h3>
                <p className="text-xs text-slate-400">Complete historical service logs and verified tax invoices</p>
              </div>
            </div>

            <div className="space-y-4">
              {customerRequests.length === 0 ? (
                <div className="p-8 text-center bg-slate-900 rounded-3xl border border-slate-800 text-slate-400 text-xs">
                  No service records found for your account (+91 {currentCustomer?.mobile}).
                </div>
              ) : (
                customerRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-6 bg-slate-900 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-0.5 bg-slate-950 font-mono font-bold text-amber-400 text-sm rounded-lg border border-slate-800">
                          {req.regNumber}
                        </span>
                        <h4 className="text-base font-bold text-white">
                          {req.vehicleMake} {req.vehicleModel}
                        </h4>
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          req.status === 'ready' || req.status === 'ready_for_delivery' || req.status === 'completed'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {req.status.replace(/_/g, ' ')}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {req.issueTags.map((tag, idx) => (
                          <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {tag}
                          </span>
                        ))}
                      </div>

                      <p className="text-xs text-slate-400">
                        Date: {req.bookingDate} • Job Card: <span className="font-mono text-slate-300">{req.id}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                      <button
                        onClick={() => {
                          setSelectedJobId(req.id);
                          setActiveTab('tracker');
                        }}
                        className="flex-1 md:flex-initial px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
                      >
                        Live Tracker
                      </button>

                      <button
                        onClick={() => setViewingInvoiceReq(req)}
                        className="flex-1 md:flex-initial px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Tax Invoice</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Profile Edit Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Update Customer Profile</h3>
              <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">City / Region (Tamil Nadu)</label>
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  placeholder="Chennai, Coimbatore, Madurai..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Vehicle Modal */}
      {showAddVehicleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Add Another Vehicle</h3>
              <button onClick={() => setShowAddVehicleModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddVehicle} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Registration Number (e.g. TN 07 CB 4921)
                </label>
                <input
                  type="text"
                  required
                  value={newVehReg}
                  onChange={(e) => setNewVehReg(e.target.value.toUpperCase())}
                  placeholder="TN 07 CB 4921"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-sm font-mono uppercase focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Make / Brand</label>
                  <select
                    value={newVehMake}
                    onChange={(e) => setNewVehMake(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    <option value="Hyundai">Hyundai</option>
                    <option value="Maruti Suzuki">Maruti Suzuki</option>
                    <option value="Tata Motors">Tata Motors</option>
                    <option value="Mahindra">Mahindra</option>
                    <option value="Honda">Honda</option>
                    <option value="Toyota">Toyota</option>
                    <option value="Kia">Kia</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Model</label>
                  <input
                    type="text"
                    required
                    value={newVehModel}
                    onChange={(e) => setNewVehModel(e.target.value)}
                    placeholder="e.g. Swift ZXI"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Fuel</label>
                  <select
                    value={newVehFuel}
                    onChange={(e) => setNewVehFuel(e.target.value as FuelType)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="EV">EV</option>
                    <option value="CNG">CNG</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Current Odometer (KM)</label>
                  <input
                    type="number"
                    value={newVehKm}
                    onChange={(e) => setNewVehKm(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-xs font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {addVehError && <p className="text-rose-400 text-xs">{addVehError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddVehicleModal(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl"
                >
                  Save Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Success Confirmation Modal */}
      {bookingSuccessData && (
        <BookingSuccessModal
          jobId={bookingSuccessData.jobId}
          vehicleMake={bookingSuccessData.vehicleMake}
          vehicleModel={bookingSuccessData.vehicleModel}
          regNumber={bookingSuccessData.regNumber}
          scheduledDate={bookingSuccessData.scheduledDate}
          customerName={bookingSuccessData.customerName}
          customerPhone={bookingSuccessData.customerPhone}
          assignedMechanic={bookingSuccessData.assignedMechanic}
          onClose={() => setBookingSuccessData(null)}
          onViewTracker={() => {
            setBookingSuccessData(null);
            setActiveTab('tracker');
          }}
        />
      )}

      {/* UPI / Cards Payment Gateway Modal */}
      {payingJob && (
        <PaymentModal
          request={payingJob}
          onClose={() => setPayingJob(null)}
          onPaymentComplete={(method, txId) => {
            markPaymentPaid(payingJob.id, method, txId);
            setPaymentSuccessMsg(`Payment of ₹${(calculateInvoiceTotals(payingJob).grandTotal).toLocaleString('en-IN')} verified via ${method} (Ref: ${txId}).`);
            setPayingJob(null);
          }}
        />
      )}

      {/* Invoice Modal Preview */}
      {viewingInvoiceReq && (
        <InvoiceModal
          request={viewingInvoiceReq}
          onClose={() => setViewingInvoiceReq(null)}
        />
      )}
    </div>
  );
};
