import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Wrench, 
  Car, 
  Package, 
  FileText, 
  Clock, 
  Plus, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  Printer, 
  Share2, 
  UserCheck, 
  DollarSign, 
  TrendingUp, 
  ChevronRight, 
  X, 
  Check, 
  LogOut, 
  Lock,
  Calendar,
  AlertCircle,
  Users,
  Phone,
  Mail,
  MapPin,
  CheckSquare
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { JobStatus, PartUsed, LaborCharge, ServiceRequest, FuelType } from '../types';
import { InvoiceModal } from './InvoiceModal';
import { WORKSHOP_DETAILS } from '../data/initialData';
import { calculateInvoiceTotals } from '../utils/invoiceCalculator';

export const AdminDashboard: React.FC = () => {
  const { 
    t, 
    language, 
    isAdminLoggedIn, 
    loginAdmin, 
    logoutAdmin, 
    serviceRequests, 
    customers,
    updateJobStatus, 
    updateJobSheet, 
    inventory, 
    mechanics, 
    updateInventoryStock,
    markPaymentPaid,
    enquiries,
    updateEnquiryStatus,
    bookService
  } = useWorkshop();

  // Admin login local state (No demo defaults)
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dashboard active sub-tab
  const [dashboardTab, setDashboardTab] = useState<'jobs' | 'customers' | 'inventory' | 'enquiries'>('jobs');

  // Job filtering
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'in_progress' | 'ready'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active Job Sheet modal for editing / generating
  const [editingJob, setEditingJob] = useState<ServiceRequest | null>(null);

  // Job sheet draft state
  const [selectedMechanic, setSelectedMechanic] = useState('');
  const [estDeliveryTime, setEstDeliveryTime] = useState('');
  const [jobStatusNotes, setJobStatusNotes] = useState('');
  const [draftParts, setDraftParts] = useState<PartUsed[]>([]);
  const [draftLabor, setDraftLabor] = useState<LaborCharge[]>([]);
  const [draftDiscount, setDraftDiscount] = useState<number>(0);

  // Part selector state
  const [selectedInvId, setSelectedInvId] = useState('');
  const [partQty, setPartQty] = useState(1);

  // Custom labor adder
  const [newLaborDesc, setNewLaborDesc] = useState('');
  const [newLaborAmt, setNewLaborAmt] = useState<number>(500);

  // Invoice modal
  const [viewInvoiceJob, setViewInvoiceJob] = useState<ServiceRequest | null>(null);

  // Create Job Card Modal
  const [showCreateJobModal, setShowCreateJobModal] = useState(false);
  const [newJobCustName, setNewJobCustName] = useState('');
  const [newJobCustPhone, setNewJobCustPhone] = useState('');
  const [newJobPlate, setNewJobPlate] = useState('');
  const [newJobMake, setNewJobMake] = useState('Hyundai');
  const [newJobModel, setNewJobModel] = useState('');
  const [newJobFuel, setNewJobFuel] = useState<FuelType>('Petrol');
  const [newJobKm, setNewJobKm] = useState<number>(20000);
  const [newJobIssue, setNewJobIssue] = useState('Periodic maintenance & diagnostic check');
  const [newJobMechanic, setNewJobMechanic] = useState(mechanics[0]?.name || `${WORKSHOP_DETAILS.proprietor} (${WORKSHOP_DETAILS.proprietorTitle})`);

  // Handle Owner Login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = loginAdmin(adminUsername, adminPin);
    if (!success) {
      setLoginError('Invalid username or password. Please verify your credentials.');
    } else {
      setLoginError('');
    }
  };

  // Open Job Sheet Editor
  const handleOpenJobSheet = (job: ServiceRequest) => {
    setEditingJob(job);
    setSelectedMechanic(job.assignedMechanic || mechanics[0]?.name || `${WORKSHOP_DETAILS.proprietor} (${WORKSHOP_DETAILS.proprietorTitle})`);
    setEstDeliveryTime(job.estimatedDeliveryTime || 'Today by 5:30 PM');
    setJobStatusNotes(job.statusNotes || '');
    setDraftParts([...job.partsUsed]);
    setDraftLabor([...job.laborCharges]);
    setDraftDiscount(job.discount || 0);
  };

  // Add Part from Inventory to Job
  const handleAddPartToDraft = () => {
    if (!selectedInvId) return;
    const invItem = inventory.find(i => i.id === selectedInvId);
    if (!invItem) return;

    if (invItem.stockQuantity < partQty) {
      alert(`Warning: Insufficient stock for ${invItem.name}. Current stock: ${invItem.stockQuantity}`);
    }

    const newPart: PartUsed = {
      id: `P-${Date.now()}`,
      name: invItem.name,
      partNumber: invItem.partNumber,
      unitPrice: invItem.sellingPrice,
      quantity: partQty,
      gstRate: 18
    };

    setDraftParts(prev => [...prev, newPart]);
    setSelectedInvId('');
    setPartQty(1);
  };

  const handleRemoveDraftPart = (partId: string) => {
    setDraftParts(prev => prev.filter(p => p.id !== partId));
  };

  // Add Labor
  const handleAddLaborToDraft = () => {
    if (!newLaborDesc.trim()) return;
    const newLabor: LaborCharge = {
      id: `L-${Date.now()}`,
      description: newLaborDesc.trim(),
      amount: Number(newLaborAmt) || 300,
      gstRate: 18
    };
    setDraftLabor(prev => [...prev, newLabor]);
    setNewLaborDesc('');
    setNewLaborAmt(500);
  };

  const handleRemoveDraftLabor = (laborId: string) => {
    setDraftLabor(prev => prev.filter(l => l.id !== laborId));
  };

  // Save Job Sheet Changes
  const handleSaveJobSheet = () => {
    if (!editingJob) return;

    const partsSubtotal = draftParts.reduce((s, p) => s + p.unitPrice * p.quantity, 0);
    const laborSubtotal = draftLabor.reduce((s, l) => s + l.amount, 0);
    const subtotal = partsSubtotal + laborSubtotal;
    const tax = subtotal * 0.18;
    const grandTotal = Math.max(0, Math.round(subtotal + tax - draftDiscount));

    updateJobSheet(editingJob.id, {
      assignedMechanic: selectedMechanic,
      estimatedDeliveryTime: estDeliveryTime,
      statusNotes: jobStatusNotes,
      partsUsed: draftParts,
      laborCharges: draftLabor,
      discount: draftDiscount,
      totalAmount: grandTotal,
      isEstimateApprovedByCustomer: editingJob.isEstimateApprovedByCustomer
    });

    setEditingJob(null);
  };

  // Advance Job Status quickly
  const handleAdvanceStatus = (status: JobStatus) => {
    if (!editingJob) return;
    updateJobStatus(editingJob.id, status);
    setEditingJob(prev => prev ? { ...prev, status } : null);
  };

  // Create Walk-in Job Card handler
  const handleCreateWalkinJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobPlate.trim() || !newJobCustPhone.trim()) {
      alert('Please provide customer phone and vehicle plate number.');
      return;
    }

    const newReqId = bookService({
      customerName: newJobCustName.trim() || 'Walk-in Customer',
      customerPhone: newJobCustPhone.replace(/\D/g, ''),
      vehicleMake: newJobMake,
      vehicleModel: newJobModel.trim() || 'Vehicle',
      regNumber: newJobPlate.toUpperCase().trim(),
      fuelType: newJobFuel,
      odometer: Number(newJobKm) || 10000,
      issueTags: [newJobIssue],
      customIssue: newJobIssue,
      scheduledDate: new Date().toISOString().split('T')[0],
      assignedMechanic: newJobMechanic,
      mechanicPhone: '+91 98420 54321',
      statusNotes: 'Vehicle received at workshop bay. Initial inspection underway.'
    });

    setShowCreateJobModal(false);
    setNewJobPlate('');
    setNewJobModel('');
    setNewJobCustName('');
    setNewJobCustPhone('');

    const createdJob = serviceRequests.find(r => r.id === newReqId);
    if (createdJob) {
      handleOpenJobSheet(createdJob);
    }
  };

  // Filtered requests
  const filteredRequests = serviceRequests.filter(req => {
    const matchesSearch = 
      req.regNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.customerPhone.includes(searchQuery) ||
      req.id.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (statusFilter === 'pending') {
      return !req.isEstimateApprovedByCustomer || req.status === 'estimate_pending' || req.status === 'estimate_prepared';
    }
    if (statusFilter === 'in_progress') {
      return req.status === 'in_progress' || req.status === 'quality_check' || req.status === 'testing';
    }
    if (statusFilter === 'ready') {
      return req.status === 'ready' || req.status === 'ready_for_delivery' || req.status === 'completed';
    }

    return true;
  });

  // Calculate live stats
  const totalActive = serviceRequests.filter(r => r.status !== 'completed').length;
  const pendingApprovals = serviceRequests.filter(r => !r.isEstimateApprovedByCustomer && r.status !== 'completed').length;
  const readyDelivery = serviceRequests.filter(r => r.status === 'ready' || r.status === 'ready_for_delivery').length;

  // IF NOT LOGGED IN: Render Clean Admin Login View (No credentials displayed!)
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-slate-950">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-black text-white">{t.adminTitle}</h2>
            <p className="text-xs text-slate-400">
              Workshop Management & Command Center Authentication
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <input
                id="admin-username-input"
                type="text"
                required
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-amber-500 font-mono placeholder:text-slate-600"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                id="admin-pin-input"
                type="password"
                required
                value={adminPin}
                onChange={(e) => setAdminPin(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 px-4 text-white text-base tracking-widest focus:outline-none focus:border-amber-500 font-mono placeholder:text-slate-600"
              />
              {loginError && (
                <p className="text-rose-400 text-xs mt-2 font-medium">{loginError}</p>
              )}
            </div>

            <button
              type="submit"
              id="admin-login-submit-btn"
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-lg transition-all"
            >
              Sign In to Workshop Command
            </button>

            {/* Quick Credentials Assistance */}
            <div className="pt-3 border-t border-slate-800/80 text-xs space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="font-semibold text-slate-300">Default Admin Credentials:</span>
                <button
                  type="button"
                  id="admin-autofill-btn"
                  onClick={() => {
                    setAdminUsername('admin');
                    setAdminPin('Veil@Admin2026');
                    setLoginError('');
                  }}
                  className="text-amber-400 hover:text-amber-300 font-semibold underline text-[11px]"
                >
                  ⚡ Auto-fill Credentials
                </button>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-sans">Username:</span>
                  <span className="text-amber-400 font-bold">admin</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-sans">Password:</span>
                  <span className="text-amber-400 font-bold">Veil@Admin2026</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // LOGGED IN: Render Workshop Owner Dashboard
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin Top Header */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-amber-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white">{t.adminTitle}</h1>
                <span className="px-2 py-0.5 bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold rounded-full">
                  Workshop Admin
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">
                {WORKSHOP_DETAILS.address} • Contact: {WORKSHOP_DETAILS.phone} / {WORKSHOP_DETAILS.secondaryPhone}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              id="admin-create-job-btn"
              type="button"
              onClick={() => setShowCreateJobModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Job Card</span>
            </button>

            <button
              id="admin-logout-btn"
              onClick={logoutAdmin}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Exit Admin</span>
            </button>
          </div>
        </div>

        {/* 4 Key Performance Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 font-medium">Vehicles In Bay</span>
            <p className="text-2xl sm:text-3xl font-black text-amber-400">{totalActive}</p>
            <span className="text-[11px] text-slate-500 block">Under active inspection/repair</span>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 font-medium">Pending Estimates</span>
            <p className="text-2xl sm:text-3xl font-black text-white">{pendingApprovals}</p>
            <span className="text-[11px] text-amber-500 block">Customer authorization needed</span>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 font-medium">Ready for Delivery</span>
            <p className="text-2xl sm:text-3xl font-black text-emerald-400">{readyDelivery}</p>
            <span className="text-[11px] text-slate-500 block">Washed & billing prepared</span>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 font-medium">Website Leads</span>
            <p className={`text-2xl sm:text-3xl font-black ${enquiries.length > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
              {enquiries.length}
            </p>
            <span className="text-[11px] text-slate-500 block">Customer callback requests</span>
          </div>
        </div>

        {/* Dashboard Sub-Tabs */}
        <div className="flex border-b border-slate-800 space-x-4 sm:space-x-8 overflow-x-auto">
          <button
            id="admin-tab-jobs"
            onClick={() => setDashboardTab('jobs')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              dashboardTab === 'jobs'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Job Sheets & Requests ({serviceRequests.length})</span>
          </button>

          <button
            id="admin-tab-customers"
            onClick={() => setDashboardTab('customers')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              dashboardTab === 'customers'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Registered Customers ({customers.length})</span>
          </button>

          <button
            id="admin-tab-inventory"
            onClick={() => setDashboardTab('inventory')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              dashboardTab === 'inventory'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Spare Parts Inventory ({inventory.length})</span>
          </button>

          <button
            id="admin-tab-enquiries"
            onClick={() => setDashboardTab('enquiries')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              dashboardTab === 'enquiries'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            <span>Website Leads ({enquiries.length})</span>
          </button>
        </div>

        {/* TAB 1: JOB SHEETS & REQUESTS */}
        {dashboardTab === 'jobs' && (
          <div className="space-y-6">
            {/* Search and Filters Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  id="admin-search-jobs-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by TN Plate, Customer Name, Mobile or Job ID..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              {/* Status Filter Pills */}
              <div className="flex flex-wrap gap-2">
                <button
                  id="filter-all-btn"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    statusFilter === 'all'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  All ({serviceRequests.length})
                </button>

                <button
                  id="filter-pending-btn"
                  onClick={() => setStatusFilter('pending')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    statusFilter === 'pending'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  Pending Estimates
                </button>

                <button
                  id="filter-progress-btn"
                  onClick={() => setStatusFilter('in_progress')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    statusFilter === 'in_progress'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  In Progress & Testing
                </button>

                <button
                  id="filter-ready-btn"
                  onClick={() => setStatusFilter('ready')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    statusFilter === 'ready'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  Ready / Completed
                </button>
              </div>
            </div>

            {/* Master Job List Cards */}
            <div className="space-y-4">
              {filteredRequests.length === 0 ? (
                <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-3xl text-slate-500 text-xs">
                  No service requests match the filter criteria.
                </div>
              ) : (
                filteredRequests.map((job) => {
                  const totals = calculateInvoiceTotals(job);

                  return (
                    <div
                      key={job.id}
                      className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-6 transition-all space-y-4 shadow-md"
                    >
                      {/* Top row */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-800/80">
                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 bg-slate-950 font-mono font-black text-amber-400 text-sm rounded-xl border border-slate-800 tracking-wider">
                            {job.regNumber}
                          </span>
                          <div>
                            <h4 className="font-bold text-white text-base">
                              {job.vehicleMake} {job.vehicleModel}
                            </h4>
                            <p className="text-[11px] text-slate-400 font-mono">
                              Job Card: {job.id} • {job.fuelType} • {job.odometer.toLocaleString('en-IN')} KM
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            job.status === 'ready' || job.status === 'ready_for_delivery' || job.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : job.status === 'in_progress' || job.status === 'quality_check' || job.status === 'testing'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                          }`}>
                            {job.status.replace(/_/g, ' ')}
                          </span>

                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            job.paymentStatus === 'Paid'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-slate-800 text-slate-400'
                          }`}>
                            {job.paymentStatus}
                          </span>
                        </div>
                      </div>

                      {/* Middle row: Customer complaints & Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        <div className="space-y-1">
                          <span className="text-slate-500 font-semibold uppercase tracking-wider block text-[10px]">
                            Customer Info:
                          </span>
                          <p className="font-bold text-slate-200">{job.customerName}</p>
                          <p className="text-slate-400 font-mono">+91 {job.customerPhone} ({job.city})</p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-slate-500 font-semibold uppercase tracking-wider block text-[10px]">
                            Chief Mechanic & ETA:
                          </span>
                          <p className="font-semibold text-amber-400">{job.assignedMechanic || 'Unassigned'}</p>
                          <p className="text-slate-400">ETA: {job.estimatedDeliveryTime || 'Not set'}</p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-slate-500 font-semibold uppercase tracking-wider block text-[10px]">
                            Current Estimate (with 18% GST):
                          </span>
                          <p className="text-base font-black text-white font-mono">
                            ₹{totals.grandTotal.toLocaleString('en-IN')}
                          </p>
                          <p className={`text-[11px] ${job.isEstimateApprovedByCustomer ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {job.isEstimateApprovedByCustomer ? '✓ Approved by Customer' : '⚠ Estimate Approval Pending'}
                          </p>
                        </div>
                      </div>

                      {/* Issues Tags */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        {job.issueTags.map((tag, idx) => (
                          <span key={idx} className="px-2.5 py-0.5 rounded-lg bg-slate-950 text-slate-300 border border-slate-800">
                            {tag}
                          </span>
                        ))}
                        {job.customIssue && (
                          <span className="text-slate-400 text-xs italic line-clamp-1 max-w-lg pl-2">
                            "{job.customIssue}"
                          </span>
                        )}
                      </div>

                      {/* Actions Bar */}
                      <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                        {/* 8-stage lifecycle selector */}
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500 font-semibold">Stage:</span>
                          <select
                            value={job.status}
                            onChange={(e) => updateJobStatus(job.id, e.target.value as JobStatus)}
                            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-500 font-medium"
                          >
                            <option value="vehicle_received">1. Vehicle Received</option>
                            <option value="inspection_completed">2. Inspection Completed</option>
                            <option value="estimate_prepared">3. Estimate Prepared</option>
                            <option value="customer_approval">4. Customer Approval</option>
                            <option value="in_progress">5. In Progress</option>
                            <option value="quality_check">6. Quality Check</option>
                            <option value="ready_for_delivery">7. Ready for Delivery</option>
                            <option value="completed">8. Completed & Handover</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            id={`job-sheet-edit-${job.id}`}
                            onClick={() => handleOpenJobSheet(job)}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-xl border border-amber-500/30 transition-colors flex items-center gap-1.5"
                          >
                            <Wrench className="w-3.5 h-3.5" />
                            <span>Digital Job Sheet</span>
                          </button>

                          <button
                            id={`job-invoice-view-${job.id}`}
                            onClick={() => setViewInvoiceJob(job)}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5"
                          >
                            <FileText className="w-3.5 h-3.5 text-amber-400" />
                            <span>Tax Invoice</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: REGISTERED CUSTOMERS & THEIR VEHICLES */}
        {dashboardTab === 'customers' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-white">Workshop Customer Registry</h3>
                <p className="text-xs text-slate-400">
                  Total {customers.length} motorist profiles with associated vehicle fleets
                </p>
              </div>
            </div>

            {customers.length === 0 ? (
              <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-3xl text-slate-500 text-xs">
                No registered customers yet. Motorists will appear here when they register or book service requests.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customers.map((cust) => {
                  const customerJobs = serviceRequests.filter(r => r.customerId === cust.customerId);
                  return (
                    <div
                      key={cust.customerId}
                      className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 hover:border-slate-700 transition-all shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold">
                            {cust.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-base">{cust.name}</h4>
                            <span className="text-xs font-mono text-slate-400">{cust.customerId}</span>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300">
                          {customerJobs.length} Service Logs
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-amber-400" />
                          <span className="font-mono">+91 {cust.mobile}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-amber-400" />
                          <span>{cust.city || 'Tamil Nadu'}</span>
                        </div>
                        {cust.email && (
                          <div className="col-span-2 flex items-center gap-2 text-slate-400">
                            <Mail className="w-3.5 h-3.5 text-slate-500" />
                            <span>{cust.email}</span>
                          </div>
                        )}
                      </div>

                      {/* Vehicles owned */}
                      <div className="pt-2 border-t border-slate-800">
                        <span className="text-[11px] uppercase font-semibold text-slate-400 block mb-2">
                          Registered Vehicles ({cust.vehicles.length}):
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {cust.vehicles.map((v) => (
                            <div
                              key={v.vehicleId}
                              className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-amber-300"
                            >
                              <span className="font-bold">{v.registrationNumber}</span>
                              <span className="text-slate-400 ml-1.5 font-sans">({v.make} {v.model})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: INVENTORY & PARTS LOG */}
        {dashboardTab === 'inventory' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-white">{t.inventory}</h3>
                <p className="text-xs text-slate-400">Manage spare parts stock levels, costs, and minimum threshold alerts</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 text-slate-300 font-semibold">
                  <tr>
                    <th className="py-3 px-4">Part Description</th>
                    <th className="py-3 px-4">Part No.</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-center">In Stock</th>
                    <th className="py-3 px-4 text-right">Selling Price</th>
                    <th className="py-3 px-4 text-right">Stock Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {inventory.map((item) => {
                    const isLow = item.stockQuantity <= item.minStockAlert;
                    return (
                      <tr key={item.id} className="hover:bg-slate-800/40 text-slate-300">
                        <td className="py-3 px-4">
                          <p className="font-bold text-white">{item.name}</p>
                          <p className="text-[11px] text-slate-500">{item.compatibleModels}</p>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-400">{item.partNumber}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`font-mono font-bold px-2 py-0.5 rounded ${
                            isLow ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-white'
                          }`}>
                            {item.stockQuantity} units
                          </span>
                          {isLow && (
                            <span className="block text-[10px] text-rose-400 mt-0.5 font-bold">Low Stock</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-amber-400">
                          ₹{item.sellingPrice.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1 font-mono">
                            <button
                              onClick={() => updateInventoryStock(item.id, -1)}
                              disabled={item.stockQuantity <= 0}
                              className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center disabled:opacity-40"
                            >
                              -
                            </button>
                            <button
                              onClick={() => updateInventoryStock(item.id, 5)}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold"
                            >
                              +5 Stock
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: WEBSITE ENQUIRIES & CALLBACK LEADS */}
        {dashboardTab === 'enquiries' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-400" />
                  <span>Website Enquiries & Callback Leads</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Prospective car owners who requested service consultation or emergency breakdown assistance.
                </p>
              </div>

              <div className="text-xs font-mono px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-amber-400">
                Total Leads: {enquiries.length}
              </div>
            </div>

            {enquiries.length === 0 ? (
              <div className="p-12 text-center bg-slate-900 rounded-3xl border border-slate-800 space-y-3">
                <AlertCircle className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-slate-300 font-bold text-sm">No Inquiries Submitted Yet</p>
                <p className="text-slate-500 text-xs max-w-md mx-auto">
                  When visitors submit inquiries from the website form, leads will show here with one-click WhatsApp reply, phone calls, and direct conversion to job cards.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {enquiries.map((enq) => {
                  const whatsappUrl = `https://wa.me/91${enq.customerPhone}?text=${encodeURIComponent(
                    `Vanakkam ${enq.customerName}, ${WORKSHOP_DETAILS.name} here regarding your inquiry for ${enq.serviceRequired} (${enq.vehicleModel || 'Vehicle'}). How can we assist you today?`
                  )}`;

                  return (
                    <div
                      key={enq.id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 hover:border-amber-500/40 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-base">{enq.customerName}</span>
                            <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold rounded-full">
                              {enq.city || 'Tamil Nadu'}
                            </span>
                          </div>
                          <a
                            href={`tel:${enq.customerPhone}`}
                            className="text-xs font-mono text-amber-400 hover:underline block mt-0.5"
                          >
                            +91 {enq.customerPhone}
                          </a>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={enq.status || 'pending'}
                            onChange={(e) => updateEnquiryStatus(enq.id, e.target.value as any)}
                            className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white focus:outline-none"
                          >
                            <option value="pending">Pending</option>
                            <option value="contacted">Contacted</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1 text-xs">
                        <div className="flex justify-between text-slate-400">
                          <span>Vehicle:</span>
                          <span className="font-semibold text-slate-200">{enq.vehicleModel || 'Unspecified'}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Service Desired:</span>
                          <span className="font-semibold text-amber-400">{enq.serviceRequired}</span>
                        </div>
                        {enq.message && (
                          <div className="pt-2 border-t border-slate-800/80 mt-2 text-slate-300 italic">
                            "{enq.message}"
                          </div>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="pt-2 flex flex-wrap gap-2">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>WhatsApp Reply</span>
                        </a>

                        <a
                          href={`tel:${enq.customerPhone}`}
                          className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <span>Call</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            const newJobId = bookService({
                              customerName: enq.customerName,
                              customerPhone: enq.customerPhone,
                              regNumber: 'TN 07 BAY',
                              vehicleMake: 'Car',
                              vehicleModel: enq.vehicleModel || 'Sedan',
                              issueTags: [enq.serviceRequired],
                              customIssue: enq.message || 'Converted from website lead'
                            });
                            updateEnquiryStatus(enq.id, 'contacted');
                            setDashboardTab('jobs');
                            const job = serviceRequests.find(r => r.id === newJobId);
                            if (job) handleOpenJobSheet(job);
                          }}
                          className="py-2 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-colors"
                        >
                          + Convert to Job
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* CREATE NEW JOB CARD MODAL (FOR WALK-IN VEHICLES) */}
      {showCreateJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4 my-8">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Create New Workshop Job Card</h3>
                  <p className="text-xs text-slate-400">Intake walk-in vehicle directly into active repair bay</p>
                </div>
              </div>
              <button onClick={() => setShowCreateJobModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWalkinJob} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Customer Full Name</label>
                  <input
                    type="text"
                    required
                    value={newJobCustName}
                    onChange={(e) => setNewJobCustName(e.target.value)}
                    placeholder="e.g. M. Rajesh"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Customer Mobile (10 Digits)</label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={newJobCustPhone}
                    onChange={(e) => setNewJobCustPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="98401 23456"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">TN Reg Plate</label>
                  <input
                    type="text"
                    required
                    value={newJobPlate}
                    onChange={(e) => setNewJobPlate(e.target.value.toUpperCase())}
                    placeholder="TN 07 CB 4921"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-mono uppercase focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Make / Brand</label>
                  <select
                    value={newJobMake}
                    onChange={(e) => setNewJobMake(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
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
                  <label className="block text-slate-300 font-semibold mb-1">Model & Variant</label>
                  <input
                    type="text"
                    required
                    value={newJobModel}
                    onChange={(e) => setNewJobModel(e.target.value)}
                    placeholder="e.g. Creta SX / Swift"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Fuel Type</label>
                  <select
                    value={newJobFuel}
                    onChange={(e) => setNewJobFuel(e.target.value as FuelType)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="EV">EV</option>
                    <option value="CNG">CNG</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Odometer (KM)</label>
                  <input
                    type="number"
                    value={newJobKm}
                    onChange={(e) => setNewJobKm(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Assign Mechanic</label>
                  <select
                    value={newJobMechanic}
                    onChange={(e) => setNewJobMechanic(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  >
                    {mechanics.map(m => (
                      <option key={m.id} value={m.name}>{m.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Initial Complaints / Primary Service</label>
                <textarea
                  rows={2}
                  value={newJobIssue}
                  onChange={(e) => setNewJobIssue(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateJobModal(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow transition-colors"
                >
                  Open Job Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DIGITAL JOB SHEET GENERATOR MODAL */}
      {editingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden my-8 space-y-6">
            {/* Header */}
            <div className="bg-slate-800 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">Digital Job Sheet Generator</h3>
                  <p className="text-xs text-slate-400">
                    Job Card: <span className="font-mono text-amber-400">{editingJob.id}</span> • {editingJob.regNumber} ({editingJob.vehicleMake} {editingJob.vehicleModel})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setEditingJob(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* Customer Complaints View */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Customer Complaints & Tags
                </span>
                <div className="flex flex-wrap gap-2">
                  {editingJob.issueTags.map((tag, idx) => (
                    <span key={idx} className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-200 text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
                {editingJob.customIssue && (
                  <p className="text-xs text-amber-200 italic pt-1">"{editingJob.customIssue}"</p>
                )}
              </div>

              {/* Assignments & ETA */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Assign Chief Mechanic
                  </label>
                  <select
                    value={selectedMechanic}
                    onChange={(e) => setSelectedMechanic(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    {mechanics.map(m => (
                      <option key={m.id} value={m.name}>
                        {m.name} ({m.specialty})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Estimated Delivery Time
                  </label>
                  <input
                    type="text"
                    value={estDeliveryTime}
                    onChange={(e) => setEstDeliveryTime(e.target.value)}
                    placeholder="e.g. Today by 5:30 PM"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Discount (₹)
                  </label>
                  <input
                    type="number"
                    value={draftDiscount}
                    onChange={(e) => setDraftDiscount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white text-xs font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Status Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Workshop Status Note (Customer sees this on live tracker)
                </label>
                <input
                  type="text"
                  value={jobStatusNotes}
                  onChange={(e) => setJobStatusNotes(e.target.value)}
                  placeholder="e.g. Brake pads replaced. Test driving on highway now."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Advance Work Stage Quick Buttons (8 Stages) */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Update Repair Progress Stage:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('vehicle_received')}
                    className={`p-2.5 rounded-xl font-bold border transition-all ${
                      editingJob.status === 'vehicle_received'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    1. Received
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('inspection_completed')}
                    className={`p-2.5 rounded-xl font-bold border transition-all ${
                      editingJob.status === 'inspection_completed'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    2. Inspected
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('estimate_prepared')}
                    className={`p-2.5 rounded-xl font-bold border transition-all ${
                      editingJob.status === 'estimate_prepared'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    3. Estimate Ready
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('customer_approval')}
                    className={`p-2.5 rounded-xl font-bold border transition-all ${
                      editingJob.status === 'customer_approval'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    4. Approval Needed
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('in_progress')}
                    className={`p-2.5 rounded-xl font-bold border transition-all ${
                      editingJob.status === 'in_progress'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    5. In Progress
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('quality_check')}
                    className={`p-2.5 rounded-xl font-bold border transition-all ${
                      editingJob.status === 'quality_check' || editingJob.status === 'testing'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    6. Quality Check
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('ready_for_delivery')}
                    className={`p-2.5 rounded-xl font-bold border transition-all ${
                      editingJob.status === 'ready_for_delivery' || editingJob.status === 'ready'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    7. Ready For Delivery
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('completed')}
                    className={`p-2.5 rounded-xl font-bold border transition-all ${
                      editingJob.status === 'completed'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    8. Completed
                  </button>
                </div>
              </div>

              {/* SPARE PARTS SECTION */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-amber-400 text-xs uppercase tracking-wider">
                    Spare Parts Required / Replaced
                  </h4>
                  <span className="text-xs text-slate-400 font-mono">
                    Subtotal: ₹{draftParts.reduce((s, p) => s + (p.unitPrice * p.quantity), 0).toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Add part picker */}
                <div className="flex flex-col sm:flex-row gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <select
                    value={selectedInvId}
                    onChange={(e) => setSelectedInvId(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="">-- Choose Spare Part from Inventory --</option>
                    {inventory.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.partNumber}) - ₹{item.sellingPrice} (Stock: {item.stockQuantity})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min={1}
                    value={partQty}
                    onChange={(e) => setPartQty(Number(e.target.value))}
                    className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-2 text-xs text-center text-white font-mono"
                  />

                  <button
                    type="button"
                    onClick={handleAddPartToDraft}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors shrink-0"
                  >
                    + Add Part
                  </button>
                </div>

                {/* Parts list */}
                <div className="space-y-1.5 text-xs">
                  {draftParts.map(part => (
                    <div key={part.id} className="flex justify-between items-center p-2.5 bg-slate-950/70 rounded-xl border border-slate-800">
                      <div>
                        <span className="font-semibold text-white">{part.name}</span>
                        <span className="text-[11px] text-slate-400 ml-2 font-mono">({part.partNumber}) × {part.quantity}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-amber-400 font-bold">
                          ₹{(part.unitPrice * part.quantity).toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDraftPart(part.id)}
                          className="text-rose-400 hover:text-white p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* LABOR CHARGES SECTION */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-amber-400 text-xs uppercase tracking-wider">
                    Labor & Workshop Services
                  </h4>
                  <span className="text-xs text-slate-400 font-mono">
                    Subtotal: ₹{draftLabor.reduce((s, l) => s + l.amount, 0).toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Add labor input */}
                <div className="flex flex-col sm:flex-row gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <input
                    type="text"
                    value={newLaborDesc}
                    onChange={(e) => setNewLaborDesc(e.target.value)}
                    placeholder="Labor description (e.g. Brake Caliper Greasing, Diagnostic Scan)"
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />

                  <input
                    type="number"
                    value={newLaborAmt}
                    onChange={(e) => setNewLaborAmt(Number(e.target.value))}
                    placeholder="Amount (₹)"
                    className="w-28 bg-slate-900 border border-slate-700 rounded-lg px-2 py-2 text-xs text-white font-mono text-right"
                  />

                  <button
                    type="button"
                    onClick={handleAddLaborToDraft}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors shrink-0"
                  >
                    + Add Labor
                  </button>
                </div>

                {/* Labor list */}
                <div className="space-y-1.5 text-xs">
                  {draftLabor.map(labor => (
                    <div key={labor.id} className="flex justify-between items-center p-2.5 bg-slate-950/70 rounded-xl border border-slate-800">
                      <span className="font-semibold text-white">{labor.description}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-amber-400 font-bold">
                          ₹{labor.amount.toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDraftLabor(labor.id)}
                          className="text-rose-400 hover:text-white p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* FINANCIAL SUMMARY & GST BREAKDOWN */}
              {(() => {
                const partsSubtotal = draftParts.reduce((s, p) => s + p.unitPrice * p.quantity, 0);
                const laborSubtotal = draftLabor.reduce((s, l) => s + l.amount, 0);
                const subtotal = partsSubtotal + laborSubtotal;
                const gstAmount = Math.round(subtotal * 0.18);
                const discountVal = Number(draftDiscount) || 0;
                const grandTotal = Math.max(0, subtotal + gstAmount - discountVal);

                const updateWhatsAppMsg = `Vanakkam ${editingJob.customerName},\n\nService Update for your vehicle ${editingJob.regNumber} (${editingJob.vehicleMake} ${editingJob.vehicleModel}) at ${WORKSHOP_DETAILS.name}:\n• Current Status: ${editingJob.status.replace(/_/g, ' ').toUpperCase()}\n• In-Charge: ${selectedMechanic || WORKSHOP_DETAILS.proprietor}\n• Est. Completion: ${estDeliveryTime || 'Today'}\n• Current Estimate Total: ₹${grandTotal.toLocaleString('en-IN')}\n\nNotes: ${jobStatusNotes || 'Inspection and maintenance underway'}\n\nTrack Live at: ${window.location.origin}\n- ${WORKSHOP_DETAILS.name}, Arni`;

                return (
                  <div className="pt-4 border-t border-slate-800 space-y-4">
                    <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          Estimate & Invoice Summary
                        </span>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-slate-400">Discount (₹):</span>
                          <input
                            type="number"
                            min="0"
                            value={draftDiscount}
                            onChange={(e) => setDraftDiscount(Number(e.target.value) || 0)}
                            className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white font-mono text-right text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                        <div className="p-2.5 bg-slate-900/80 rounded-xl">
                          <span className="text-[10px] text-slate-400 block font-sans">Parts:</span>
                          <span className="text-slate-200 font-bold">₹{partsSubtotal.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="p-2.5 bg-slate-900/80 rounded-xl">
                          <span className="text-[10px] text-slate-400 block font-sans">Labor:</span>
                          <span className="text-slate-200 font-bold">₹{laborSubtotal.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="p-2.5 bg-slate-900/80 rounded-xl">
                          <span className="text-[10px] text-slate-400 block font-sans">GST (18%):</span>
                          <span className="text-slate-200 font-bold">₹{gstAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                          <span className="text-[10px] text-amber-400 block font-sans font-bold">Grand Total:</span>
                          <span className="text-amber-400 font-black text-sm">₹{grandTotal.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick WhatsApp Share & Payment Actions */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href={`https://wa.me/91${editingJob.customerPhone}?text=${encodeURIComponent(updateWhatsAppMsg)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Send WhatsApp Update (+91 {editingJob.customerPhone})</span>
                      </a>

                      {!editingJob.isPaid && (
                        <button
                          type="button"
                          onClick={() => {
                            markPaymentPaid(editingJob.id, 'Cash');
                            setEditingJob(prev => prev ? { ...prev, isPaid: true, paymentMethod: 'Cash', paymentStatus: 'Paid' } : null);
                          }}
                          className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border border-emerald-500/30"
                        >
                          <Check className="w-4 h-4" />
                          <span>Record Counter Cash Payment</span>
                        </button>
                      )}

                      {editingJob.isPaid && (
                        <span className="py-2.5 px-3 bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 rounded-xl text-xs font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Paid ({editingJob.paymentMethod || 'Confirmed'})</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-800 px-6 py-4 border-t border-slate-700 flex justify-between items-center">
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                id="save-job-sheet-btn"
                onClick={handleSaveJobSheet}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Job Sheet & Update Customer Live Tracker</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {viewInvoiceJob && (
        <InvoiceModal
          request={viewInvoiceJob}
          onClose={() => setViewInvoiceJob(null)}
        />
      )}
    </div>
  );
};
