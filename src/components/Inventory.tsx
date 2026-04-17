import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Download,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  X,
  Save,
  Pill
} from 'lucide-react';
import { Medicine, PharmacySettings } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface InventoryProps {
  settings: PharmacySettings;
  medicines: Medicine[];
  setMedicines: React.Dispatch<React.SetStateAction<Medicine[]>>;
  searchQuery?: string;
}

export default function Inventory({ settings, medicines, setMedicines, searchQuery = '' }: InventoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [medToDelete, setMedToDelete] = useState<string | null>(null);
  const [newMed, setNewMed] = useState<Partial<Medicine>>({
    category: 'Pain Relief',
    retailPrice: 0,
    wholesalePrice: 0,
    stock: 0,
    minStock: 10,
    minWholesaleQty: 10,
  });

  const activeSearch = searchQuery || searchTerm;

  const filteredMedicines = medicines.filter(med => 
    med.name.toLowerCase().includes(activeSearch.toLowerCase()) ||
    med.category.toLowerCase().includes(activeSearch.toLowerCase()) ||
    (med.supplier && med.supplier.toLowerCase().includes(activeSearch.toLowerCase()))
  );

  const exportToCSV = () => {
    const headers = ['Name', 'Category', 'Supplier', 'Stock', `Retail Price (${settings.currencySymbol})`, `Wholesale Price (${settings.currencySymbol})`, 'Expiry Date'];
    const csvContent = [
      headers.join(','),
      ...medicines.map(m => [
        `"${m.name}"`,
        m.category,
        `"${m.supplier || 'N/A'}"`,
        m.stock,
        m.retailPrice,
        m.wholesalePrice,
        m.expiryDate
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${settings.name.replace(/\s+/g, '_')}_inventory_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    const medicine: Medicine = {
      ...newMed as Medicine,
      id: Math.random().toString(36).substr(2, 9),
    };
    setMedicines([medicine, ...medicines]);
    setShowAddModal(false);
    setNewMed({
      category: 'Pain Relief',
      retailPrice: 0,
      wholesalePrice: 0,
      stock: 0,
      minStock: 10,
      minWholesaleQty: 10,
    });
  };

  const handleEditMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMed) return;
    
    setMedicines(medicines.map(m => m.id === editingMed.id ? editingMed : m));
    setShowEditModal(false);
    setEditingMed(null);
  };

  const deleteMedicine = (id: string) => {
    setMedToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (medToDelete) {
      setMedicines(medicines.filter(m => m.id !== medToDelete));
      setShowDeleteModal(false);
      setMedToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Inventory Management</h2>
          <p className="text-slate-500">Manage your medicine stock and batch details.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button 
            onClick={exportToCSV}
            className="flex-1 sm:flex-none px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 font-medium hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Add Medicine
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="Search by name, category, or supplier..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-all flex items-center gap-2">
            <Filter size={18} />
            Filters
          </button>
          <select className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-all outline-none">
            <option>All Categories</option>
            <option>Antibiotics</option>
            <option>Analgesics</option>
            <option>Antidiabetics</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Medicine Info</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Stock Level</th>
                <th className="px-6 py-4 font-semibold text-center">Retail</th>
                <th className="px-6 py-4 font-semibold text-center">Wholesale</th>
                <th className="px-6 py-4 font-semibold">Expiry Date</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-50">
              <AnimatePresence mode="popLayout">
                {filteredMedicines.map((med) => {
                  const isLowStock = med.stock < med.minStock;
                  const isExpired = new Date(med.expiryDate) < new Date();
                  
                  return (
                    <motion.tr 
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      key={med.id} 
                      className="group hover:bg-slate-50/80 transition-all"
                    >
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900">{med.name}</span>
                          <span className="text-xs text-slate-500">Supplier: {med.supplier || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-md">
                          {med.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "font-bold",
                              isLowStock ? "text-red-600" : "text-slate-900"
                            )}>
                              {med.stock} units
                            </span>
                            {isLowStock && (
                              <AlertCircle size={14} className="text-red-500" />
                            )}
                          </div>
                          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={cn(
                                "h-full rounded-full",
                                isLowStock ? "bg-red-500" : "bg-green-500"
                              )}
                              style={{ width: `${Math.min((med.stock / (med.minStock * 2)) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-slate-900">
                        {settings.currencySymbol}{med.retailPrice.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-blue-600">
                        {settings.currencySymbol}{med.wholesalePrice.toFixed(2)}
                        <p className="text-[9px] font-bold text-slate-400 uppercase">Min: {med.minWholesaleQty}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "text-xs font-medium",
                          isExpired ? "text-red-600" : "text-slate-600"
                        )}>
                          {new Date(med.expiryDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                          <button 
                            onClick={() => {
                              setEditingMed(med);
                              setShowEditModal(true);
                            }}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => deleteMedicine(med.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        
        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
          <p className="text-xs text-slate-500 font-medium">
            Showing <span className="text-slate-900">{filteredMedicines.length}</span> of <span className="text-slate-900">{medicines.length}</span> medicines
          </p>
          <div className="flex gap-2">
            <button className="p-2 border border-slate-200 rounded-lg text-slate-400 hover:bg-white hover:text-slate-600 transition-all disabled:opacity-50" disabled>
              <ChevronLeft size={18} />
            </button>
            <button className="p-2 border border-slate-200 rounded-lg text-slate-400 hover:bg-white hover:text-slate-600 transition-all">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-50 flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Add New Product</h3>
                  <p className="text-sm text-slate-500 mt-1">Fill in the details to add a new product</p>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="p-1 text-slate-400 hover:text-slate-900 transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddMedicine} className="p-6 space-y-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Product Name</label>
                  <input 
                    required
                    type="text"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                    value={newMed.name || ''}
                    onChange={e => setNewMed({...newMed, name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">SKU</label>
                    <input 
                      required
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={newMed.batchNumber || ''}
                      onChange={e => setNewMed({...newMed, batchNumber: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Category</label>
                    <select 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none"
                      value={newMed.category}
                      onChange={e => setNewMed({...newMed, category: e.target.value})}
                    >
                      <option>Pain Relief</option>
                      <option>Antibiotics</option>
                      <option>Analgesics</option>
                      <option>Antihypertensives</option>
                      <option>Antidiabetics</option>
                      <option>Statins</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Retail Price ({settings.currencySymbol})</label>
                    <input 
                      required
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={newMed.retailPrice}
                      onChange={e => setNewMed({...newMed, retailPrice: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Wholesale Price ({settings.currencySymbol})</label>
                    <input 
                      required
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={newMed.wholesalePrice}
                      onChange={e => setNewMed({...newMed, wholesalePrice: parseFloat(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Quantity</label>
                    <input 
                      required
                      type="number"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={newMed.stock}
                      onChange={e => setNewMed({...newMed, stock: parseInt(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Min Wholesale Qty</label>
                    <input 
                      required
                      type="number"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={newMed.minWholesaleQty}
                      onChange={e => setNewMed({...newMed, minWholesaleQty: parseInt(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Expiry Date</label>
                    <input 
                      required
                      type="date"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={newMed.expiryDate || ''}
                      onChange={e => setNewMed({...newMed, expiryDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Supplier</label>
                    <input 
                      required
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={newMed.supplier || ''}
                      onChange={e => setNewMed({...newMed, supplier: e.target.value})}
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-6 py-2 bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-100 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-[#0077b6] text-white font-semibold rounded-lg hover:bg-[#005f8d] transition-all"
                  >
                    Add Product
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showEditModal && editingMed && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setShowEditModal(false);
                setEditingMed(null);
              }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-50 flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Edit Product</h3>
                  <p className="text-sm text-slate-500 mt-1">Update the details for this product</p>
                </div>
                <button 
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingMed(null);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-900 transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleEditMedicine} className="p-6 space-y-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Product Name</label>
                  <input 
                    required
                    type="text"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                    value={editingMed.name}
                    onChange={e => setEditingMed({...editingMed, name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">SKU</label>
                    <input 
                      required
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={editingMed.batchNumber}
                      onChange={e => setEditingMed({...editingMed, batchNumber: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Category</label>
                    <select 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none"
                      value={editingMed.category}
                      onChange={e => setEditingMed({...editingMed, category: e.target.value})}
                    >
                      <option>Pain Relief</option>
                      <option>Antibiotics</option>
                      <option>Analgesics</option>
                      <option>Antihypertensives</option>
                      <option>Antidiabetics</option>
                      <option>Statins</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Retail Price ({settings.currencySymbol})</label>
                    <input 
                      required
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={editingMed.retailPrice}
                      onChange={e => setEditingMed({...editingMed, retailPrice: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Wholesale Price ({settings.currencySymbol})</label>
                    <input 
                      required
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={editingMed.wholesalePrice}
                      onChange={e => setEditingMed({...editingMed, wholesalePrice: parseFloat(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Quantity</label>
                    <input 
                      required
                      type="number"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={editingMed.stock}
                      onChange={e => setEditingMed({...editingMed, stock: parseInt(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Min Wholesale Qty</label>
                    <input 
                      required
                      type="number"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={editingMed.minWholesaleQty}
                      onChange={e => setEditingMed({...editingMed, minWholesaleQty: parseInt(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Expiry Date</label>
                    <input 
                      required
                      type="date"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={editingMed.expiryDate}
                      onChange={e => setEditingMed({...editingMed, expiryDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Supplier</label>
                    <input 
                      required
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      value={editingMed.supplier}
                      onChange={e => setEditingMed({...editingMed, supplier: e.target.value})}
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button 
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingMed(null);
                    }}
                    className="px-6 py-2 bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-100 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                  >
                    Update Product
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowDeleteModal(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-sm bg-white rounded-[2rem] shadow-2xl overflow-hidden p-8 text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2 uppercase italic">Delete Medicine?</h3>
              <p className="text-sm text-slate-500 font-medium mb-8">
                Are you sure you want to delete this product? This will remove it from inventory forever.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-3 bg-slate-100 text-slate-600 font-black rounded-xl hover:bg-slate-200 transition-all uppercase tracking-widest text-[10px]">
                  Cancel
                </button>
                <button onClick={confirmDelete} className="flex-1 py-3 bg-red-600 text-white font-black rounded-xl hover:bg-red-700 transition-all uppercase tracking-widest text-[10px] shadow-lg shadow-red-500/20">
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
