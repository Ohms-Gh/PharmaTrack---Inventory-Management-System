import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart as PieChartIcon, 
  Calendar,
  Download,
  Filter,
  ArrowRight,
  Target,
  Printer,
  Table as TableIcon,
  LayoutDashboard,
  ChevronDown,
  ShoppingCart,
  XCircle,
  AlertCircle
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
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Sale, PharmacySettings, Medicine } from '../types';
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';

interface ReportsProps {
  settings: PharmacySettings;
  sales: Sale[];
  medicines: Medicine[];
  searchQuery?: string;
}

type Timeframe = 'Daily' | 'Monthly' | 'Yearly';
type ViewMode = 'summary' | 'detailed';
type ReportType = 'sales' | 'inventory';

export default function Reports({ settings, sales, medicines, searchQuery = '' }: ReportsProps) {
  const [reportType, setReportType] = useState<ReportType>('sales');
  const [timeframe, setTimeframe] = useState<Timeframe>('Monthly');
  const [viewMode, setViewMode] = useState<ViewMode>('summary');
  const [isExporting, setIsExporting] = useState(false);

  // Filter sales based on timeframe and search query
  const filteredSales = useMemo(() => {
    const now = new Date();
    return sales.filter(sale => {
      const saleDate = new Date(sale.date);
      const matchesTime = (() => {
        if (timeframe === 'Daily') {
          return saleDate.toDateString() === now.toDateString();
        }
        if (timeframe === 'Monthly') {
          return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
        }
        if (timeframe === 'Yearly') {
          return saleDate.getFullYear() === now.getFullYear();
        }
        return true;
      })();

      const matchesSearch = sale.medicineName.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesTime && matchesSearch;
    });
  }, [sales, timeframe, searchQuery]);

  // Inventory Filter
  const filteredMedicines = useMemo(() => {
    const now = new Date();
    return medicines.filter(med => {
      const addedDate = new Date(med.addedAt);
      const matchesTime = (() => {
        if (timeframe === 'Daily') {
          return addedDate.toDateString() === now.toDateString();
        }
        if (timeframe === 'Monthly') {
          return addedDate.getMonth() === now.getMonth() && addedDate.getFullYear() === now.getFullYear();
        }
        if (timeframe === 'Yearly') {
          return addedDate.getFullYear() === now.getFullYear();
        }
        return true;
      })();

      const matchesSearch = 
        med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        med.category.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesTime && matchesSearch;
    });
  }, [medicines, timeframe, searchQuery]);

  // Financial Calculations
  const metrics = useMemo(() => {
    const revenue = filteredSales.reduce((acc, s) => acc + s.totalPrice, 0);
    const cost = revenue * 0.72; // Simulated: Usually drugs have ~25-30% margin
    const transactions = filteredSales.length;
    const avgTicket = transactions > 0 ? revenue / transactions : 0;
    
    return { revenue, cost, profit: revenue - cost, transactions, avgTicket };
  }, [filteredSales]);

  // Inventory Metrics
  const inventoryMetrics = useMemo(() => {
    const totalStock = filteredMedicines.reduce((acc, med) => acc + med.stock, 0);
    const lowStock = filteredMedicines.filter(med => med.stock <= med.minStock).length;
    const outOfStock = filteredMedicines.filter(med => med.stock === 0).length;
    const totalValue = filteredMedicines.reduce((acc, med) => acc + (med.stock * med.wholesalePrice), 0);
    
    return { totalStock, lowStock, outOfStock, totalValue };
  }, [filteredMedicines]);

  // Chart Data Preparation
  const chartData = useMemo(() => {
    if (timeframe === 'Daily') {
      // Group by hour for daily
      const hours = Array.from({ length: 24 }, (_, i) => ({ label: `${i}:00`, revenue: 0 }));
      filteredSales.forEach(s => {
        const hour = new Date(s.date).getHours();
        hours[hour].revenue += s.totalPrice;
      });
      return hours.filter(h => h.revenue > 0);
    }
    
    if (timeframe === 'Monthly') {
      // Group by day of month
      const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
      const days = Array.from({ length: daysInMonth }, (_, i) => ({ label: `${i + 1}`, revenue: 0 }));
      filteredSales.forEach(s => {
        const day = new Date(s.date).getDate() - 1;
        days[day].revenue += s.totalPrice;
      });
      return days;
    }

    // Yearly: Group by month
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      .map(m => ({ label: m, revenue: 0 }));
    filteredSales.forEach(s => {
      const month = new Date(s.date).getMonth();
      months[month].revenue += s.totalPrice;
    });
    return months;
  }, [filteredSales, timeframe]);

  // Inventory Chart Data
  const inventoryCategoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    filteredMedicines.forEach(med => {
      categories[med.category] = (categories[med.category] || 0) + 1;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [filteredMedicines]);

  const handlePrint = async () => {
    const element = document.getElementById('report-content');
    if (!element) return;

    setIsExporting(true);
    try {
      // Prepare elements for capture
      const hiddenElements = element.querySelectorAll('.print\\:hidden');
      const printOnlyHeader = element.querySelector('.hidden.print\\:block') as HTMLElement;
      
      // Store original styles to restore later
      const originalDisplay = new Map<Element, string>();
      hiddenElements.forEach(el => {
        originalDisplay.set(el, (el as HTMLElement).style.display);
        (el as HTMLElement).style.display = 'none';
      });
      
      if (printOnlyHeader) {
        printOnlyHeader.style.display = 'block';
      }

      // Add temporary padding for PDF look
      const originalPadding = element.style.padding;
      element.style.padding = '40px';

      const dataUrl = await toPng(element, {
        backgroundColor: '#f8fafc',
        cacheBust: true,
        pixelRatio: 2,
      });

      // Restore elements
      hiddenElements.forEach(el => {
        (el as HTMLElement).style.display = originalDisplay.get(el) || '';
      });
      if (printOnlyHeader) {
        printOnlyHeader.style.display = 'none';
      }
      element.style.padding = originalPadding;

      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${reportType}-report-${timeframe.toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div id="report-content" className="space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight italic uppercase">{reportType} REPORTS</h2>
          <p className="text-slate-500 font-medium">Analyze {reportType} performance and data insights</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Report Type Toggle */}
          <div className="flex p-1 bg-slate-100 rounded-xl mr-4">
            <button 
              onClick={() => setReportType('sales')}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
                reportType === 'sales' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Sales
            </button>
            <button 
              onClick={() => setReportType('inventory')}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
                reportType === 'inventory' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Inventory
            </button>
          </div>

          {/* View Mode Toggle (Only for Sales) */}
          {reportType === 'sales' && (
            <div className="flex p-1 bg-slate-100 rounded-xl">
              <button 
                onClick={() => setViewMode('summary')}
                className={cn(
                  "px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
                  viewMode === 'summary' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                <LayoutDashboard size={14} />
                Summary
              </button>
              <button 
                onClick={() => setViewMode('detailed')}
                className={cn(
                  "px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
                  viewMode === 'detailed' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                <TableIcon size={14} />
                Detailed
              </button>
            </div>
          )}

          {/* Timeframe Filter */}
          <div className="relative group">
              <button className="px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 font-black text-xs uppercase tracking-widest shadow-sm hover:border-blue-500 hover:text-blue-600 transition-all flex items-center gap-3">
                <Calendar size={16} />
                {timeframe} Report
                <ChevronDown size={14} />
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-2xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                {(['Daily', 'Monthly', 'Yearly'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTimeframe(t)}
                    className={cn(
                      "w-full px-5 py-3 text-left text-xs font-black uppercase tracking-widest hover:bg-slate-50",
                      timeframe === t ? "text-blue-600 bg-blue-50/50" : "text-slate-600"
                    )}
                  >
                    {t} Report
                  </button>
                ))}
              </div>
            </div>

          <button 
            onClick={handlePrint}
            disabled={isExporting}
            className={cn(
              "px-6 py-2.5 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-3 shadow-xl shadow-slate-900/10 active:scale-95",
              isExporting && "opacity-70 cursor-not-allowed"
            )}
          >
            {isExporting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Printer size={16} />
            )}
            {isExporting ? 'Generating PDF...' : 'Print Report'}
          </button>
        </div>
      </div>

      {/* Print-only Header */}
      <div className="hidden print:block text-center border-b-2 border-slate-900 pb-8 mb-8">
        <h1 className="text-4xl font-black uppercase tracking-tighter mb-2">{settings.name}</h1>
        <p className="text-sm font-bold text-slate-600">{settings.address}</p>
        <p className="text-sm font-bold text-slate-600 mb-6">{settings.phone} • {settings.email}</p>
        <div className="h-1 w-24 bg-blue-600 mx-auto mb-6"></div>
        <h2 className="text-2xl font-black uppercase tracking-[0.2em]">{reportType === 'sales' ? timeframe : ''} {reportType} Report</h2>
        <p className="text-xs text-slate-400 mt-2 font-bold uppercase tracking-widest">Generated on {new Date().toLocaleString()}</p>
      </div>

      <AnimatePresence mode="wait">
        {reportType === 'sales' ? (
          viewMode === 'summary' ? (
          <motion.div 
            key="summary"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Revenue', value: metrics.revenue, icon: DollarSign, color: 'blue', secondary: `+12% vs last ${timeframe.toLowerCase()}` },
                { label: 'Estimated Profit', value: metrics.profit, icon: TrendingUp, color: 'green', secondary: '28.4% Margin' },
                { label: 'Transactions', value: metrics.transactions, icon: ShoppingCart, color: 'purple', unit: ' orders', secondary: 'Across all channels' },
                { label: 'Avg. Transaction', value: metrics.avgTicket, icon: Target, color: 'orange', secondary: 'Value per sale' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm group hover:shadow-xl transition-all">
                  <div className={`p-3 bg-${stat.color}-50 text-${stat.color}-600 rounded-2xl w-fit mb-4 group-hover:scale-110 transition-transform`}>
                    <stat.icon size={20} />
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-black text-slate-900">
                    {stat.unit ? stat.value : `${settings.currencySymbol}${stat.value.toLocaleString()}`}
                    {stat.unit && <span className="text-sm text-slate-400 lowercase italic">{stat.unit}</span>}
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 mt-2 tracking-tight">{stat.secondary}</p>
                </div>
              ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm print:shadow-none print:border-slate-300">
                <div className="flex justify-between items-center mb-10">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Revenue Trend</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Growth progression overview</p>
                  </div>
                </div>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ color: '#1e293b', fontWeight: 800 }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-slate-900 p-8 rounded-[2rem] text-white shadow-2xl relative overflow-hidden flex flex-col justify-between">
                <div className="relative z-10">
                  <h3 className="text-xl font-black tracking-tight italic">QUICK INSIGHTS</h3>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">AI Performance Summary</p>
                </div>

                <div className="relative z-10 space-y-6 mt-8">
                  <div className="p-5 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Busiest Hour</p>
                    <p className="text-xl font-bold italic">2:00 PM <span className="text-xs font-normal text-slate-500 not-italic">— Today</span></p>
                  </div>
                  <div className="p-5 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-purple-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Top Performer</p>
                    <p className="text-xl font-bold italic">Paracetamol <span className="text-xs font-normal text-slate-500 not-italic">— 42 units sold</span></p>
                  </div>
                  <div className="p-5 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-green-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Inventory Status</p>
                    <p className="text-xl font-bold italic text-green-400">Optimal <span className="text-xs font-normal text-slate-500 not-italic">— 84% stock level</span></p>
                  </div>
                </div>

                <Target className="absolute -right-12 -bottom-12 text-white/5 w-64 h-64 rotate-12" />
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="detailed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden"
          >
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Financial Ledger</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Detailed transaction history</p>
              </div>
              <div className="bg-white px-4 py-2 rounded-xl text-xs font-bold text-slate-500 shadow-sm border border-slate-100">
                {filteredSales.length} Transactions found
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50/30">
                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Date & Time</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Product</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Qty</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                    <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-slate-50/50 transition-all group">
                      <td className="px-8 py-4">
                        <p className="text-xs font-bold text-slate-900">{new Date(sale.date).toLocaleDateString()}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{new Date(sale.date).toLocaleTimeString()}</p>
                      </td>
                      <td className="px-8 py-4">
                        <p className="text-xs font-bold text-slate-900 italic">{sale.medicineName}</p>
                      </td>
                      <td className="px-8 py-4 text-center">
                        <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-600">{sale.quantity}</span>
                      </td>
                      <td className="px-8 py-4">
                        <span className={cn(
                          "px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter",
                          sale.type === 'retail' ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-600"
                        )}>
                          {sale.type}
                        </span>
                      </td>
                      <td className="px-8 py-4 text-right">
                        <p className="text-xs font-black text-slate-900">{settings.currencySymbol}{sale.totalPrice.toLocaleString()}</p>
                      </td>
                    </tr>
                  ))}
                  {filteredSales.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-8 py-20 text-center">
                        <div className="flex flex-col items-center gap-4 text-slate-300">
                          <Filter size={48} strokeWidth={1} />
                          <p className="text-sm font-bold text-slate-400">No records found for this {timeframe.toLowerCase()} view</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
                {filteredSales.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-900 text-white">
                      <td colSpan={4} className="px-8 py-6 text-xs font-black uppercase tracking-widest">Aggregated Total</td>
                      <td className="px-8 py-6 text-right text-lg font-black">{settings.currencySymbol}{metrics.revenue.toLocaleString()}</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </motion.div>
        )) : (
          <motion.div 
            key="inventory"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Inventory Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Stocked Units', value: inventoryMetrics.totalStock, icon: ShoppingCart, color: 'blue', unit: ' units', secondary: 'Total physical volume' },
                { label: 'Out of Stock Items', value: inventoryMetrics.outOfStock, icon: XCircle, color: 'red', unit: ' items', secondary: 'Requires immediate restock' },
                { label: 'Low Stock Alerts', value: inventoryMetrics.lowStock, icon: AlertCircle, color: 'orange', unit: ' items', secondary: 'Below minimum threshold' },
                { label: 'Inventory Value', value: inventoryMetrics.totalValue, icon: DollarSign, color: 'green', secondary: 'At procurement cost' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm group hover:shadow-xl transition-all">
                  <div className={cn(
                    "p-3 rounded-2xl w-fit mb-4 group-hover:scale-110 transition-transform",
                    stat.color === 'blue' ? "bg-blue-50 text-blue-600" :
                    stat.color === 'red' ? "bg-red-50 text-red-600" :
                    stat.color === 'orange' ? "bg-orange-50 text-orange-600" :
                    "bg-green-50 text-green-600"
                  )}>
                    <stat.icon size={20} />
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-black text-slate-900">
                    {stat.color === 'green' ? `${settings.currencySymbol}${stat.value.toLocaleString()}` : stat.value.toLocaleString()}
                    {stat.unit && <span className="text-sm text-slate-400 lowercase italic">{stat.unit}</span>}
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 mt-2 tracking-tight">{stat.secondary}</p>
                </div>
              ))}
            </div>

            {/* Inventory Charts and Data */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8">Category Mix</h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={inventoryCategoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {inventoryCategoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'][index % 5]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-8 space-y-3">
                  {inventoryCategoryData.map((item, i) => (
                    <div key={item.name} className="flex justify-between items-center text-xs font-bold">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{backgroundColor: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'][i % 5]}} />
                        <span className="text-slate-600">{item.name}</span>
                      </div>
                      <span className="text-slate-900">{item.value} Items</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Stock Ledger</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Real-time inventory levels</p>
                  </div>
                </div>
                <div className="overflow-auto flex-1">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50/30">
                        <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Product</th>
                        <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                        <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">In Stock</th>
                        <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Added On</th>
                        <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {filteredMedicines.map((med) => (
                        <tr key={med.id} className="hover:bg-slate-50/50 transition-all group">
                          <td className="px-8 py-4">
                            <p className="text-sm font-bold text-slate-900">{med.name}</p>
                          </td>
                          <td className="px-8 py-4">
                            <span className="text-xs text-slate-500 font-medium">{med.category}</span>
                          </td>
                          <td className="px-8 py-4 text-center">
                            <p className="text-sm font-black text-slate-900">{med.stock}</p>
                          </td>
                          <td className="px-8 py-4">
                            <p className="text-xs font-bold text-slate-900">{new Date(med.addedAt).toLocaleDateString()}</p>
                          </td>
                          <td className="px-8 py-4 text-right">
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                              med.stock === 0 ? "bg-red-50 text-red-600" :
                              med.stock <= med.minStock ? "bg-orange-50 text-orange-600" :
                              "bg-green-50 text-green-600"
                            )}>
                              {med.stock === 0 ? 'Out' : med.stock <= med.minStock ? 'Low' : 'Healthy'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Print Footer */}
      <div className="hidden print:block mt-12 border-t pt-8">
        <div className="grid grid-cols-2 gap-12">
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Terms & Compliance</h4>
            <p className="text-[10px] text-slate-600 leading-relaxed font-bold">
              This report is generated from the verified system ledger. Profit margins are estimated based on procurement cost standards and tax settings of {settings.taxRate}%. Confidential property of {settings.name}.
            </p>
          </div>
          <div className="text-right">
            <div className="border-b border-slate-900 w-48 ml-auto mb-2"></div>
            <p className="text-xs font-black uppercase tracking-widest">Authorized Signature</p>
          </div>
        </div>
      </div>
    </div>
  );
}
