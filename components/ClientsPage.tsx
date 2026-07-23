import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Client } from '../types';
import { getClients, createClient, updateClient, deleteClient } from '../services/clientService';
import { Plus, Trash2, Save, Edit2, X, Users, Search, RefreshCw } from 'lucide-react';
import { useTranslation } from '../i18n';

const ClientsPage: React.FC = () => {
    const { t } = useTranslation();

    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [form, setForm] = useState({ name: '', address: '', rc: '', nif: '', nis: '', ai: '' });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const searchRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadClients();
    }, []);

    useEffect(() => {
        const el = searchRef.current;
        if (!el) return;

        const observer = new MutationObserver(() => {
            if (el.value !== search) {
                el.value = search;
            }
        });

        observer.observe(el, { attributes: true, attributeFilter: ['value'] });

        const handleInput = (e: Event) => {
            if (!(e as InputEvent).isTrusted) {
                e.preventDefault();
                e.stopPropagation();
                el.value = search;
            }
        };

        el.addEventListener('input', handleInput, true);

        return () => {
            observer.disconnect();
            el.removeEventListener('input', handleInput, true);
        };
    }, [search]);

    const loadClients = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await getClients();
            setClients(Array.isArray(data) ? data : []);
        } catch (err: any) {
            setError(err.message || 'Erreur lors du chargement des clients');
            setClients([]);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setForm({ name: '', address: '', rc: '', nif: '', nis: '', ai: '' });
        setEditingClient(null);
        setShowForm(false);
    };

    const openEditForm = (client: Client) => {
        setForm({
            name: client.name,
            address: client.address || '',
            rc: client.rc || '',
            nif: client.nif || '',
            nis: client.nis || '',
            ai: client.ai || ''
        });
        setEditingClient(client);
        setShowForm(true);
    };

    const handleSave = async () => {
        if (!form.name.trim()) {
            setError(t('fillClientRequired'));
            return;
        }
        setSaving(true);
        setError('');
        try {
            if (editingClient) {
                await updateClient({ ...form, id: editingClient.id } as Client);
            } else {
                await createClient(form as Omit<Client, 'id'>);
            }
            await loadClients();
            resetForm();
        } catch (err: any) {
            setError(err.message || 'Erreur lors de l\'enregistrement');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm(t('confirmDeleteClient'))) return;
        setError('');
        try {
            await deleteClient(id);
            setClients(prev => prev.filter(c => c.id !== id));
        } catch (err: any) {
            setError(err.message || 'Erreur lors de la suppression');
        }
    };

    const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.nativeEvent && (e.nativeEvent as InputEvent).isTrusted !== false) {
            setSearch(e.target.value);
        }
    }, []);

    const clearSearch = useCallback(() => {
        setSearch('');
        if (searchRef.current) searchRef.current.value = '';
    }, []);

    const filtered = clients.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.nif && c.nif.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center">
                    <Users size={24} className="text-brand-yellow mr-3" />
                    <h2 className="text-2xl font-bold text-gray-800">{t('clientManagement')}</h2>
                </div>
                <button
                    onClick={() => { resetForm(); setShowForm(true); }}
                    className="bg-brand-dark text-white px-4 py-2 rounded-lg flex items-center hover:bg-gray-800 transition-colors shadow-sm"
                >
                    <Plus size={18} className="mr-2" /> {t('newClientBtn')}
                </button>
            </div>

            {/* Error Banner */}
            {error && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-200 flex justify-between items-center">
                    <span>{error}</span>
                    <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Search */}
            <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    ref={searchRef}
                    type="search"
                    value={search}
                    onChange={handleSearchChange}
                    placeholder={t('searchPlaceholder')}
                    className="pl-10 pr-8 w-full md:w-80 border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none"
                    autoComplete="off"
                />
                {search && (
                    <button
                        onClick={clearSearch}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {/* Form */}
            {showForm && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-brand-dark">
                            {editingClient ? t('editClient') : t('newClientBtn')}
                        </h3>
                        <button onClick={resetForm} className="p-1 text-gray-400 hover:text-gray-600">
                            <X size={20} />
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('companyName')}</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                className="w-full border border-gray-300 rounded-md p-2.5 focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none"
                                placeholder="SARL EXEMPLE"
                                autoComplete="off"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('address')}</label>
                            <textarea
                                value={form.address}
                                onChange={e => setForm({ ...form, address: e.target.value })}
                                className="w-full border border-gray-300 rounded-md p-2.5 focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none"
                                rows={2}
                                autoComplete="off"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('nif')}</label>
                            <input type="text" value={form.nif} onChange={e => setForm({ ...form, nif: e.target.value })} className="w-full border border-gray-300 rounded-md p-2.5 focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none" autoComplete="off" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('rc')}</label>
                            <input type="text" value={form.rc} onChange={e => setForm({ ...form, rc: e.target.value })} className="w-full border border-gray-300 rounded-md p-2.5 focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none" autoComplete="off" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('nis')}</label>
                            <input type="text" value={form.nis} onChange={e => setForm({ ...form, nis: e.target.value })} className="w-full border border-gray-300 rounded-md p-2.5 focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none" autoComplete="off" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('ai')}</label>
                            <input type="text" value={form.ai} onChange={e => setForm({ ...form, ai: e.target.value })} className="w-full border border-gray-300 rounded-md p-2.5 focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none" autoComplete="off" />
                        </div>
                    </div>
                    <div className="flex justify-end mt-6">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="bg-brand-yellow hover:bg-yellow-500 text-black font-bold py-2.5 px-6 rounded-lg flex items-center transition-all"
                        >
                            {saving ? (
                                <span className="inline-block w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin mr-2"></span>
                            ) : (
                                <Save size={18} className="mr-2" />
                            )}
                            {editingClient ? t('update') : t('save')}
                        </button>
                    </div>
                </div>
            )}

            {/* Clients Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                        <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                            <tr>
                                <th className="p-4">{t('companyName')}</th>
                                <th className="p-4">{t('nif')}</th>
                                <th className="p-4">{t('rc')}</th>
                                <th className="p-4 hidden md:table-cell">{t('nis')}</th>
                                <th className="p-4 text-center">{t('actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center">
                                        <div className="w-6 h-6 border-4 border-brand-yellow border-t-transparent rounded-full animate-spin mx-auto"></div>
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-500">
                                        {search ? (
                                            <div>
                                                <p>{t('noClientsFound')} <strong>{search}</strong> »</p>
                                                <button
                                                    onClick={clearSearch}
                                                    className="mt-2 text-brand-yellow hover:text-yellow-600 font-medium text-sm flex items-center mx-auto"
                                                >
                                                    <RefreshCw size={14} className="mr-1" /> {t('clearSearch')}
                                                </button>
                                            </div>
                                        ) : (
                                            t('noClientsYet')
                                        )}
                                    </td>
                                </tr>
                            ) : filtered.map(client => (
                                <tr key={client.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 font-medium text-gray-900">{client.name}</td>
                                    <td className="p-4 text-gray-600 font-mono text-sm">{client.nif || '—'}</td>
                                    <td className="p-4 text-gray-600 font-mono text-sm">{client.rc || '—'}</td>
                                    <td className="p-4 text-gray-600 font-mono text-sm hidden md:table-cell">{client.nis || '—'}</td>
                                    <td className="p-4 text-center">
                                        <div className="flex justify-center space-x-2">
                                            <button
                                                onClick={() => openEditForm(client)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                                                title="Modifier"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(client.id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                                title="Supprimer"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ClientsPage;
