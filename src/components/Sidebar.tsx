import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  BarChart3, 
  Settings,
  LogOut,
  ShieldCheck,
  User as UserIcon
} from 'lucide-react';
import { View, User } from '../types';
import { cn } from '../lib/utils';

interface SidebarProps {
  currentView: View;
  onViewChange: (view: View) => void;
  user: User | null;
  onLogout: () => void;
}

export default function Sidebar({ currentView, onViewChange, user, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'salesperson'] },
    { id: 'inventory', label: 'Inventory', icon: Package, roles: ['admin', 'salesperson'] },
    { id: 'sales', label: 'Sales & Billing', icon: ShoppingCart, roles: ['admin', 'salesperson'] },
    { id: 'suppliers', label: 'Suppliers', icon: ShieldCheck, roles: ['admin'] },
    { id: 'reports', label: 'Sales Reports', icon: BarChart3, roles: ['admin', 'salesperson'] },
    { id: 'users', label: 'Manage Staff', icon: Users, roles: ['admin'] },
  ];

  const filteredItems = menuItems.filter(item => user && item.roles.includes(user.role));

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col fixed left-0 top-0 shadow-2xl print:hidden">
      <div className="p-8 flex items-center gap-3 border-b border-white/5">
        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/30">
          <Package className="text-white" size={28} />
        </div>
        <div>
          <h1 className="font-bold text-xl leading-tight tracking-tight">PharmaTrack</h1>
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-1">Enterprise EMS</p>
        </div>
      </div>

      <nav className="flex-1 p-6 space-y-2 overflow-y-auto custom-scrollbar">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 px-4">Main Navigation</div>
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as View)}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group",
                isActive 
                  ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20" 
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon size={20} className={cn("transition-transform duration-300 group-hover:scale-110", isActive ? "text-white" : "group-hover:text-blue-400")} />
              <span className="font-bold text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-6 border-t border-white/5 space-y-3">
        <div className="bg-white/5 p-4 rounded-2xl flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400">
            <UserIcon size={20} />
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold truncate">{user?.name}</p>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter truncate">{user?.role}</p>
          </div>
        </div>

        <button 
          onClick={() => onViewChange('settings')}
          className={cn(
            "w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all",
            currentView === 'settings' ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20" : "text-slate-400 hover:bg-white/5 hover:text-white"
          )}
        >
          <Settings size={18} />
          <span className="font-bold text-sm">Settings</span>
        </button>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-4 py-3 text-rose-400 hover:bg-rose-500/10 rounded-2xl transition-all font-bold text-sm"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
