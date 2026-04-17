import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Coins, 
  Percent, 
  MessageSquare,
  Save,
  RotateCcw,
  Eye,
  CheckCircle2
} from 'lucide-react';
import { PharmacySettings } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsProps {
  settings: PharmacySettings;
  onSave: (settings: PharmacySettings) => void;
}

export default function Settings({ settings: initialSettings, onSave }: SettingsProps) {
  const [settings, setSettings] = useState<PharmacySettings>(initialSettings);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleReset = () => {
    setSettings(initialSettings);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(settings);
    setShowSuccessModal(true);
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
          <p className="text-slate-500 text-sm font-medium">Manage your pharmacy information and preferences</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleReset}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
          >
            <RotateCcw size={18} />
            Reset
          </button>
          <button 
            onClick={handleSubmit}
            className="px-6 py-2 bg-[#007baf] text-white rounded-xl font-bold text-sm hover:bg-[#005f87] shadow-xl shadow-blue-600/20 transition-all flex items-center gap-2"
          >
            <Save size={18} />
            Save Changes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pharmacy Information */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden h-fit">
          <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex items-center gap-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Pharmacy Information</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Basic details about your pharmacy</p>
            </div>
          </div>
          <div className="p-8 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Pharmacy Name</label>
              <input 
                type="text"
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700"
                value={settings.name}
                onChange={e => setSettings({...settings, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Address</label>
              <textarea 
                rows={2}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700 resize-none"
                value={settings.address}
                onChange={e => setSettings({...settings, address: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input 
                    type="tel"
                    className="w-full pl-12 pr-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700"
                    value={settings.phone}
                    onChange={e => setSettings({...settings, phone: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input 
                    type="email"
                    className="w-full pl-12 pr-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700"
                    value={settings.email}
                    onChange={e => setSettings({...settings, email: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Currency & Tax */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden h-fit">
          <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex items-center gap-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
              <Coins size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Currency & Tax</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Configure currency and tax settings</p>
            </div>
          </div>
          <div className="p-8 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Currency</label>
              <select 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700 appearance-none pointer-events-auto"
                value={settings.currency}
                onChange={e => setSettings({...settings, currency: e.target.value})}
              >
                <option value="GHS">GHC Ghanaian Cedi (GHS)</option>
                <option value="USD">USD US Dollar ($)</option>
                <option value="EUR">EUR Euro (€)</option>
                <option value="GBP">GBP British Pound (£)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Currency Symbol</label>
              <input 
                type="text"
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700"
                value={settings.currencySymbol}
                onChange={e => setSettings({...settings, currencySymbol: e.target.value})}
              />
              <p className="text-[10px] text-slate-400 font-medium italic ml-1 italic mt-1 font-bold">This symbol will be displayed before all prices</p>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Tax Rate (%)</label>
              <div className="relative">
                <Percent className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                <input 
                  type="number"
                  className="w-full pl-12 pr-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700"
                  value={settings.taxRate}
                  onChange={e => setSettings({...settings, taxRate: parseFloat(e.target.value) || 0})}
                />
              </div>
              <p className="text-[10px] text-slate-400 font-medium italic ml-1 italic mt-1 font-bold">Set to 0 for no tax</p>
            </div>
          </div>
        </div>

        {/* Receipt Settings */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex items-center gap-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
              <MessageSquare size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Receipt Settings</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Customize what appears on printed receipts</p>
            </div>
          </div>
          <div className="p-8 space-y-10">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Receipt Footer Message</label>
              <textarea 
                rows={3}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-3xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700 resize-none"
                value={settings.receiptFooter}
                onChange={e => setSettings({...settings, receiptFooter: e.target.value})}
              />
              <p className="text-[10px] text-slate-400 font-medium italic ml-1 italic mt-1 font-bold">This message will appear at the bottom of all receipts</p>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Eye size={14} />
                Receipt Preview
              </label>
              <div className="bg-slate-50/50 rounded-3xl p-12 flex justify-center border border-slate-50 border-dashed">
                <div className="w-full max-w-sm bg-white p-10 shadow-xl border border-slate-100 flex flex-col items-center text-center font-mono">
                  <h4 className="font-black text-xl text-slate-900 mb-1">{settings.name || 'Pharmacy Name'}</h4>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight mb-0.5">{settings.address || 'Address Line'}</p>
                  <p className="text-[10px] text-slate-400 font-bold mb-6">{settings.phone}</p>
                  
                  <div className="w-full space-y-3 mb-6">
                    <div className="w-full border-t border-slate-100 border-dashed pt-3 flex justify-between">
                      <span className="text-xs font-bold">Sample Item x2</span>
                      <span className="text-xs font-black">{settings.currencySymbol}20.00</span>
                    </div>
                  </div>

                  <div className="w-full border-t border-slate-900 border-dashed pt-4 mb-8 flex justify-between items-baseline">
                    <span className="text-base font-black uppercase text-slate-900">Total</span>
                    <span className="text-lg font-black text-slate-900">{settings.currencySymbol}20.00</span>
                  </div>

                  <p className="text-[10px] font-bold text-slate-400 leading-relaxed max-w-[200px]">
                    {settings.receiptFooter}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowSuccessModal(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-sm bg-white rounded-[2rem] shadow-2xl overflow-hidden p-8 text-center">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2 uppercase italic">Settings Saved</h3>
              <p className="text-sm text-slate-500 font-medium mb-8">
                Your pharmacy configuration has been updated successfully.
              </p>
              <button onClick={() => setShowSuccessModal(false)} className="w-full py-3 bg-slate-900 text-white font-black rounded-xl hover:bg-slate-800 transition-all uppercase tracking-widest text-[10px] shadow-lg">
                Continue
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
