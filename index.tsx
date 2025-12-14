import React, { useState, useEffect, type ReactNode, type ErrorInfo } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";
import { 
  PhoneIncoming, 
  Send, 
  Plus, 
  BarChart, 
  X, 
  Terminal, 
  Calendar, 
  Users, 
  Package, 
  MessageSquare, 
  Settings, 
  Activity, 
  Search, 
  Menu, 
  Bell, 
  Check, 
  ChevronRight, 
  AlertCircle,
  Home,
  User,
  Sparkles,
  Loader2,
  ExternalLink,
  AlertOctagon,
  RefreshCw
} from 'lucide-react';

// --- ICONS & UTILS ---
const Icons = {
  PhoneIncoming, 
  Send, 
  Plus, 
  BarChart, 
  X, 
  Terminal,
  Calendar,
  Users, 
  Package, 
  MessageSquare,
  Settings, 
  Activity, 
  Search, 
  Menu, 
  Bell, 
  Check, 
  ChevronRight, 
  AlertCircle,
  Home,
  User,
  Sparkles,
  Loader2,
  ExternalLink,
  AlertOctagon,
  RefreshCw
};

const GENERATE_ID = () => Math.random().toString(36).substr(2, 9);
const PORTAL_LINK = "https://portal.optometry.com";

const Logger = {
  info: (context: string, message: string, data?: any) => console.log(`[INFO] [${context}] ${message}`, data || ''),
  error: (context: string, message: string, error?: any) => console.error(`[ERROR] [${context}] ${message}`, error || ''),
  warn: (context: string, message: string, data?: any) => console.warn(`[WARN] [${context}] ${message}`, data || '')
};

// --- ERROR BOUNDARY ---
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    Logger.error('ErrorBoundary', 'Uncaught Exception', { error, errorInfo });
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-xl p-8 border-t-4 border-red-500 text-center animate-fade-in">
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Icons.AlertOctagon className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">Something went wrong</h1>
            <p className="text-slate-500 mb-6">The application encountered an unexpected error.</p>
            <div className="bg-slate-100 rounded-lg p-4 text-left mb-6 overflow-hidden text-xs font-mono text-red-600">
               {this.state.error?.toString()}
            </div>
            <button onClick={this.handleReset} className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
              <Icons.RefreshCw className="w-4 h-4" /> Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- TYPES ---
interface Toast {
  id: string;
  message: string;
  type: 'SUCCESS' | 'ERROR' | 'INFO';
}

interface MessageTemplate {
  id: string;
  name: string;
  content: string;
  type: string;
  variables: string[];
}

interface ContactOrder {
  id: string;
  patient_id: string;
  brand: string;
  quantity: string;
  eye: string;
  power: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'DENIED' | 'ORDERED' | 'RECEIVED' | 'PICKED_UP';
  rx_expiration: string;
  created_at: string;
  staff_notes?: string;
}

interface MessageLog {
  id: string;
  patient_id: string;
  direction: 'INBOUND' | 'OUTBOUND';
  content: string;
  status: 'SENT' | 'RECEIVED' | 'FAILED';
  timestamp: string;
  type: string;
}

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  current_brand?: string;
  current_power_od?: string;
  current_power_os?: string;
  next_recall_date: string;
}

// --- DATA ---
const INITIAL_PATIENTS: Patient[] = [
  { id: '1', first_name: 'John', last_name: 'Doe', phone: '555-0101', current_brand: 'Acuvue Oasys', current_power_od: '-2.00', current_power_os: '-2.25', next_recall_date: '2023-10-01' },
  { id: '2', first_name: 'Jane', last_name: 'Smith', phone: '555-0102', current_brand: 'Dailies Total 1', current_power_od: '-1.50', current_power_os: '-1.50', next_recall_date: '2023-12-15' },
];

const INITIAL_APPOINTMENTS = [
  { id: '101', patient_id: '1', date: '2023-10-25T10:00:00', type: 'Exam', check_in_state: 'PENDING' },
];

const INITIAL_ORDERS: ContactOrder[] = [
  { id: '201', patient_id: '1', brand: 'Acuvue Oasys', quantity: '2 Boxes', eye: 'BOTH', power: '-2.00/-2.25', status: 'PENDING_APPROVAL', rx_expiration: '2024-01-01', created_at: '2023-10-20T09:00:00' }
];

const INITIAL_MESSAGES: MessageLog[] = [
  { id: '301', patient_id: '1', direction: 'INBOUND', content: 'Can I reorder contacts?', status: 'RECEIVED', timestamp: '2023-10-19T14:30:00', type: 'GENERAL' },
  { id: '302', patient_id: '1', direction: 'OUTBOUND', content: 'Sure, you can use the portal.', status: 'SENT', timestamp: '2023-10-19T14:35:00', type: 'GENERAL' },
];

const INITIAL_TEMPLATES: MessageTemplate[] = [
  { id: 't1', name: 'Recall', content: 'Hi {name}, it is time for your exam.', type: 'RECALL', variables: ['name'] }
];

const INITIAL_SETTINGS = {
  name: 'Bright Eyes Optometry',
  phone: '555-1234'
};

const INITIAL_USERS = [
  { id: 'u1', name: 'Dr. Eye', role: 'Optometrist', avatar: 'DE' },
  { id: 'u2', name: 'Admin Alice', role: 'Staff', avatar: 'AA' }
];

const INITIAL_CAMPAIGNS = [
  { id: 'c1', name: 'End of Year Benefits', type: 'Recall' },
  { id: 'c2', name: 'Back to School', type: 'Recall' }
];

// --- MISSING COMPONENTS ---
const ToastContainer = ({ toasts, removeToast }: { toasts: Toast[], removeToast: (id: string) => void }) => (
  <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
    {toasts.map(t => (
      <div key={t.id} className={`p-4 rounded-lg shadow-xl text-white font-medium pointer-events-auto transition-all transform translate-y-0 ${t.type === 'ERROR' ? 'bg-red-600' : t.type === 'SUCCESS' ? 'bg-green-600' : 'bg-blue-600'} cursor-pointer flex items-center gap-3`} onClick={() => removeToast(t.id)}>
        {t.type === 'SUCCESS' && <Icons.Check className="w-5 h-5" />}
        {t.type === 'ERROR' && <Icons.AlertCircle className="w-5 h-5" />}
        {t.message}
      </div>
    ))}
  </div>
);

const Sidebar = ({ currentView, onNavigate, isMobileOpen, onCloseMobile }: any) => {
  const links = [
    { id: 'dashboard', label: 'Dashboard', icon: Icons.Home },
    { id: 'appointments', label: 'Appointments', icon: Icons.Calendar },
    { id: 'patients', label: 'Patients', icon: Icons.Users },
    { id: 'orders', label: 'Orders', icon: Icons.Package },
    { id: 'recalls', label: 'Recalls', icon: Icons.Activity },
    { id: 'messaging', label: 'Messaging', icon: Icons.MessageSquare },
    { id: 'reports', label: 'Reports', icon: Icons.BarChart },
    { id: 'settings', label: 'Settings', icon: Icons.Settings },
  ];

  return (
    <>
      {isMobileOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onCloseMobile} />}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out lg:relative lg:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
           <span className="font-bold text-xl text-blue-600 tracking-tight flex items-center gap-2">
             <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center">
               <Icons.Activity className="w-5 h-5" />
             </div>
             OptiFlow
           </span>
        </div>
        <nav className="p-4 space-y-1">
          {links.map(link => (
            <button
              key={link.id}
              onClick={() => { onNavigate(link.id); onCloseMobile(); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${currentView === link.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <link.icon className={`w-5 h-5 ${currentView === link.id ? 'text-blue-600' : 'text-slate-400'}`} />
              {link.label}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
};

const Header = ({ onSearch, searchTerm, onToggleMobileMenu, onQuickAction }: any) => (
  <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30">
    <div className="flex items-center gap-4">
      <button onClick={onToggleMobileMenu} className="lg:hidden text-slate-500 hover:text-slate-700">
        <Icons.Menu className="w-6 h-6" />
      </button>
      <div className="relative hidden md:block group">
        <Icons.Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
        <input 
          type="text" 
          placeholder="Search patients, appointments..." 
          value={searchTerm}
          onChange={(e) => onSearch(e.target.value)}
          className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64 lg:w-80 transition-all"
        />
      </div>
    </div>
    <div className="flex items-center gap-4">
      <button 
        onClick={onQuickAction} 
        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors hidden sm:flex items-center gap-2 shadow-sm shadow-blue-200 active:scale-95"
      >
        <Icons.Plus className="w-4 h-4" />
        Quick Create
      </button>
      <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
        <Icons.Bell className="w-5 h-5" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
      </button>
      <div className="w-9 h-9 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm border border-blue-200">
        DE
      </div>
    </div>
  </header>
);

const SetupWizard = ({ currentStep, onStepComplete, calendarConnected, onToggleCalendar, onClose }: any) => {
  const steps = [
    { title: 'Connect Calendar', description: 'Sync with Google or Outlook' },
    { title: 'Import Patients', description: 'Upload CSV or connect EHR' },
    { title: 'Configure SMS', description: 'Set up automated reminders' },
    { title: 'Finish', description: 'Ready to go!' }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
      <div className="flex justify-between items-center mb-6">
         <div>
            <h2 className="font-bold text-lg text-slate-800">Setup Guide</h2>
            <p className="text-slate-500 text-sm">Complete these steps to get started</p>
         </div>
         <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><Icons.X className="w-5 h-5" /></button>
      </div>
      
      <div className="flex items-center gap-2 mb-8">
        {steps.map((step, idx) => (
          <React.Fragment key={idx}>
            <div className={`flex items-center gap-2 ${currentStep > idx + 1 ? 'text-green-600' : currentStep === idx + 1 ? 'text-blue-600' : 'text-slate-300'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 font-bold ${currentStep > idx + 1 ? 'border-green-600 bg-green-50' : currentStep === idx + 1 ? 'border-blue-600 bg-blue-50' : 'border-slate-300'}`}>
                {currentStep > idx + 1 ? <Icons.Check className="w-4 h-4" /> : idx + 1}
              </div>
              <span className="font-medium text-sm hidden md:block">{step.title}</span>
            </div>
            {idx < steps.length - 1 && <div className="h-0.5 flex-1 bg-slate-100 mx-2" />}
          </React.Fragment>
        ))}
      </div>

      <div className="bg-slate-50 rounded-lg p-6">
        {currentStep === 1 && (
           <div className="space-y-4">
              <h3 className="font-semibold text-slate-800">Sync your calendar</h3>
              <div className="flex gap-4">
                 <button onClick={() => onToggleCalendar('google')} className={`flex items-center gap-3 px-4 py-3 border rounded-lg bg-white ${calendarConnected.google ? 'border-green-500 text-green-700' : 'border-slate-200 hover:border-blue-500'}`}>
                    <Icons.Calendar className="w-5 h-5" /> Google Calendar {calendarConnected.google && <Icons.Check className="w-4 h-4 ml-2" />}
                 </button>
                 <button onClick={() => onToggleCalendar('outlook')} className={`flex items-center gap-3 px-4 py-3 border rounded-lg bg-white ${calendarConnected.outlook ? 'border-green-500 text-green-700' : 'border-slate-200 hover:border-blue-500'}`}>
                    <Icons.Calendar className="w-5 h-5" /> Outlook {calendarConnected.outlook && <Icons.Check className="w-4 h-4 ml-2" />}
                 </button>
              </div>
           </div>
        )}
        {currentStep === 2 && <div className="text-slate-600">Patient import mock interface...</div>}
        {currentStep === 3 && <div className="text-slate-600">SMS configuration mock interface...</div>}
        
        <div className="mt-6 flex justify-end">
           <button 
              onClick={() => onStepComplete(currentStep + 1)} 
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
           >
              {currentStep === 3 ? 'Finish Setup' : 'Next Step'}
           </button>
        </div>
      </div>
    </div>
  );
};

const DashboardView = ({ stats, onNavigate }: any) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow group" onClick={() => onNavigate('appointments')}>
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-blue-50 rounded-lg text-blue-600 group-hover:bg-blue-100 transition-colors"><Icons.Calendar className="w-6 h-6" /></div>
        <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">+12%</span>
      </div>
      <div className="text-3xl font-bold text-slate-900">{stats.noShows}</div>
      <div className="text-sm text-slate-500">Appointments Today</div>
    </div>
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow group" onClick={() => onNavigate('recalls')}>
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-purple-50 rounded-lg text-purple-600 group-hover:bg-purple-100 transition-colors"><Icons.Activity className="w-6 h-6" /></div>
        <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">+5%</span>
      </div>
      <div className="text-3xl font-bold text-slate-900">{stats.recalls}</div>
      <div className="text-sm text-slate-500">Recalls Due</div>
    </div>
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow group" onClick={() => onNavigate('orders')}>
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-orange-50 rounded-lg text-orange-600 group-hover:bg-orange-100 transition-colors"><Icons.Package className="w-6 h-6" /></div>
        <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">+18%</span>
      </div>
      <div className="text-3xl font-bold text-slate-900">{stats.orders}</div>
      <div className="text-sm text-slate-500">Pending Orders</div>
    </div>
  </div>
);

const PatientsView = ({ patients, onAddPatient }: any) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-fade-in">
    <div className="flex justify-between items-center mb-6">
        <h2 className="font-bold text-lg text-slate-800">Patient List</h2>
        <button 
          onClick={onAddPatient}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm active:scale-95"
        >
          <Icons.Plus className="w-4 h-4" /> Add Patient
        </button>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="text-slate-400 text-xs uppercase tracking-wider bg-slate-50/50">
          <tr>
            <th className="px-4 py-3 font-medium rounded-tl-lg">Name</th>
            <th className="px-4 py-3 font-medium">Phone</th>
            <th className="px-4 py-3 font-medium">Brand</th>
            <th className="px-4 py-3 font-medium rounded-tr-lg">Next Recall</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {patients.map((p: any) => (
            <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
              <td className="px-4 py-3 font-medium text-slate-900 group-hover:text-blue-600">{p.first_name} {p.last_name}</td>
              <td className="px-4 py-3 text-slate-500">{p.phone}</td>
              <td className="px-4 py-3 text-slate-500">{p.current_brand || '-'}</td>
              <td className="px-4 py-3 text-slate-500">{new Date(p.next_recall_date).toLocaleDateString()}</td>
            </tr>
          ))}
          {patients.length === 0 && (
             <tr><td colSpan={4} className="p-8 text-center text-slate-400 italic">No patients found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const AppointmentsView = ({ appointments, patients, onSendCheckIn, onSimulateArrival, onConfirmCheckIn }: any) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-fade-in">
    <h2 className="font-bold text-lg text-slate-800 mb-6">Appointments</h2>
    <div className="space-y-4">
      {appointments.map((appt: any) => {
        const patient = patients.find((p: any) => p.id === appt.patient_id);
        return (
          <div key={appt.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-slate-100 rounded-lg hover:border-blue-200 transition-colors bg-white gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-50 rounded-xl flex flex-col items-center justify-center text-blue-700 font-bold leading-none border border-blue-100">
                <span className="text-[10px] uppercase font-bold tracking-wider mb-0.5">{new Date(appt.date).toLocaleString('default', { month: 'short' })}</span>
                <span className="text-xl">{new Date(appt.date).getDate()}</span>
              </div>
              <div>
                <div className="font-bold text-slate-900 text-lg">{patient ? `${patient.first_name} ${patient.last_name}` : 'Unknown'}</div>
                <div className="text-sm text-slate-500 flex items-center gap-2">
                  <span className="font-medium text-slate-700">{new Date(appt.date).toLocaleTimeString([], {hour: 'numeric', minute:'2-digit'})}</span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                  <span>{appt.type}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto">
               {appt.check_in_state === 'PENDING' && (
                  <button onClick={() => onSendCheckIn(appt.id)} className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors border border-blue-100">
                     Send Check-in
                  </button>
               )}
               {appt.check_in_state === 'REQUEST_SENT' && (
                  <button onClick={() => onSimulateArrival(appt.id)} className="px-3 py-1.5 text-xs font-bold text-orange-600 bg-orange-50 rounded-md hover:bg-orange-100 transition-colors border border-orange-100">
                     Simulate Arrival
                  </button>
               )}
               {appt.check_in_state === 'ARRIVED' && (
                  <button onClick={() => onConfirmCheckIn(appt.id)} className="px-3 py-1.5 text-xs font-bold text-green-600 bg-green-50 rounded-md hover:bg-green-100 transition-colors border border-green-100 animate-pulse">
                     Confirm
                  </button>
               )}
               {appt.check_in_state === 'CONFIRMED' && (
                  <span className="px-3 py-1.5 text-xs font-bold text-slate-500 bg-slate-100 rounded-md border border-slate-200 flex items-center gap-1">
                    <Icons.Check className="w-3 h-3" /> Checked In
                  </span>
               )}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

const ContactOrdersView = ({ orders, patients, onUpdateStatus, onLaunchPortal }: any) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-fade-in">
    <div className="flex justify-between items-center mb-6">
       <h2 className="font-bold text-lg text-slate-800">Contact Lens Orders</h2>
       <button onClick={onLaunchPortal} className="px-4 py-2 bg-slate-800 text-white text-sm font-medium rounded-lg hover:bg-slate-700 shadow-sm">Open Patient Portal</button>
    </div>
    <div className="space-y-4">
      {orders.map((order: any) => {
        const patient = patients.find((p: any) => p.id === order.patient_id);
        return (
          <div key={order.id} className="border border-slate-200 rounded-lg p-4 bg-white">
            <div className="flex justify-between items-start mb-4">
               <div>
                  <div className="font-bold text-slate-900">{patient ? `${patient.first_name} ${patient.last_name}` : 'Unknown'}</div>
                  <div className="text-sm text-slate-500">{order.brand} • {order.quantity}</div>
               </div>
               <span className={`text-xs font-bold px-2 py-1 rounded uppercase border ${order.status === 'APPROVED' ? 'bg-green-50 text-green-700 border-green-200' : order.status === 'DENIED' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                  {order.status.replace('_', ' ')}
               </span>
            </div>
            {order.status === 'PENDING_APPROVAL' && (
               <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
                  <button onClick={() => onUpdateStatus(order.id, 'APPROVED', '')} className="flex-1 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 transition-colors">Approve</button>
                  <button onClick={() => onUpdateStatus(order.id, 'DENIED', 'Rx Expired')} className="flex-1 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-bold hover:bg-red-100 transition-colors">Deny</button>
               </div>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

const RecallsView = ({ patients, campaigns, onRunCampaign }: any) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-fade-in">
    <h2 className="font-bold text-lg text-slate-800 mb-6">Recall Campaigns</h2>
    <div className="grid md:grid-cols-2 gap-4">
       {campaigns.map((c: any) => (
          <div key={c.id} className="border border-slate-200 rounded-xl p-5 hover:border-blue-300 transition-colors bg-white">
             <div className="flex items-center justify-between mb-2">
                <div className="font-bold text-slate-900">{c.name}</div>
                <Icons.Send className="w-4 h-4 text-slate-400" />
             </div>
             <p className="text-sm text-slate-500 mb-4">Targeting {patients.length} eligible patients</p>
             <button onClick={() => onRunCampaign(c.id)} className="w-full py-2 bg-slate-50 text-slate-600 font-medium rounded-lg hover:bg-slate-100 transition-colors border border-slate-200">Run Campaign</button>
          </div>
       ))}
    </div>
  </div>
);

// --- MODALS ---

const AppointmentModal = ({ isOpen, onClose, onSave, patients }: any) => {
  const [patientId, setPatientId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [type, setType] = useState('Exam');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!patientId || !date || !time) return;
    const dateTime = new Date(`${date}T${time}`);
    onSave({ patient_id: patientId, date: dateTime.toISOString(), type, check_in_state: 'PENDING' });
    onClose();
    // Reset
    setPatientId(''); setDate(''); setTime(''); setType('Exam');
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
           <h3 className="font-bold text-lg text-slate-800">New Appointment</h3>
           <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"><Icons.X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-4">
           <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Patient</label>
              <select className="w-full p-2.5 border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none" value={patientId} onChange={e => setPatientId(e.target.value)}>
                <option value="">Select a patient...</option>
                {patients.map((p: any) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
              </select>
           </div>
           <div className="grid grid-cols-2 gap-4">
              <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                 <input type="date" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={date} onChange={e => setDate(e.target.value)} />
              </div>
              <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                 <input type="time" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={time} onChange={e => setTime(e.target.value)} />
              </div>
           </div>
           <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <select className="w-full p-2.5 border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none" value={type} onChange={e => setType(e.target.value)}>
                 <option>Exam</option>
                 <option>Follow Up</option>
                 <option>Contact Lens Check</option>
                 <option>Emergency</option>
              </select>
           </div>
           <button onClick={handleSubmit} className="w-full py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 mt-2">
              Book Appointment
           </button>
        </div>
      </div>
    </div>
  );
};

const PatientModal = ({ isOpen, onClose, onSave }: any) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  
  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!firstName || !lastName || !phone) return;
    onSave({ 
      first_name: firstName, 
      last_name: lastName, 
      phone, 
      next_recall_date: new Date(Date.now() + 31536000000).toISOString() // 1 year from now
    });
    onClose();
    setFirstName(''); setLastName(''); setPhone('');
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
           <h3 className="font-bold text-lg text-slate-800">Add New Patient</h3>
           <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"><Icons.X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-4">
           <div className="grid grid-cols-2 gap-4">
              <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
                 <input type="text" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Jane" />
              </div>
              <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
                 <input type="text" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Doe" />
              </div>
           </div>
           <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
              <input type="tel" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={phone} onChange={e => setPhone(e.target.value)} placeholder="555-0123" />
           </div>
           <button onClick={handleSubmit} className="w-full py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 mt-2">
              Create Patient Record
           </button>
        </div>
      </div>
    </div>
  );
};

const TemplateGeneratorModal = ({ isOpen, onClose, onSave }: any) => {
  const [prompt, setPrompt] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Create a professional, short, and friendly SMS message template for an optometry practice based on this request: "${prompt}". Return ONLY the message content. Use placeholders like {patient_name} or {time} if needed.`
      });
      setGeneratedContent((response.text || "").trim());
    } catch (e) {
      console.error(e);
      setGeneratedContent("Error generating template. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
     if(!name || !generatedContent) return;
     onSave({
        id: GENERATE_ID(),
        name,
        content: generatedContent,
        type: 'CUSTOM',
        variables: []
     });
     onClose();
     setPrompt(''); setGeneratedContent(''); setName('');
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-purple-50 to-white">
           <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
             <Icons.Sparkles className="w-5 h-5 text-purple-600" />
             AI Template Creator
           </h3>
           <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"><Icons.X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-4">
           <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">What kind of message do you need?</label>
              <textarea 
                 className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm min-h-[80px]" 
                 placeholder="e.g., A friendly reminder for patients to use their insurance benefits before the end of the year."
                 value={prompt}
                 onChange={e => setPrompt(e.target.value)}
              />
           </div>
           
           <button 
              onClick={handleGenerate} 
              disabled={loading || !prompt}
              className="w-full py-2.5 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition-colors shadow-lg shadow-purple-200 flex items-center justify-center gap-2 disabled:opacity-50"
           >
              {loading ? <Icons.Loader2 className="w-4 h-4 animate-spin" /> : <Icons.Sparkles className="w-4 h-4" />}
              {loading ? 'Generating...' : 'Generate with AI'}
           </button>

           {generatedContent && (
              <div className="pt-4 border-t border-slate-100 animate-in fade-in slide-in-from-top-2">
                 <div className="mb-3">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Template Name</label>
                    <input 
                       type="text" 
                       className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                       placeholder="e.g., Year End Benefits"
                       value={name}
                       onChange={e => setName(e.target.value)}
                    />
                 </div>
                 <div className="mb-3">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Generated Content</label>
                    <textarea 
                       className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm min-h-[80px]" 
                       value={generatedContent}
                       onChange={e => setGeneratedContent(e.target.value)}
                    />
                 </div>
                 <button onClick={handleSave} className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-colors">
                    Save Template
                 </button>
              </div>
           )}
        </div>
      </div>
    </div>
  );
};


const MessagingView = ({ messages, templates, onOpenTemplateModal, patients, onNavigateToPatient }: any) => {
   const getPatient = (id: string) => patients.find((p: any) => p.id === id);

   return (
   <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-fade-in">
      <h2 className="font-bold text-lg text-slate-800 mb-6">Message Center</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="border border-slate-200 rounded-xl p-4 h-96 overflow-y-auto">
            <h3 className="font-semibold text-slate-700 mb-4 sticky top-0 bg-white pb-2 border-b border-slate-50">Recent Logs</h3>
            <div className="space-y-3">
               {messages.map((msg: any) => {
                  const patient = getPatient(msg.patient_id);
                  const isInbound = msg.direction === 'INBOUND';
                  return (
                  <div key={msg.id} className={`text-sm p-3 rounded-lg border ${isInbound ? 'bg-blue-50/50 border-blue-100' : 'bg-white border-slate-200'}`}>
                     <div className="flex justify-between mb-1 items-start">
                        <div className="font-bold text-slate-800">
                           {isInbound ? (
                              <div className="flex flex-col">
                                 <span className="flex items-center gap-2 text-blue-700">
                                    <Icons.PhoneIncoming className="w-3 h-3" />
                                    {patient ? `${patient.first_name} ${patient.last_name}` : 'Unknown'}
                                 </span>
                                 <div className="flex items-center gap-3 mt-0.5">
                                    <span className="text-xs font-normal text-slate-500 ml-5">
                                       {patient?.phone}
                                    </span>
                                    {patient && (
                                       <button 
                                          onClick={() => onNavigateToPatient(patient.id)}
                                          className="text-[10px] bg-white border border-blue-200 text-blue-600 px-2 py-0.5 rounded-full hover:bg-blue-50 flex items-center gap-1 transition-colors font-semibold"
                                       >
                                          View Account <Icons.ExternalLink className="w-2.5 h-2.5" />
                                       </button>
                                    )}
                                 </div>
                              </div>
                           ) : (
                              <span className="flex items-center gap-2 text-slate-500">
                                 <Icons.Send className="w-3 h-3" />
                                 To: {patient ? `${patient.first_name} ${patient.last_name}` : 'Unknown'}
                              </span>
                           )}
                        </div>
                        <span className="text-slate-400 text-xs whitespace-nowrap">{new Date(msg.timestamp).toLocaleDateString()} {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                     </div>
                     <p className={`text-slate-700 mt-2 pl-5 leading-relaxed ${isInbound ? 'font-medium' : ''}`}>{msg.content}</p>
                  </div>
               )})}
            </div>
         </div>
         <div className="border border-slate-200 rounded-xl p-4">
             <h3 className="font-semibold text-slate-700 mb-4">Templates</h3>
             <div className="space-y-2 h-[260px] overflow-y-auto pr-1">
                {templates.map((t: any) => (
                   <div key={t.id} className="p-3 border border-slate-100 rounded hover:bg-slate-50 cursor-pointer group transition-colors">
                      <div className="flex justify-between">
                         <div className="font-medium text-slate-800 group-hover:text-blue-600 transition-colors">{t.name}</div>
                         <div className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase tracking-wider">{t.type.split('_')[0]}</div>
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-1">{t.content}</div>
                   </div>
                ))}
             </div>
             <button onClick={onOpenTemplateModal} className="mt-4 w-full py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2">
                <Icons.Sparkles className="w-4 h-4" /> Create AI Template
             </button>
         </div>
      </div>
   </div>
   );
};

const ReportsView = ({ appointments }: any) => (
   <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-fade-in">
      <h2 className="font-bold text-lg text-slate-800 mb-6">Practice Reports</h2>
      <div className="p-12 text-center text-slate-500">
         <Icons.BarChart className="w-16 h-16 mx-auto mb-4 text-slate-300" />
         <p>Comprehensive reporting dashboard coming soon.</p>
      </div>
   </div>
);

const SettingsView = ({ settings, users }: any) => (
   <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-fade-in mb-6">
      <h2 className="font-bold text-lg text-slate-800 mb-6">Practice Settings</h2>
      <div className="grid md:grid-cols-2 gap-8">
         <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Practice Name</label>
            <input type="text" value={settings.name} readOnly className="w-full p-2 border border-slate-200 rounded bg-slate-50" />
         </div>
         <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
            <input type="text" value={settings.phone} readOnly className="w-full p-2 border border-slate-200 rounded bg-slate-50" />
         </div>
      </div>
      <h3 className="font-bold text-slate-800 mt-8 mb-4">User Management</h3>
      <div className="space-y-3">
         {users.map((u: any) => (
            <div key={u.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
               <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">{u.avatar}</div>
               <div>
                  <div className="font-medium text-slate-900">{u.name}</div>
                  <div className="text-xs text-slate-500">{u.role}</div>
               </div>
            </div>
         ))}
      </div>
   </div>
);

const PatientPortalSimulator = ({ patients, onClose, onSubmitOrder }: any) => {
   const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id);
   const [qty, setQty] = useState('1 Box');

   return (
      <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in zoom-in-95">
         <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
               <h3 className="font-bold text-xl">Patient Portal</h3>
               <button onClick={onClose} className="hover:bg-blue-500 p-1 rounded transition-colors"><Icons.X className="w-5 h-5" /></button>
            </div>
            <div className="p-6">
               <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Simulate Login As:</label>
                  <select 
                     className="w-full p-2 border border-slate-200 rounded-lg"
                     value={selectedPatientId}
                     onChange={e => setSelectedPatientId(e.target.value)}
                  >
                     {patients.map((p: any) => (
                        <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
                     ))}
                  </select>
               </div>
               <div className="p-4 bg-slate-50 rounded-xl mb-6 border border-slate-100">
                  <h4 className="font-bold text-slate-800 mb-2">Order Contacts</h4>
                  <p className="text-sm text-slate-500 mb-3">Reorder your prescription lenses.</p>
                  <select className="w-full p-2 border border-slate-200 rounded mb-3" value={qty} onChange={e => setQty(e.target.value)}>
                     <option>1 Box</option>
                     <option>2 Boxes</option>
                     <option>4 Boxes (Year Supply)</option>
                  </select>
                  <button 
                     onClick={() => { onSubmitOrder(selectedPatientId, qty); onClose(); }}
                     className="w-full py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors"
                  >
                     Place Order
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
};

// --- APP COMPONENT ---

const App = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [setupStep, setSetupStep] = useState(1);
  const [calendarConnected, setCalendarConnected] = useState({ google: false, outlook: false });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPortalOpen, setIsPortalOpen] = useState(false); 
  const [showWizard, setShowWizard] = useState(true); 
  
  // Modal States
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  // Data State
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [templates, setTemplates] = useState(INITIAL_TEMPLATES);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [users, setUsers] = useState(INITIAL_USERS);

  // Initialize Logger
  useEffect(() => {
    Logger.info('App', 'Application Initialized');
  }, []);

  const addToast = (message: string, type: 'SUCCESS' | 'ERROR' | 'INFO' = 'INFO') => {
    const id = Math.random().toString(36);
    setToasts(prev => [...prev, { id, message, type }]);
    
    if (type === 'ERROR') Logger.error('Toast', message);
    else if (type === 'SUCCESS') Logger.info('Toast', message);
    else Logger.info('Toast', message);

    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
  };

  const handleStepComplete = (nextStep: number) => {
    setSetupStep(nextStep);
    Logger.info('SetupWizard', `Step ${nextStep - 1} completed. Moving to ${nextStep}`);
    if (nextStep === 4) {
      addToast('System automation enabled!', 'SUCCESS');
      setTimeout(() => setShowWizard(false), 2000); 
    }
  };

  // Handlers for Data Updates
  const handleAddAppointment = (apptData: any) => {
     const newAppt = {
        id: GENERATE_ID(),
        ...apptData
     };
     setAppointments(prev => [...prev, newAppt]);
     addToast('Appointment scheduled successfully', 'SUCCESS');
     setCurrentView('appointments');
  };

  const handleAddPatient = (patientData: any) => {
     const newPatient = {
        id: GENERATE_ID(),
        ...patientData
     };
     setPatients(prev => [...prev, newPatient]);
     addToast('New patient registered', 'SUCCESS');
     // Navigate to patients view and select/search this patient (optional, but good UX)
     setCurrentView('patients');
     setSearchTerm(patientData.last_name); 
  };

  const handleAddTemplate = (templateData: any) => {
     setTemplates(prev => [...prev, templateData]);
     addToast('AI Template saved successfully', 'SUCCESS');
  };

  const handleUpdateOrderStatus = (id: string, status: ContactOrder['status'], note: string) => {
    try {
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status, staff_notes: note } : o));
      
      const order = orders.find(o => o.id === id);
      const patient = patients.find(p => p.id === order?.patient_id);

      Logger.info('OrderManagement', `Order ${id} updated to status: ${status}`, { note });

      if (patient && order) {
         let msgContent = '';
         let type: MessageLog['type'] = 'GENERAL';

         if (status === 'APPROVED') {
            msgContent = `Great news ${patient.first_name}! Your contact lens order for ${order.brand} has been approved. ${note ? `\nNote: ${note}` : ''}`;
            addToast(`Order approved. Notification sent to ${patient.first_name}.`, 'SUCCESS');
         } else if (status === 'DENIED') {
            msgContent = `Hi ${patient.first_name}, regarding your recent contact lens request: It was not approved. Reason: ${note}. Please call us if you have questions.`;
            addToast(`Order denied. Notification sent to ${patient.first_name}.`, 'INFO');
         }

         if (msgContent) {
            const msg: MessageLog = {
               id: GENERATE_ID(),
               patient_id: patient.id,
               direction: 'OUTBOUND',
               content: msgContent,
               status: 'SENT',
               timestamp: new Date().toISOString(),
               type: type
            };
            setMessages(prev => [msg, ...prev]);
         }
      }
    } catch (e) {
       Logger.error('OrderManagement', 'Failed to update order status', e);
       addToast('Error updating order status', 'ERROR');
    }
  };

  const handleNewPortalOrder = (patientId: string, quantity: string) => {
     try {
       const patient = patients.find(p => p.id === patientId);
       
       if (!patientId || !quantity) {
          throw new Error('Invalid order data: Missing patient ID or Quantity');
       }

       if (patient) {
          const newOrder: ContactOrder = {
             id: GENERATE_ID(),
             patient_id: patientId,
             brand: patient.current_brand || 'Generic',
             quantity: quantity,
             eye: 'BOTH',
             power: `${patient.current_power_od || ''}/${patient.current_power_os || ''}`,
             status: 'PENDING_APPROVAL',
             rx_expiration: patient.next_recall_date || new Date().toISOString(),
             created_at: new Date().toISOString()
          };
          setOrders(prev => [newOrder, ...prev]);
          Logger.info('PortalSimulator', `New order received from ${patient.first_name}`, newOrder);
          addToast(`New order received from ${patient.first_name}`, 'SUCCESS');
          setCurrentView('orders');
       } else {
          throw new Error('Patient not found');
       }
     } catch (e) {
        Logger.error('PortalSimulator', 'Failed to submit order', e);
        addToast('Failed to submit order. Please try again.', 'ERROR');
     }
  };

  const handleRunCampaign = (campaignId: string) => {
     try {
       const campaign = INITIAL_CAMPAIGNS.find(c => c.id === campaignId);
       if (!campaign) {
          throw new Error('Campaign ID not found');
       }

       Logger.info('CampaignManager', `Starting campaign run: ${campaign.name}`);

       let sentCount = 0;
       const newMessages: MessageLog[] = [];
       
       const today = new Date();
       patients.forEach(p => {
          if (p.next_recall_date && new Date(p.next_recall_date) < today) {
             let msgContent = `Hi ${p.first_name}, it's time for your annual eye exam at ${settings.name}. Book now: link.com/book`;
             if (p.current_brand) {
                msgContent += `\n\nNeed more contacts? Reorder in seconds: ${PORTAL_LINK}`;
             }

             newMessages.push({
                id: GENERATE_ID(),
                patient_id: p.id,
                direction: 'OUTBOUND',
                content: msgContent,
                status: 'SENT',
                timestamp: new Date().toISOString(),
                type: 'RECALL'
             });
             sentCount++;
          }
       });

       if (sentCount > 0) {
          setMessages(prev => [...newMessages, ...prev]);
          Logger.info('CampaignManager', `Campaign completed successfully. Messages sent: ${sentCount}`);
          addToast(`Campaign "${campaign.name}" sent to ${sentCount} patients.`, 'SUCCESS');
       } else {
          Logger.warn('CampaignManager', `Campaign ran but no eligible patients were found.`);
          addToast('No eligible patients found for this campaign.', 'INFO');
       }
     } catch (e) {
        Logger.error('CampaignManager', 'Critical error running campaign', e);
        addToast('System Error: Could not run campaign.', 'ERROR');
     }
  };

  const handleSendCheckIn = (id: string) => {
    try {
      setAppointments(prev => prev.map(a => 
        a.id === id ? { ...a, check_in_state: 'REQUEST_SENT' } : a
      ));
      const appt = appointments.find(a => a.id === id);
      if (appt) {
        const msg: MessageLog = {
          id: GENERATE_ID(),
          patient_id: appt.patient_id,
          direction: 'OUTBOUND',
          content: `Hi! Please check in when you arrive by clicking: https://opt.ops/ci/${id}`,
          status: 'SENT',
          timestamp: new Date().toISOString(),
          type: 'CHECK_IN'
        };
        setMessages(prev => [msg, ...prev]);
        addToast('Check-in link sent to patient', 'SUCCESS');
      }
    } catch (e) {
       addToast('Failed to send check-in link', 'ERROR');
    }
  };

  const handleSimulateArrival = (id: string) => {
    setAppointments(prev => prev.map(a => 
      a.id === id ? { ...a, check_in_state: 'ARRIVED' } : a
    ));
    addToast('Patient marked as Arrived (Simulated)', 'INFO');
  };

  const handleConfirmCheckIn = (id: string) => {
    setAppointments(prev => prev.map(a => 
      a.id === id ? { ...a, check_in_state: 'CONFIRMED' } : a
    ));
    const appt = appointments.find(a => a.id === id);
    if (appt) {
        const msg: MessageLog = {
        id: GENERATE_ID(),
        patient_id: appt.patient_id,
        direction: 'OUTBOUND',
        content: `You are checked in! Please have a seat, we will be with you shortly.`,
        status: 'SENT',
        timestamp: new Date().toISOString(),
        type: 'CHECK_IN'
      };
      setMessages(prev => [msg, ...prev]);
      addToast('Check-in confirmed & patient notified', 'SUCCESS');
    }
  };

  const handleNavigateToPatient = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
       setCurrentView('patients');
       setSearchTerm(patient.first_name); // Or last name, or full name if search logic supports it
       addToast(`Filtered for ${patient.first_name} ${patient.last_name}`, 'INFO');
    }
  };

  const triggerError = () => {
     throw new Error("Simulated Critical System Failure");
  };

  return (
    <div className="flex bg-slate-50 min-h-screen font-sans text-slate-900">
      <Sidebar 
         currentView={currentView} 
         onNavigate={setCurrentView} 
         isMobileOpen={isMobileMenuOpen}
         onCloseMobile={() => setIsMobileMenuOpen(false)}
      />
      
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <Header 
           onSearch={setSearchTerm} 
           searchTerm={searchTerm} 
           onToggleMobileMenu={() => setIsMobileMenuOpen(true)}
           onQuickAction={() => setIsAppointmentModalOpen(true)}
        />
        
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300">
          <div className="max-w-7xl mx-auto h-full flex flex-col">
            {showWizard && setupStep <= 3 && (
              <SetupWizard 
                currentStep={setupStep} 
                onStepComplete={handleStepComplete}
                calendarConnected={calendarConnected}
                onToggleCalendar={(type: 'google' | 'outlook') => setCalendarConnected(prev => ({ ...prev, [type]: !prev[type] }))}
                onClose={() => setShowWizard(false)}
              />
            )}
            
            {currentView === 'dashboard' && (
              <DashboardView 
                 stats={{noShows: 42, recalls: 85, orders: 126}} 
                 onNavigate={setCurrentView}
              />
            )}
            
            {currentView === 'patients' && (
               <PatientsView 
                  patients={patients.filter(p => 
                     p.first_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                     p.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                     p.phone.includes(searchTerm)
                  )} 
                  onAddPatient={() => setIsPatientModalOpen(true)} 
               />
            )}
            
            {currentView === 'appointments' && (
              <AppointmentsView 
                appointments={appointments} 
                patients={patients}
                onSendCheckIn={handleSendCheckIn}
                onSimulateArrival={handleSimulateArrival}
                onConfirmCheckIn={handleConfirmCheckIn}
              />
            )}
            
            {currentView === 'orders' && (
              <ContactOrdersView 
                orders={orders} 
                patients={patients} 
                onUpdateStatus={handleUpdateOrderStatus} 
                onLaunchPortal={() => setIsPortalOpen(true)}
              />
            )}
            
            {currentView === 'recalls' && (
              <RecallsView 
                 patients={patients} 
                 campaigns={INITIAL_CAMPAIGNS}
                 onRunCampaign={handleRunCampaign}
              />
            )}

            {currentView === 'messaging' && (
              <MessagingView 
                messages={messages} 
                templates={templates} 
                onOpenTemplateModal={() => setIsTemplateModalOpen(true)}
                patients={patients}
                onNavigateToPatient={handleNavigateToPatient}
              />
            )}

            {currentView === 'reports' && (
              <ReportsView appointments={appointments} messages={messages} />
            )}

            {currentView === 'settings' && (
              <div className="space-y-4">
                 <SettingsView settings={settings} users={users} />
                 <div className="bg-slate-800 rounded-xl p-4 text-white">
                    <h3 className="flex items-center gap-2 font-bold mb-3"><Icons.Terminal className="w-4 h-4" /> Developer Tools</h3>
                    <button 
                       onClick={triggerError}
                       className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-sm font-bold transition-colors"
                    >
                       Trigger Crash (Test ErrorBoundary)
                    </button>
                 </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      <AppointmentModal 
         isOpen={isAppointmentModalOpen} 
         onClose={() => setIsAppointmentModalOpen(false)} 
         onSave={handleAddAppointment}
         patients={patients}
      />

      <PatientModal
         isOpen={isPatientModalOpen}
         onClose={() => setIsPatientModalOpen(false)}
         onSave={handleAddPatient}
      />

      <TemplateGeneratorModal
         isOpen={isTemplateModalOpen}
         onClose={() => setIsTemplateModalOpen(false)}
         onSave={handleAddTemplate}
      />

      {isPortalOpen && (
         <PatientPortalSimulator 
            patients={patients} 
            onClose={() => setIsPortalOpen(false)}
            onSubmitOrder={handleNewPortalOrder}
         />
      )}

      <ToastContainer toasts={toasts} removeToast={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
} else {
  console.error("Root element not found");
}