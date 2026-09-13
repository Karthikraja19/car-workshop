import React from 'react';
import { X, Printer, Share2, ShieldCheck, Download } from 'lucide-react';
import { ServiceRequest } from '../types';
import { WORKSHOP_DETAILS } from '../data/initialData';
import { useWorkshop } from '../context/WorkshopContext';

interface InvoiceModalProps {
  request: ServiceRequest;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ request, onClose }) => {
  const { language } = useWorkshop();

  // Parts calculation
  const partsSubtotal = request.partsUsed.reduce((sum, p) => sum + (p.unitPrice * p.quantity), 0);
  const partsGst = partsSubtotal * 0.18; // 18% GST (9% CGST + 9% SGST)
  const partsCgst = partsGst / 2;
  const partsSgst = partsGst / 2;

  // Labor calculation
  const laborSubtotal = request.laborCharges.reduce((sum, l) => sum + l.amount, 0);
  const laborGst = laborSubtotal * 0.18;
  const laborCgst = laborGst / 2;
  const laborSgst = laborGst / 2;

  const totalBeforeTax = partsSubtotal + laborSubtotal;
  const totalTax = partsGst + laborGst;
  const grandTotal = Math.max(0, Math.round(totalBeforeTax + totalTax - request.discount));

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const text = `*VEL AUTOMOBILE WORKSHOP - TAX INVOICE*
Vehicle: ${request.vehicleMake} ${request.vehicleModel} (${request.regNumber})
Job Card No: ${request.id}
Customer: ${request.customerName} (${request.customerPhone})

*Summary of Charges:*
Parts: ₹${partsSubtotal.toLocaleString('en-IN')}
Labor: ₹${laborSubtotal.toLocaleString('en-IN')}
GST (CGST 9% + SGST 9%): ₹${Math.round(totalTax).toLocaleString('en-IN')}
Discount: ₹${request.discount}
*Grand Total: ₹${grandTotal.toLocaleString('en-IN')}*
Status: ${request.paymentStatus}

Workshop Address: ${WORKSHOP_DETAILS.address}, ${WORKSHOP_DETAILS.city}
GSTIN: ${WORKSHOP_DETAILS.gstin}
Helpline: ${WORKSHOP_DETAILS.phone}`;

    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/91${request.customerPhone}?text=${encoded}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden my-8 print:border-none print:shadow-none print:bg-white print:text-black">
        {/* Modal Top Actions (Hidden in Print) */}
        <div className="bg-slate-800 px-6 py-4 border-b border-slate-700 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-bold text-sm">Tax Invoice Preview</span>
            <span className="text-slate-400 text-xs font-mono">({request.id})</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="invoice-print-btn"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-100 rounded-lg text-xs font-semibold transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Invoice</span>
            </button>

            <button
              id="invoice-share-wa-btn"
              onClick={handleShareWhatsApp}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share WhatsApp</span>
            </button>

            <button
              id="invoice-close-modal-btn"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-8 space-y-6 text-slate-100 print:text-black print:p-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-slate-800 print:border-gray-300">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white print:text-black">
                {WORKSHOP_DETAILS.name}
              </h2>
              <p className="text-amber-500 print:text-amber-700 font-bold text-sm">
                {WORKSHOP_DETAILS.tamilName}
              </p>
              <p className="text-xs text-slate-400 print:text-gray-600 mt-1 max-w-sm">
                {WORKSHOP_DETAILS.address}, {WORKSHOP_DETAILS.city}
              </p>
              <p className="text-xs text-slate-400 print:text-gray-600 font-mono mt-1">
                Phone: {WORKSHOP_DETAILS.phone} | Email: {WORKSHOP_DETAILS.email}
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="inline-block px-3 py-1 bg-amber-500/20 print:bg-gray-100 text-amber-400 print:text-gray-800 font-bold text-xs uppercase tracking-widest rounded border border-amber-500/30 print:border-gray-300">
                TAX INVOICE
              </span>
              <p className="text-sm font-mono font-bold text-white print:text-black">
                Inv #: INV-{request.id.replace('VEL-TN-', '')}
              </p>
              <p className="text-xs text-slate-400 print:text-gray-600">
                Date: {new Date(request.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
              <p className="text-xs font-mono font-semibold text-slate-300 print:text-gray-700">
                GSTIN: <span className="text-amber-400 print:text-black">{WORKSHOP_DETAILS.gstin}</span>
              </p>
              <p className="text-xs text-slate-400 print:text-gray-600">
                State: {WORKSHOP_DETAILS.stateCode}
              </p>
            </div>
          </div>

          {/* Customer & Vehicle Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-950/60 print:bg-gray-50 border border-slate-800 print:border-gray-300 text-xs">
            <div className="space-y-1.5">
              <span className="text-slate-400 print:text-gray-500 font-semibold uppercase tracking-wider block text-[10px]">
                Billed To (Customer)
              </span>
              <p className="text-sm font-bold text-white print:text-black">{request.customerName}</p>
              <p className="text-slate-300 print:text-gray-700 font-mono">Mobile: +91 {request.customerPhone}</p>
              {request.customerEmail && <p className="text-slate-400 print:text-gray-600">{request.customerEmail}</p>}
              <p className="text-slate-400 print:text-gray-600">Location: {request.city}, Tamil Nadu</p>
            </div>

            <div className="space-y-1.5 sm:border-l sm:border-slate-800 sm:pl-4 print:border-gray-300">
              <span className="text-slate-400 print:text-gray-500 font-semibold uppercase tracking-wider block text-[10px]">
                Vehicle Specifications
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-amber-400 print:text-black text-sm bg-slate-900 print:bg-white px-2 py-0.5 rounded border border-slate-700 print:border-gray-400">
                  {request.regNumber}
                </span>
                <span className="text-slate-300 print:text-gray-800 font-bold">{request.vehicleMake} {request.vehicleModel}</span>
              </div>
              <p className="text-slate-300 print:text-gray-700">Fuel: {request.fuelType} | Odometer: {request.odometer.toLocaleString('en-IN')} KM</p>
              {request.assignedMechanic && (
                <p className="text-slate-400 print:text-gray-600">Chief Technician: {request.assignedMechanic}</p>
              )}
            </div>
          </div>

          {/* Itemized Parts Table */}
          <div>
            <h4 className="text-xs font-bold text-amber-400 print:text-gray-900 uppercase tracking-wider mb-2">
              1. Spare Parts Replaced (OEM / Genuine)
            </h4>
            <div className="border border-slate-800 print:border-gray-300 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 print:bg-gray-100 text-slate-300 print:text-gray-700 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Item Description</th>
                    <th className="py-2.5 px-3">Part No.</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-3 text-right">GST</th>
                    <th className="py-2.5 px-3 text-right">Total (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-gray-200">
                  {request.partsUsed.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-4 text-center text-slate-500 print:text-gray-400">
                        No spare parts charged for this service.
                      </td>
                    </tr>
                  ) : (
                    request.partsUsed.map((part) => {
                      const itemTotal = part.unitPrice * part.quantity;
                      return (
                        <tr key={part.id} className="text-slate-300 print:text-gray-800">
                          <td className="py-2.5 px-3 font-medium text-white print:text-black">{part.name}</td>
                          <td className="py-2.5 px-3 font-mono text-slate-400 print:text-gray-600">{part.partNumber}</td>
                          <td className="py-2.5 px-3 text-center font-mono">{part.quantity}</td>
                          <td className="py-2.5 px-3 text-right font-mono">₹{part.unitPrice.toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-3 text-right text-slate-400 print:text-gray-600">{part.gstRate}%</td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold">₹{itemTotal.toLocaleString('en-IN')}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Itemized Labor Table */}
          <div>
            <h4 className="text-xs font-bold text-amber-400 print:text-gray-900 uppercase tracking-wider mb-2">
              2. Labor & Workshop Services
            </h4>
            <div className="border border-slate-800 print:border-gray-300 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 print:bg-gray-100 text-slate-300 print:text-gray-700 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Service Description</th>
                    <th className="py-2.5 px-3 text-right">GST Rate</th>
                    <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-gray-200">
                  {request.laborCharges.map((labor) => (
                    <tr key={labor.id} className="text-slate-300 print:text-gray-800">
                      <td className="py-2.5 px-3 font-medium text-white print:text-black">{labor.description}</td>
                      <td className="py-2.5 px-3 text-right text-slate-400 print:text-gray-600">{labor.gstRate}%</td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold">₹{labor.amount.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Calculations & GST Breakup */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-2">
            <div className="text-xs text-slate-400 print:text-gray-600 space-y-2 max-w-sm">
              <p className="font-semibold text-slate-300 print:text-gray-700">Terms & Conditions:</p>
              <ul className="list-disc pl-4 space-y-1 text-[11px]">
                <li>6 Months / 10,000 KM warranty on mechanical repairs & genuine parts.</li>
                <li>All disputes subject to Chennai, Tamil Nadu jurisdiction.</li>
                <li>Payment accepted via UPI, GPay, NetBanking, and Cash.</li>
              </ul>
              <div className="pt-2">
                <p className="text-xs font-mono font-bold text-slate-200 print:text-black">
                  Workshop UPI: {WORKSHOP_DETAILS.upiId}
                </p>
              </div>
            </div>

            <div className="w-full sm:w-72 space-y-2 text-xs">
              <div className="flex justify-between py-1 text-slate-300 print:text-gray-700">
                <span>Parts Subtotal:</span>
                <span className="font-mono">₹{partsSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 text-slate-300 print:text-gray-700">
                <span>Labor Subtotal:</span>
                <span className="font-mono">₹{laborSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 text-slate-400 print:text-gray-600 border-t border-slate-800 print:border-gray-200">
                <span>CGST (9%):</span>
                <span className="font-mono">₹{Math.round(partsCgst + laborCgst).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 text-slate-400 print:text-gray-600">
                <span>SGST (9% - Tamil Nadu):</span>
                <span className="font-mono">₹{Math.round(partsSgst + laborSgst).toLocaleString('en-IN')}</span>
              </div>
              {request.discount > 0 && (
                <div className="flex justify-between py-1 text-emerald-400 print:text-emerald-700">
                  <span>Discount:</span>
                  <span className="font-mono">-₹{request.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between py-2 border-t-2 border-slate-700 print:border-black text-base font-black text-white print:text-black">
                <span>Grand Total:</span>
                <span className="text-amber-400 print:text-black font-mono">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-slate-400 print:text-gray-600 text-xs">Payment Status:</span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  request.paymentStatus === 'Paid'
                    ? 'bg-emerald-500/20 text-emerald-400 print:text-emerald-800'
                    : 'bg-amber-500/20 text-amber-400 print:text-amber-800'
                }`}>
                  {request.paymentStatus} {request.paymentMethod ? `(${request.paymentMethod})` : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Signature */}
          <div className="pt-6 border-t border-slate-800 print:border-gray-300 flex justify-between items-end text-xs">
            <div className="text-slate-500 print:text-gray-500 text-[11px]">
              E. & O.E. • Vel Automobile Workshop Computer Generated Tax Invoice
            </div>
            <div className="text-right">
              <div className="w-32 h-10 border-b border-slate-700 print:border-gray-400 mb-1 ml-auto" />
              <p className="font-bold text-slate-300 print:text-gray-800">Authorized Signatory</p>
              <p className="text-[10px] text-slate-500 print:text-gray-500">Vel Automobile Workshop</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
