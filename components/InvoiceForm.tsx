import React, { useState, useEffect } from 'react';
import { Invoice, ClientInfo, LineItem, PaymentStatus, Client } from '../types';
import { generateInvoiceNumber, saveInvoice } from '../services/invoiceService';
import { getClients, createClient } from '../services/clientService';
import { Plus, Trash2, Save, ArrowLeft, UserPlus, ChevronDown } from 'lucide-react';
import { useTranslation } from '../i18n';

interface InvoiceFormProps {
  onCancel: () => void;
  onSave: () => void;
  onNavigateToClients?: () => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ onCancel, onSave, onNavigateToClients }) => {
  const { t } = useTranslation();

  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [clients, setClients] = useState<Client[]>([]);
  const [showNewClientForm, setShowNewClientForm] = useState(false);
  const [client, setClient] = useState<ClientInfo>({
    name: '', address: '', rc: '', nif: '', nis: '', ai: ''
  });
  const [items, setItems] = useState<LineItem[]>([
    { id: '1', description: '', quantity: 1, unitPrice: 0 }
  ]);
  const [tvaRate, setTvaRate] = useState(19);
  const [timbre, setTimbre] = useState(0);
  const [showTap, setShowTap] = useState(true);
  const [savingClient, setSavingClient] = useState(false);

  useEffect(() => {
    const fetchInvoiceNumber = async () => {
      const num = await generateInvoiceNumber();
      setInvoiceNumber(num);
    };
    fetchInvoiceNumber();
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const data = await getClients();
      setClients(data);
    } catch (err) {
      console.error('Failed to load clients:', err);
    }
  };

  const handleClientSelect = (value: string) => {
    setSelectedClientId(value);
    if (value === 'new') {
      setShowNewClientForm(true);
      setClient({ name: '', address: '', rc: '', nif: '', nis: '', ai: '' });
    } else if (value === 'manage') {
      if (onNavigateToClients) onNavigateToClients();
    } else if (value) {
      setShowNewClientForm(false);
      const selected = clients.find(c => c.id.toString() === value);
      if (selected) {
        setClient({
          name: selected.name,
          address: selected.address || '',
          rc: selected.rc || '',
          nif: selected.nif || '',
          nis: selected.nis || '',
          ai: selected.ai || ''
        });
      }
    } else {
      setShowNewClientForm(false);
      setClient({ name: '', address: '', rc: '', nif: '', nis: '', ai: '' });
    }
  };

  const handleSaveNewClient = async () => {
    if (!client.name.trim()) {
      alert(t('fillClientRequired'));
      return;
    }
    setSavingClient(true);
    try {
      const newClient = await createClient({
        name: client.name,
        address: client.address,
        rc: client.rc,
        nif: client.nif,
        nis: client.nis,
        ai: client.ai
      });
      await loadClients();
      setSelectedClientId(newClient.id.toString());
      setShowNewClientForm(false);
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la création du client');
    } finally {
      setSavingClient(false);
    }
  };

  const addItem = () => {
    setItems([...items, { id: Date.now().toString(), description: '', quantity: 1, unitPrice: 0 }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(i => i.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof LineItem, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleSave = async () => {
    if (!client.name || !client.nif) {
      alert(t('fillRequiredFields'));
      return;
    }

    const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    const tvaAmount = subtotal * (tvaRate / 100);
    const total = subtotal + tvaAmount + timbre;

    const newInvoice: Invoice = {
      id: Date.now().toString(),
      number: invoiceNumber,
      date: new Date().toISOString(),
      client,
      items,
      subtotal,
      tvaRate,
      tvaAmount,
      timbre,
      total,
      status: PaymentStatus.Unpaid,
      showTap
    };

    const success = await saveInvoice(newInvoice);
    if (success) {
      onSave();
    } else {
      alert("Erreur lors de l'enregistrement de la facture.");
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm md:p-6 p-4 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b pb-4 gap-4">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800">{t('invoiceTitle')} {invoiceNumber}</h2>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700 flex items-center text-sm md:text-base transition-colors">
          <ArrowLeft size={20} className="mr-1" /> {t('back')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Client Info */}
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <h3 className="font-semibold text-lg mb-4 text-brand-dark">{t('clientInfo')}</h3>

          {/* Client Select Dropdown */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-700 mb-1">{t('selectClient')}</label>
            <div className="relative">
              <select
                value={selectedClientId}
                onChange={e => handleClientSelect(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2.5 text-sm appearance-none bg-white focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none pr-10"
              >
                <option value="">{t('chooseExistingClient')}</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id.toString()}>
                    {c.name} {c.nif ? `(NIF: ${c.nif})` : ''}
                  </option>
                ))}
                <option value="new">{t('createClient')}</option>
                <option value="manage">{t('manageClients')}</option>
              </select>
              <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Client Fields */}
          {(selectedClientId || showNewClientForm) && (
            <div className="space-y-3">
              {showNewClientForm && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-2 mb-2">
                  <p className="text-xs text-yellow-800 font-medium flex items-center">
                    <UserPlus size={14} className="mr-1" /> {t('newClientBanner')}
                  </p>
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-gray-700">{t('companyName')}</label>
                <input
                  type="text"
                  value={client.name}
                  onChange={e => setClient({ ...client, name: e.target.value })}
                  className="mt-1 w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                  placeholder="SARL EXEMPLE"
                  readOnly={!showNewClientForm && !!selectedClientId}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700">{t('address')}</label>
                <textarea
                  value={client.address}
                  onChange={e => setClient({ ...client, address: e.target.value })}
                  className="mt-1 w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                  rows={2}
                  readOnly={!showNewClientForm && !!selectedClientId}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700">{t('nif')}</label>
                  <input type="text" value={client.nif} onChange={e => setClient({ ...client, nif: e.target.value })} className="mt-1 w-full border p-2 rounded-md text-sm" readOnly={!showNewClientForm && !!selectedClientId} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700">{t('rc')}</label>
                  <input type="text" value={client.rc} onChange={e => setClient({ ...client, rc: e.target.value })} className="mt-1 w-full border p-2 rounded-md text-sm" readOnly={!showNewClientForm && !!selectedClientId} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700">{t('nis')}</label>
                  <input type="text" value={client.nis} onChange={e => setClient({ ...client, nis: e.target.value })} className="mt-1 w-full border p-2 rounded-md text-sm" readOnly={!showNewClientForm && !!selectedClientId} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700">{t('ai')}</label>
                  <input type="text" value={client.ai} onChange={e => setClient({ ...client, ai: e.target.value })} className="mt-1 w-full border p-2 rounded-md text-sm" readOnly={!showNewClientForm && !!selectedClientId} />
                </div>
              </div>
              {showNewClientForm && (
                <button
                  onClick={handleSaveNewClient}
                  disabled={savingClient}
                  className="mt-2 w-full bg-brand-dark text-white py-2 rounded-md text-sm font-medium hover:bg-gray-800 transition-colors flex items-center justify-center"
                >
                  {savingClient ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                  ) : (
                    <Save size={14} className="mr-2" />
                  )}
                  {t('saveClient')}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Invoice Settings */}
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 h-fit">
          <h3 className="font-semibold text-lg mb-4 text-brand-dark">{t('fiscalSettings')}</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('tvaRate')}</label>
              <select
                value={tvaRate}
                onChange={e => setTvaRate(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-brand-yellow outline-none"
              >
                <option value={19}>{t('standard19')}</option>
                <option value={9}>{t('reduced9')}</option>
                <option value={0}>{t('exempt0')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('timbreLabel')}</label>
              <input
                type="number"
                value={timbre}
                onChange={e => setTimbre(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-brand-yellow outline-none"
                placeholder="0.00"
              />
              <p className="text-xs text-gray-500 mt-1">{t('timbreHelp')}</p>
            </div>

            {/* Taxe de Pub Toggle */}
            <div className="pt-2 border-t border-gray-200">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm font-medium text-gray-700">{t('showTapToggle')}</span>
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={showTap}
                    onChange={e => setShowTap(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-brand-yellow rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-yellow"></div>
                </div>
              </label>
              <p className="text-xs text-gray-500 mt-1">{t('showTapHelp')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="mb-8">
        <h3 className="font-semibold text-lg mb-4 text-brand-dark">{t('itemDetails')}</h3>
        <div className="border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[600px]">
              <thead className="bg-gray-100 text-gray-600 font-medium">
                <tr>
                  <th className="px-4 py-3">{t('designation')}</th>
                  <th className="px-4 py-3 w-24">{t('qty')}</th>
                  <th className="px-4 py-3 w-32">{t('unitPrice')} (DA)</th>
                  <th className="px-4 py-3 w-32">{t('amount')}</th>
                  <th className="px-4 py-3 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="p-2">
                      <textarea
                        value={item.description}
                        onChange={e => updateItem(item.id, 'description', e.target.value)}
                        className="w-full border-gray-300 rounded-md border p-2 focus:ring-brand-yellow outline-none"
                        placeholder="Description..."
                        rows={2}
                      />
                    </td>
                    <td className="p-2 align-top">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={e => updateItem(item.id, 'quantity', Number(e.target.value))}
                        className="w-full border p-2 rounded-md"
                      />
                    </td>
                    <td className="p-2 align-top">
                      <input
                        type="number"
                        value={item.unitPrice}
                        onChange={e => updateItem(item.id, 'unitPrice', Number(e.target.value))}
                        className="w-full border p-2 rounded-md"
                      />
                    </td>
                    <td className="p-2 align-top font-medium pt-4 text-right">
                      {(item.quantity * item.unitPrice).toLocaleString('fr-DZ', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-2 align-top pt-3 text-center">
                      <button onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700 transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            onClick={addItem}
            className="w-full py-3 bg-gray-50 text-gray-600 hover:bg-gray-100 flex items-center justify-center font-medium transition-colors border-t"
          >
            <Plus size={18} className="mr-2" /> {t('addLine')}
          </button>
        </div>
      </div>

      <div className="flex justify-end pt-6 border-t">
        <button onClick={handleSave} className="bg-brand-yellow hover:bg-yellow-500 text-black font-bold py-3 px-8 rounded-lg shadow-sm flex items-center transition-all transform hover:scale-105">
          <Save size={20} className="mr-2" /> {t('saveInvoice')}
        </button>
      </div>
    </div>
  );
};

export default InvoiceForm;