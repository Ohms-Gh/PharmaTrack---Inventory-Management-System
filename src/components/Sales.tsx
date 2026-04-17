import React, { useState } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  User as UserIcon, 
  Receipt,
  CheckCircle2,
  Printer,
  X,
  Pill
} from 'lucide-react';
import { Medicine, Sale, PharmacySettings, User } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface CartItem extends Medicine {
  quantity: number;
  saleType: 'retail' | 'wholesale';
}

interface SalesProps {
  settings: PharmacySettings;
  medicines: Medicine[];
  setMedicines: React.Dispatch<React.SetStateAction<Medicine[]>>;
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  user: User | null;
  searchQuery?: string;
}

export default function Sales({ settings, medicines, setMedicines, sales, setSales, user, searchQuery = '' }: SalesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSaleReport, setLastSaleReport] = useState<{
    items: CartItem[];
    subtotal: number;
    tax: number;
    total: number;
    id: string;
    date: Date;
  } | null>(null);
  const [saleMode, setSaleMode] = useState<'retail' | 'wholesale'>('retail');

  const activeSearch = searchQuery || searchTerm;

  const filteredMedicines = medicines.filter(med => 
    med.name.toLowerCase().includes(activeSearch.toLowerCase()) && med.stock > 0
  );

  const addToCart = (medicine: Medicine) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === medicine.id && item.saleType === saleMode);
      if (existing) {
        return prev.map(item => 
          (item.id === medicine.id && item.saleType === saleMode)
            ? { ...item, quantity: Math.min(item.quantity + 1, medicine.stock) } 
            : item
        );
      }
      return [...prev, { ...medicine, quantity: saleMode === 'wholesale' ? medicine.minWholesaleQty : 1, saleType: saleMode }];
    });
  };

  const removeFromCart = (id: string, type: 'retail' | 'wholesale') => {
    setCart(prev => prev.filter(item => !(item.id === id && item.saleType === type)));
  };

  const updateQuantity = (id: string, type: 'retail' | 'wholesale', delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id && item.saleType === type) {
        const minQty = type === 'wholesale' ? item.minWholesaleQty : 1;
        const newQty = Math.max(minQty, Math.min(item.quantity + delta, item.stock));
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const getPrice = (item: CartItem) => item.saleType === 'retail' ? item.retailPrice : item.wholesalePrice;
  const subtotal = cart.reduce((acc, item) => acc + (getPrice(item) * item.quantity), 0);
  const tax = subtotal * (settings.taxRate / 100);
  const total = subtotal + tax;

  const handleCheckout = () => {
    setIsProcessing(true);
    
    // Capture sale data for receipt
    const saleDataForReceipt = {
      items: [...cart],
      subtotal,
      tax,
      total,
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      date: new Date()
    };
    
    setTimeout(() => {
      // Update inventory and log sale
      const newSales: Sale[] = cart.map(item => ({
        id: Math.random().toString(36).substr(2, 9),
        medicineId: item.id,
        medicineName: item.name,
        quantity: item.quantity,
        pricePerUnit: getPrice(item),
        totalPrice: getPrice(item) * item.quantity,
        date: new Date().toISOString(),
        salespersonId: user?.id || 'unknown',
        type: item.saleType
      }));

      setSales([...newSales, ...sales]);
      setMedicines(medicines.map(med => {
        const cartItem = cart.find(ci => ci.id === med.id);
        if (cartItem) {
          return { ...med, stock: med.stock - cart.filter(ci => ci.id === med.id).reduce((a, b) => a + b.quantity, 0) };
        }
        return med;
      }));

      setIsProcessing(false);
      setLastSaleReport(saleDataForReceipt);
      setShowSuccess(true);
      setCart([]);
    }, 1500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-120px)]">
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900">Point of Sale</h2>
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button 
                onClick={() => setSaleMode('retail')}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                  saleMode === 'retail' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                Retail
              </button>
              <button 
                onClick={() => setSaleMode('wholesale')}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                  saleMode === 'wholesale' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                Wholesale
              </button>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text"
              placeholder={`Search medicines for ${saleMode} sale...`}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMedicines.map((med) => (
              <motion.div
                key={med.id}
                whileHover={{ y: -4 }}
                className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                onClick={() => addToCart(med)}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <Plus size={20} />
                  </div>
                  <div className="text-right">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded-full",
                      med.stock < med.minStock ? "bg-rose-50 text-rose-600" : "bg-green-50 text-green-600"
                    )}>
                      {med.stock} IN STOCK
                    </span>
                  </div>
                </div>
                <h3 className="font-bold text-slate-900 line-clamp-1">{med.name}</h3>
                <p className="text-xs text-slate-500 font-medium mb-4 uppercase tracking-wider">{med.category}</p>
                <div className="flex justify-between items-center bg-slate-50/50 p-2 rounded-xl border border-slate-50">
                  <span className="text-lg font-black text-blue-600">
                    {settings.currencySymbol}{saleMode === 'retail' ? med.retailPrice.toFixed(2) : med.wholesalePrice.toFixed(2)}
                  </span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 py-1 bg-white rounded-lg shadow-sm border border-slate-100">
                    {saleMode === 'wholesale' ? `MIN: ${med.minWholesaleQty}` : 'UNIT'}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl flex flex-col overflow-hidden relative">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/20">
              <ShoppingCart size={20} />
            </div>
            <h3 className="font-bold text-slate-900 tracking-tight">Checkout Counter</h3>
          </div>
          <span className="px-3 py-1 bg-white border border-slate-100 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-full shadow-sm">
            {cart.length} ITEMS
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40 grayscale">
              <div className="w-16 h-16 bg-slate-100 rounded-3xl flex items-center justify-center -rotate-12">
                <ShoppingCart size={32} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Cart is empty</p>
                <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Select items to begin</p>
              </div>
            </div>
          ) : (
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  key={`${item.id}-${item.saleType}`}
                  className="flex items-center justify-between p-1 group"
                >
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">{settings.currencySymbol}{getPrice(item).toFixed(2)} / unit</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center bg-slate-50 border border-slate-100 rounded-xl p-1 shadow-inner">
                      <button 
                        onClick={() => updateQuantity(item.id, item.saleType, -1)}
                        className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-400 hover:text-blue-600"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-sm font-black text-slate-700">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.saleType, 1)}
                        className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-400 hover:text-blue-600"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id, item.saleType)}
                      className="p-2 text-slate-300 hover:text-rose-500 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 space-y-6">
          <div className="space-y-3">
            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>Subtotal</span>
              <span>{settings.currencySymbol}{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>Tax ({settings.taxRate}%)</span>
              <span>{settings.currencySymbol}{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-2xl font-black text-slate-900 pt-4 border-t border-slate-200">
              <span className="italic tracking-tighter">TOTAL</span>
              <span className="text-blue-600">{settings.currencySymbol}{total.toFixed(2)}</span>
            </div>
          </div>

          <button 
            disabled={cart.length === 0 || isProcessing}
            onClick={handleCheckout}
            className={cn(
              "w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest text-white shadow-xl transition-all flex items-center justify-center gap-3",
              cart.length === 0 ? "bg-slate-300 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/30 active:scale-95"
            )}
          >
            {isProcessing ? (
              <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <CreditCard size={18} />
                Confirm Transaction
              </>
            )}
          </button>
        </div>

        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center z-10 p-8 text-center"
            >
              <div className="w-24 h-24 bg-green-50 text-green-500 rounded-[2rem] flex items-center justify-center mb-6 shadow-lg shadow-green-500/10">
                <CheckCircle2 size={56} strokeWidth={1.5} />
              </div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tight italic">PAYMENT SUCCESS</h3>
              <p className="text-sm font-medium text-slate-500 mt-2">Inventory balances synchronized.<br/>Transaction recorded successfully.</p>
              
              <div className="mt-10 flex flex-col w-full gap-3">
                <button 
                  onClick={() => {
                    setShowSuccess(false);
                    setShowReceipt(true);
                  }}
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-600/20"
                >
                  <Receipt size={18} />
                  Print Receipt
                </button>
                <button 
                  onClick={() => setShowSuccess(false)}
                  className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                >
                  Start New Bill
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showReceipt && lastSaleReport && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setShowReceipt(false)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden print:shadow-none print:rounded-none"
              >
                {/* Receipt Content */}
                <div className="p-10 print:p-0" id="receipt-content">
                  <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-600/30">
                      <Pill size={32} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight italic uppercase">{settings.name}</h2>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">{settings.address}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1 tracking-tight">{settings.phone} • {settings.email}</p>
                    <div className="flex items-center justify-center gap-2 mt-6 p-2 bg-slate-50 rounded-xl text-[10px] text-slate-500 font-bold uppercase">
                      <span># {lastSaleReport.id}</span>
                      <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                      <span>{lastSaleReport.date.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-slate-200 py-6 space-y-4">
                    {lastSaleReport.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-start font-mono">
                        <div className="flex-1">
                          <p className="text-sm font-bold text-slate-900">{item.name}</p>
                          <p className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">
                            {item.quantity} x {settings.currencySymbol}{ getPrice(item).toFixed(2) } [{item.saleType}]
                          </p>
                        </div>
                        <p className="text-sm font-black text-slate-900 ml-4">
                          {settings.currencySymbol}{ (getPrice(item) * item.quantity).toFixed(2) }
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t-2 border-slate-900 pt-6 space-y-3 font-mono">
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span>SUBTOTAL</span>
                      <span>{settings.currencySymbol}{lastSaleReport.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span>TAX ({settings.taxRate}%)</span>
                      <span>{settings.currencySymbol}{lastSaleReport.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-2xl font-black text-slate-900 pt-4 border-t border-double border-slate-200">
                      <span className="italic">TOTAL</span>
                      <span className="text-blue-600">{settings.currencySymbol}{lastSaleReport.total.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mt-10 text-center border-t border-slate-100 pt-8">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
                      {settings.receiptFooter}
                    </p>
                    <div className="mt-6 flex flex-col items-center gap-1">
                      <div className="w-32 h-6 bg-slate-900 rounded-[2px] opacity-10"></div>
                      <p className="text-[8px] font-bold text-slate-300 tracking-[0.2em]">{lastSaleReport.id}</p>
                    </div>
                  </div>
                </div>

                {/* Print Button Wrapper */}
                <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4 print:hidden">
                  <button 
                    onClick={() => setShowReceipt(false)}
                    className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl text-slate-600 font-black text-[10px] uppercase tracking-widest shadow-sm transition-all active:scale-95"
                  >
                    Discard
                  </button>
                  <button 
                    onClick={handlePrint}
                    className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    <Printer size={18} />
                    Confirm Print
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
