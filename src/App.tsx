/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { WorkshopProvider, useWorkshop } from './context/WorkshopContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { CustomerPortal } from './components/CustomerPortal';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';

const WorkshopApp: React.FC = () => {
  const { activeView } = useWorkshop();

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans">
      <Navbar />

      <main className="flex-1">
        {activeView === 'landing' && <LandingPage />}
        {activeView === 'customer-portal' && <CustomerPortal />}
        {activeView === 'booking' && <CustomerPortal />}
        {activeView === 'admin-dashboard' && <AdminDashboard />}
      </main>

      <WhatsAppButton />
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <WorkshopProvider>
      <WorkshopApp />
    </WorkshopProvider>
  );
}
