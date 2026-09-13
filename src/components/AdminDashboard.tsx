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
  AlertCircle
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { JobStatus, PartUsed, LaborCharge, ServiceRequest } from '../types';
import { InvoiceModal } from './InvoiceModal';
import { WORKSHOP_DETAILS } from '../data/initialData';

export const AdminDashboard: React.FC = () => {
  const { 
    t, 
    language, 
    isAdminLoggedIn, 
    loginAdmin, 
    logoutAdmin, 
    serviceRequests, 
    updateJobStatus, 
    updateJobSheet, 
    inventory, 
    mechanics, 
    updateInventoryStock,
    markPaymentPaid
  } = useWorkshop();

  // Admin login local state
  const [adminPin, setAdminPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dashboard active sub-tab
  const [dashboardTab, setDashboardTab] = useState<'jobs' | 'inventory' | 'billing'>('jobs');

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

  // Handle Owner Login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = loginAdmin(adminPin);
    if (!success) {
      setLoginError('Invalid Administrator PIN. Use default "admin123" or click Quick Demo Login.');
    } else {
      setLoginError('');
      setAdminPin('');
    }
  };

  // Open Job Sheet Editor
  const handleOpenJobSheet = (job: ServiceRequest) => {
    setEditingJob(job);
    setSelectedMechanic(job.assignedMechanic || mechanics[0].name);
    setEstDeliveryTime(job.estimatedDeliveryTime || 'Today by 6:00 PM');
    setJobStatusNotes(job.statusNotes || '');
    setDraftParts([...job.partsUsed]);
    setDraftLabor([...job.laborCharges]);
    setDraftDiscount(job.discount || 0);
  };

  // Add Part to Job Sheet
  const handleAddPartToDraft = () => {
    const invItem = inventory.find(i => i.id === selectedInvId);
    if (!invItem) return;

    const newPart: PartUsed = {
      id: `p-${Date.now()}`,
      name: invItem.name,
      partNumber: invItem.partNumber,
      quantity: Number(partQty) || 1,
      unitPrice: invItem.sellingPrice,
      gstRate: 18
    };

    setDraftParts([...draftParts, newPart]);
    // Deduct stock
    updateInventoryStock(invItem.id, -1 * (Number(partQty) || 1));
    setSelectedInvId('');
    setPartQty(1);
  };

  // Remove Part
  const handleRemoveDraftPart = (partId: string) => {
    setDraftParts(draftParts.filter(p => p.id !== partId));
  };

  // Add Labor
  const handleAddLaborToDraft = () => {
    if (!newLaborDesc.trim() || !newLaborAmt) return;
    const newCharge: LaborCharge = {
      id: `l-${Date.now()}`,
      description: newLaborDesc,
      amount: Number(newLaborAmt),
      gstRate: 18
    };
    setDraftLabor([...draftLabor, newCharge]);
    setNewLaborDesc('');
    setNewLaborAmt(500);
  };

  // Remove Labor
  const handleRemoveDraftLabor = (laborId: string) => {
    setDraftLabor(draftLabor.filter(l => l.id !== laborId));
  };

  // Save Job Sheet
  const handleSaveJobSheet = () => {
    if (!editingJob) return;
    updateJobSheet(editingJob.id, {
      assignedMechanic: selectedMechanic,
      estimatedDeliveryTime: estDeliveryTime,
      statusNotes: jobStatusNotes,
      partsUsed: draftParts,
      laborCharges: draftLabor,
      discount: Number(draftDiscount) || 0
    });
    setEditingJob(null);
  };

  // Advance Status
  const handleAdvanceStatus = (nextStatus: JobStatus) => {
    if (!editingJob) return;
    updateJobStatus(editingJob.id, nextStatus, jobStatusNotes);
    setEditingJob(prev => prev ? { ...prev, status: nextStatus } : null);
  };

  // Filter requests
  const filteredRequests = serviceRequests.filter(r => {
    const matchesSearch = 
      r.regNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.customerPhone.includes(searchQuery);

    if (!matchesSearch) return false;

    if (statusFilter === 'pending') {
      return r.status === 'inspection_pending' || r.status === 'estimate_pending';
    }
    if (statusFilter === 'in_progress') {
      return r.status === 'in_progress' || r.status === 'testing';
    }
    if (statusFilter === 'ready') {
      return r.status === 'ready';
    }
    return true;
  });

  // Calculate high level stats
  const totalActive = serviceRequests.filter(r => r.status !== 'ready').length;
  const pendingApprovals = serviceRequests.filter(r => !r.isEstimateApprovedByCustomer).length;
  const readyDelivery = serviceRequests.filter(r => r.status === 'ready').length;
  const lowStockCount = inventory.filter(i => i.stockQuantity <= i.minStockAlert).length;

  // IF NOT LOGGED IN AS OWNER: Show Admin Secure Gate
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
              Workshop Owner & Service Supervisor Secure Authentication
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Workshop Security PIN
              </label>
              <input
                id="admin-pin-input"
                type="password"
                value={adminPin}
                onChange={(e) => setAdminPin(e.target.value)}
                placeholder="Enter PIN (e.g. admin123)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-white text-base tracking-widest focus:outline-none focus:border-amber-500 font-mono"
                autoFocus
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
          </form>

          <div className="pt-4 border-t border-slate-800 text-center">
            <button
              type="button"
              id="admin-quick-demo-btn"
              onClick={() => loginAdmin('admin123')}
              className="text-xs text-amber-400 hover:underline font-semibold"
            >
              ⚡ 1-Click Demo Login as Vel Workshop Owner
            </button>
          </div>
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
                  Workshop Owner Mode
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">
                Tamil Nadu Hub • GSTIN: {WORKSHOP_DETAILS.gstin}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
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

        {/* 4 Stats Cards */}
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
            <span className="text-xs text-slate-400 font-medium">Low Stock Alerts</span>
            <p className={`text-2xl sm:text-3xl font-black ${lowStockCount > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
              {lowStockCount}
            </p>
            <span className="text-[11px] text-slate-500 block">Parts below minimum threshold</span>
          </div>
        </div>

        {/* Dashboard Sub-Tabs */}
        <div className="flex border-b border-slate-800 space-x-4 sm:space-x-8">
          <button
            id="admin-tab-jobs"
            onClick={() => setDashboardTab('jobs')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              dashboardTab === 'jobs'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Job Sheets & Requests ({serviceRequests.length})</span>
          </button>

          <button
            id="admin-tab-inventory"
            onClick={() => setDashboardTab('inventory')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              dashboardTab === 'inventory'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Spare Parts Inventory ({inventory.length})</span>
          </button>
        </div>

        {/* TAB 1: JOB SHEETS & REQUESTS */}
        {dashboardTab === 'jobs' && (
          <div className="space-y-6">
            {/* Search and Filters Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
              {/* Search */}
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

            {/* Master Job List Cards / Table */}
            <div className="space-y-4">
              {filteredRequests.length === 0 ? (
                <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-3xl text-slate-500 text-xs">
                  No service requests match the filter criteria.
                </div>
              ) : (
                filteredRequests.map((job) => {
                  const partsCost = job.partsUsed.reduce((sum, p) => sum + (p.unitPrice * p.quantity), 0);
                  const laborCost = job.laborCharges.reduce((sum, l) => sum + l.amount, 0);
                  const tax = (partsCost + laborCost) * 0.18;
                  const totalEst = Math.max(0, Math.round(partsCost + laborCost + tax - job.discount));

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
                            job.status === 'ready'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : job.status === 'in_progress' || job.status === 'testing'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                          }`}>
                            {job.status.replace('_', ' ')}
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
                            ₹{totalEst.toLocaleString('en-IN')}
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
                        {/* Fast advance status buttons */}
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500 font-semibold">Change Stage:</span>
                          <select
                            value={job.status}
                            onChange={(e) => updateJobStatus(job.id, e.target.value as JobStatus)}
                            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-500"
                          >
                            <option value="inspection_pending">1. Inspection Done</option>
                            <option value="estimate_pending">2. Estimate Pending</option>
                            <option value="in_progress">3. Work In Progress</option>
                            <option value="testing">4. Quality Testing</option>
                            <option value="ready">5. Ready for Delivery</option>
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

        {/* TAB 2: INVENTORY & PARTS LOG */}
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
                            <span className="block text-[10px] text-rose-400 mt-0.5">Low Stock</span>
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
      </div>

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

              {/* Advance Work Stage Quick Buttons */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Update Repair Progress Stage:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('inspection_pending')}
                    className={`p-2.5 rounded-xl text-xs font-bold border transition-all ${
                      editingJob.status === 'inspection_pending'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    1. Inspected
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('estimate_pending')}
                    className={`p-2.5 rounded-xl text-xs font-bold border transition-all ${
                      editingJob.status === 'estimate_pending'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    2. Estimate Pend
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('in_progress')}
                    className={`p-2.5 rounded-xl text-xs font-bold border transition-all ${
                      editingJob.status === 'in_progress'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    3. In Progress
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('testing')}
                    className={`p-2.5 rounded-xl text-xs font-bold border transition-all ${
                      editingJob.status === 'testing'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    4. Quality Test
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus('ready')}
                    className={`p-2.5 rounded-xl text-xs font-bold border transition-all ${
                      editingJob.status === 'ready'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    5. Ready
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
                    Labor & Work Charges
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
                    placeholder="Labor description (e.g. Brake Caliper Greasing, OBD Scan)"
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
