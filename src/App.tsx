import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Sales from './components/Sales';
import Suppliers from './components/Suppliers';
import UserManagement from './components/UserManagement';
import Reports from './components/Reports';
import Settings from './components/Settings';
import Login from './components/Login';
import { View, User, AuthState, Medicine, Sale, Supplier, PharmacySettings } from './types';
import { MOCK_MEDICINES, MOCK_SALES, MOCK_SUPPLIERS, MOCK_USERS } from './mockData';
import { Search, Bell, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

export default function App() {
  const [auth, setAuth] = useState<AuthState>(() => {
    const saved = localStorage.getItem('pharma_auth');
    return saved ? JSON.parse(saved) : { user: null, isAuthenticated: false };
  });

  const [currentView, setCurrentView] = useState<View>('dashboard');

  const [settings, setSettings] = useState<PharmacySettings>(() => {
    const saved = localStorage.getItem('pharma_settings');
    return saved ? JSON.parse(saved) : {
      name: 'PharmaCare',
      address: 'Accra, Ghana',
      phone: '+233 XX XXX XXXX',
      email: 'info@pharmacare.com',
      currency: 'GHS',
      currencySymbol: 'GHS',
      taxRate: 0,
      receiptFooter: 'Thank you for your purchase!'
    };
  });

  const [medicines, setMedicines] = useState<Medicine[]>(MOCK_MEDICINES);
  const [sales, setSales] = useState<Sale[]>(MOCK_SALES);
  const [suppliers, setSuppliers] = useState<Supplier[]>(MOCK_SUPPLIERS);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    localStorage.setItem('pharma_auth', JSON.stringify(auth));
    if (!auth.isAuthenticated) {
      setCurrentView('login');
    } else if (currentView === 'login') {
      setCurrentView('dashboard');
    }
  }, [auth]);

  useEffect(() => {
    localStorage.setItem('pharma_settings', JSON.stringify(settings));
  }, [settings]);

  const handleLogin = (user: User) => {
    setAuth({ user, isAuthenticated: true });
  };

  const handleLogout = () => {
    setAuth({ user: null, isAuthenticated: false });
    setCurrentView('login');
  };

  const renderView = () => {
    if (!auth.isAuthenticated) return <Login onLogin={handleLogin} />;

    switch (currentView) {
      case 'dashboard':
        return <Dashboard settings={settings} medicines={medicines} sales={sales} />;
      case 'inventory':
        return <Inventory settings={settings} medicines={medicines} setMedicines={setMedicines} searchQuery={searchQuery} />;
      case 'sales':
        return <Sales settings={settings} medicines={medicines} setMedicines={setMedicines} sales={sales} setSales={setSales} user={auth.user} searchQuery={searchQuery} />;
      case 'suppliers':
        return <Suppliers medicines={medicines} suppliers={suppliers} setSuppliers={setSuppliers} searchQuery={searchQuery} />;
      case 'users':
        return <UserManagement users={users} setUsers={setUsers} searchQuery={searchQuery} />;
      case 'reports':
        return <Reports settings={settings} sales={sales} medicines={medicines} searchQuery={searchQuery} />;
      case 'settings':
        return <Settings settings={settings} onSave={setSettings} />;
      default:
        return <Dashboard settings={settings} medicines={medicines} sales={sales} />;
    }
  };

  if (!auth.isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex print:block print:bg-white">
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        user={auth.user} 
        onLogout={handleLogout}
      />
      
      <main className="flex-1 ml-64 min-h-screen flex flex-col print:ml-0 print:block">
        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 print:hidden">
          <div className="relative w-96 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-blue-600" size={18} />
            <input 
              type="text"
              placeholder="Search patients, inventory or sales..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-sm font-medium focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1">
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={cn(
                    "p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all relative group",
                    showNotifications && "bg-blue-50 text-blue-600"
                  )}
                >
                  <Bell size={20} />
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white animate-pulse"></span>
                  <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">Notifications</span>
                </button>

                <AnimatePresence>
                  {showNotifications && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-80 bg-white border border-slate-100 rounded-2xl shadow-2xl py-2 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-slate-50 flex justify-between items-center">
                        <span className="text-sm font-black text-slate-900 tracking-tight">NOTIFICATIONS</span>
                        <span className="text-[10px] font-bold text-blue-600 px-2 py-0.5 bg-blue-50 rounded-full">3 NEW</span>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {[
                          { title: 'Low Stock Alert', msg: 'Paracetamol is below 20 units.', time: '2 mins ago', color: 'rose' },
                          { title: 'New Official Report', msg: 'Monthly sales report is ready.', time: '1 hour ago', color: 'blue' },
                          { title: 'Welcome Back', msg: `Hello ${auth.user?.name}, have a great shift!`, time: '3 hours ago', color: 'green' }
                        ].map((n, i) => (
                          <div key={i} className="px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer border-b border-slate-50 last:border-0">
                            <p className={cn("text-xs font-bold", `text-${n.color}-600`)}>{n.title}</p>
                            <p className="text-[10px] text-slate-500 font-medium mt-1">{n.msg}</p>
                            <p className="text-[9px] text-slate-400 mt-1 uppercase font-black">{n.time}</p>
                          </div>
                        ))}
                      </div>
                      <button className="w-full py-2.5 text-[10px] font-black text-blue-600 hover:bg-blue-50 transition-colors uppercase tracking-widest bg-slate-50/50">
                        View All Notifications
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button 
                onClick={() => {
                  console.log("Help Center requested");
                }}
                className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all group relative"
              >
                <HelpCircle size={20} />
                <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Help Center</span>
              </button>
            </div>
            
            <div className="h-8 w-[1px] bg-slate-100"></div>
            
            <button 
              onClick={() => setCurrentView('settings')}
              className="flex items-center gap-4 pl-2 cursor-pointer group text-left"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{auth.user?.name}</p>
                <div className="flex items-center justify-end gap-1.5 mt-0.5">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{auth.user?.role}</p>
                </div>
              </div>
              <div className="w-11 h-11 bg-slate-100 border-2 border-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all ring-1 ring-slate-100">
                <span className="font-black text-xs uppercase">{auth.user?.name.substring(0, 2)}</span>
              </div>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-10 flex-1 max-w-[1600px] mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.99 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
