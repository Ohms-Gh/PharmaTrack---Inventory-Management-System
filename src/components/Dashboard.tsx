import React, { useState } from 'react';
import { 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  ShoppingCart,
  Download,
  X,
  FileText,
  ChevronRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Medicine, Sale, PharmacySettings } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

const data = [
  { name: 'Mon', sales: 4000 },
  { name: 'Tue', sales: 3000 },
  { name: 'Wed', sales: 2000 },
  { name: 'Thu', sales: 2780 },
  { name: 'Fri', sales: 1890 },
  { name: 'Sat', sales: 2390 },
  { name: 'Sun', sales: 3490 },
];

interface DashboardProps {
  settings: PharmacySettings;
  medicines: Medicine[];
  sales: Sale[];
}

export default function Dashboard({ settings, medicines, sales }: DashboardProps) {
  const [showHistory, setShowHistory] = useState(false);
  const totalStock = medicines.reduce((acc, med) => acc + med.stock, 0);
  const lowStockItems = medicines.filter(med => med.stock < med.minStock);
  const totalSales = sales.reduce((acc, sale) => acc + sale.totalPrice, 0);
  
  const today = new Date().toISOString().split('T')[0];
  const salesTodayCount = sales.filter(s => s.date.split('T')[0] === today).length;
  
  const stats = [
    { label: 'Total Stock', value: totalStock, icon: Package, color: 'bg-blue-500', trend: '+12%', isPositive: true },
    { label: 'Total Revenue', value: `${settings.currencySymbol}${totalSales.toFixed(2)}`, icon: DollarSign, color: 'bg-green-500', trend: '+8%', isPositive: true },
    { label: 'Low Stock Items', value: lowStockItems.length, icon: AlertTriangle, color: 'bg-amber-500', trend: '-2', isPositive: false },
    { label: 'Sales Today', value: salesTodayCount.toString(), icon: TrendingUp, color: 'bg-purple-500', trend: '+18%', isPositive: true },
  ];

  const generateReport = () => {
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Pharmacy Name', settings.name],
      ['Report Date', new Date().toLocaleDateString()],
      ['Total Stock Units', totalStock],
      ['Total Revenue', `${settings.currencySymbol}${totalSales.toFixed(2)}`],
      ['Low Stock Count', lowStockItems.length],
      ['Sales Today', '24']
    ];
    
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${settings.name.replace(/\s+/g, '_')}_summary_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{settings.name} Overview</h2>
          <p className="text-slate-500">Welcome back! Here's what's happening at {settings.address}.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowHistory(true)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
          >
            <Clock size={18} />
            History
          </button>
          <button 
            onClick={generateReport}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 shadow-xl shadow-blue-600/20 transition-all flex items-center gap-2"
          >
            <Download size={18} />
            Generate Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={cn("p-3 rounded-xl text-white shadow-lg", stat.color)}>
                <stat.icon size={24} />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
                stat.isPositive ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
              )}>
                {stat.isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {stat.trend}
              </div>
            </div>
            <h3 className="text-slate-500 font-medium text-sm">{stat.label}</h3>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-900">Sales Performance</h3>
            <select className="bg-slate-50 border-none text-sm font-medium text-slate-600 rounded-lg px-3 py-1 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6">Recent Sales</h3>
          <div className="space-y-6">
            {(sales || []).slice(0, 5).map((sale) => (
              <div key={sale.id} className="flex items-center justify-between group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-all">
                    <ShoppingCart size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{sale.medicineName}</p>
                    <p className="text-xs text-slate-500">{new Date(sale.date).toLocaleTimeString()}</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-900">+{settings.currencySymbol}{sale.totalPrice.toFixed(2)}</p>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-3 text-sm font-bold text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-100 transition-all">
            View All Transactions
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-slate-900">Low Stock Alerts</h3>
          <button className="text-sm font-bold text-blue-600 hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-xs uppercase tracking-wider">
                <th className="pb-4 font-medium">Medicine Name</th>
                <th className="pb-4 font-medium">Category</th>
                <th className="pb-4 font-medium">Current Stock</th>
                <th className="pb-4 font-medium">Min. Level</th>
                <th className="pb-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {lowStockItems.map((item) => (
                <tr key={item.id} className="border-t border-slate-50 group hover:bg-slate-50 transition-all">
                  <td className="py-4 font-bold text-slate-900">{item.name}</td>
                  <td className="py-4 text-slate-600">{item.category}</td>
                  <td className="py-4 text-slate-600 font-medium">{item.stock}</td>
                  <td className="py-4 text-slate-600">{item.minStock}</td>
                  <td className="py-4">
                    <span className="px-2 py-1 bg-red-50 text-red-600 text-xs font-bold rounded-full">
                      Critical
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showHistory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-600 text-white rounded-xl">
                    <Clock size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 leading-none">Transaction History</h3>
                    <p className="text-xs text-slate-500 mt-1">Review all recent pharmaceutical sales.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowHistory(false)}
                  className="p-2 text-slate-400 hover:text-slate-900 hover:bg-white rounded-xl transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                <div className="space-y-4">
                  {(sales || []).map((sale) => (
                    <div key={sale.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-50 hover:bg-slate-50 transition-all group">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center",
                          sale.type === 'retail' ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-600"
                        )}>
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{sale.medicineName}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-slate-400">{new Date(sale.date).toLocaleString()}</span>
                            <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                            <span className={cn(
                              "text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full",
                              sale.type === 'retail' ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                            )}>{sale.type}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">+{settings.currencySymbol}{sale.totalPrice.toFixed(2)}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter mt-1">{sale.quantity} units</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <p className="text-xs text-slate-500 font-medium">Total Records: <span className="text-slate-900 font-bold">{sales.length}</span></p>
                <button className="text-sm font-bold text-blue-600 flex items-center gap-1 hover:underline">
                  Download Full Logs <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
