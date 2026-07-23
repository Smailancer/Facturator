import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, Save, AlertCircle, CheckCircle, ArrowLeft, Key, Copy, Trash2, Plus, Shield, Building2, Upload, Globe, Phone, MapPin, CreditCard } from 'lucide-react';
import { OrganizationSettings } from '../types';
import { getOrganization, updateOrganization, uploadLogo } from '../services/organizationService';
import { useTranslation } from '../i18n';

interface ProfileSettingsProps {
    currentUser: { id: string; username: string; email?: string; is_admin?: boolean } | null;
    initialOrgSettings?: OrganizationSettings | null;
    onBack: () => void;
    onProfileUpdate: (user: any) => void;
    onOrgUpdate?: (org: OrganizationSettings) => void;
}

interface InviteCode {
    id: number;
    code: string;
    created_by_name: string;
    used_by_name: string | null;
    used_at: string | null;
    expires_at: string;
    created_at: string;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ currentUser, initialOrgSettings, onBack, onProfileUpdate, onOrgUpdate }) => {
    const { t, language } = useTranslation();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    // Admin: Invite codes
    const [inviteCodes, setInviteCodes] = useState<InviteCode[]>([]);
    const [inviteLoading, setInviteLoading] = useState(false);
    const [inviteError, setInviteError] = useState('');
    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    // Admin: Organization settings (Initialized instantly from initialOrgSettings prop)
    const [org, setOrg] = useState<OrganizationSettings | null>(initialOrgSettings || null);
    const [orgLoading, setOrgLoading] = useState<boolean>(!initialOrgSettings);
    const [orgError, setOrgError] = useState('');
    const [orgSuccess, setOrgSuccess] = useState('');
    const [logoPreview, setLogoPreview] = useState<string | null>(initialOrgSettings?.logo_url || null);
    const [logoUploading, setLogoUploading] = useState(false);

    useEffect(() => {
        if (currentUser) {
            setUsername(currentUser.username || '');
            setEmail(currentUser.email || '');
            if (currentUser.is_admin) {
                loadInviteCodes();
                loadOrganization();
            }
        }
    }, [currentUser]);

    useEffect(() => {
        if (initialOrgSettings) {
            setOrg(initialOrgSettings);
            if (initialOrgSettings.logo_url) {
                setLogoPreview(initialOrgSettings.logo_url);
            }
            setOrgLoading(false);
        }
    }, [initialOrgSettings]);

    const loadOrganization = async () => {
        if (!org) setOrgLoading(true);
        const data = await getOrganization();
        if (data) {
            setOrg(data);
            if (data.logo_url) {
                setLogoPreview(data.logo_url);
            }
        }
        setOrgLoading(false);
    };

    const handleOrgSave = async () => {
        if (!org) return;
        setOrgLoading(true);
        setOrgError('');
        setOrgSuccess('');
        const updated = await updateOrganization(org);
        if (updated) {
            setOrg(updated);
            setOrgSuccess(t('companyInfoSaved'));
            if (onOrgUpdate) onOrgUpdate(updated);
        } else {
            setOrgError('Erreur lors de la mise à jour');
        }
        setOrgLoading(false);
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setLogoUploading(true);
        setOrgError('');

        const reader = new FileReader();
        reader.onload = (ev) => setLogoPreview(ev.target?.result as string);
        reader.readAsDataURL(file);

        const result = await uploadLogo(file);
        if (result.success && result.logo_url) {
            setLogoPreview(result.logo_url);
            if (org) {
                const updated = { ...org, logo_url: result.logo_url };
                setOrg(updated);
                if (onOrgUpdate) onOrgUpdate(updated);
            }
            setOrgSuccess('Logo mis à jour !');
        } else {
            setOrgError('Erreur lors du téléchargement du logo');
        }
        setLogoUploading(false);
    };

    const loadInviteCodes = async () => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`/api/invite.php?token=${token}`);
            if (response.ok) {
                const data = await response.json();
                setInviteCodes(data);
            }
        } catch (err) {
            console.error('Failed to load invite codes');
        }
    };

    const generateInviteCode = async () => {
        setInviteLoading(true);
        setInviteError('');
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`/api/invite.php?token=${token}`, {
                method: 'POST'
            });
            const data = await response.json();
            if (response.ok) {
                loadInviteCodes();
            } else {
                setInviteError(data.error || 'Failed to generate code');
            }
        } catch (err) {
            setInviteError('Connection error');
        } finally {
            setInviteLoading(false);
        }
    };

    const deleteInviteCode = async (id: number) => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`/api/invite.php?token=${token}&id=${id}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                loadInviteCodes();
            }
        } catch (err) {
            console.error('Failed to delete code');
        }
    };

    const copyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (username.length < 3) {
            setError('Username must be at least 3 characters');
            return;
        }

        if (newPassword && newPassword !== confirmPassword) {
            setError('New passwords do not match');
            return;
        }

        if (newPassword && newPassword.length < 6) {
            setError('New password must be at least 6 characters');
            return;
        }

        if (newPassword && !currentPassword) {
            setError('Current password is required to change password');
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem('auth_token');
            const updateData: any = {
                username,
                email: email || null
            };

            if (newPassword) {
                updateData.currentPassword = currentPassword;
                updateData.newPassword = newPassword;
            }

            const response = await fetch(`/api/profile.php?token=${token}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(t('profileUpdated'));
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                if (data.user) {
                    onProfileUpdate(data.user);
                }
            } else {
                setError(data.error || 'Failed to update profile');
            }
        } catch (err: any) {
            setError('Connection error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center mb-6">
                <button
                    onClick={onBack}
                    className="mr-4 p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
                <h2 className="text-2xl font-bold text-gray-800">{t('accountSettings')}</h2>
            </div>

            {/* Profile Settings Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg flex items-center text-sm">
                            <AlertCircle size={18} className="mr-2 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-50 text-green-600 p-3 rounded-lg flex items-center text-sm">
                            <CheckCircle size={18} className="mr-2 flex-shrink-0" />
                            {success}
                        </div>
                    )}

                    {/* Account Info Section */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">{t('accountInfo')}</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('username')}</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <User size={18} className="text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none transition-all"
                                        required
                                        minLength={3}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('email')}</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Mail size={18} className="text-gray-400" />
                                    </div>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none transition-all"
                                        placeholder="votre.email@example.com"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Password Section */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">{t('changePassword')}</h3>
                        <p className="text-sm text-gray-500 mb-4">{t('leaveEmptyPassword')}</p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('currentPassword')}</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock size={18} className="text-gray-400" />
                                    </div>
                                    <input
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('newPassword')}</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock size={18} className="text-gray-400" />
                                        </div>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none transition-all"
                                            minLength={6}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('confirmPassword')}</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock size={18} className="text-gray-400" />
                                        </div>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none transition-all"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t">
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full md:w-auto bg-brand-yellow text-gray-900 font-bold py-3 px-8 rounded-lg hover:bg-yellow-500 transition-colors flex items-center justify-center ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {loading ? (
                                <span className="inline-block w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin mr-2"></span>
                            ) : (
                                <Save size={20} className="mr-2" />
                            )}
                            {t('save')}
                        </button>
                    </div>
                </form>
            </div>

            {/* Admin: Organization Settings Section - Renders instantly if org is loaded, or skeleton if loading */}
            {currentUser?.is_admin && (
                orgLoading && !org ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse space-y-4">
                        <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-20 bg-gray-100 rounded"></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="h-10 bg-gray-100 rounded"></div>
                            <div className="h-10 bg-gray-100 rounded"></div>
                        </div>
                    </div>
                ) : org ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center mb-4 pb-2 border-b">
                            <Building2 size={20} className="text-brand-yellow mr-2" />
                            <h3 className="text-lg font-semibold text-gray-800">{t('companyInfo')}</h3>
                        </div>

                        {orgError && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-lg flex items-center text-sm mb-4">
                                <AlertCircle size={18} className="mr-2 flex-shrink-0" />
                                {orgError}
                            </div>
                        )}
                        {orgSuccess && (
                            <div className="bg-green-50 text-green-600 p-3 rounded-lg flex items-center text-sm mb-4">
                                <CheckCircle size={18} className="mr-2 flex-shrink-0" />
                                {orgSuccess}
                            </div>
                        )}

                        <div className="space-y-4">
                            {/* Logo Upload */}
                            <div className="flex items-center space-x-4 pb-4 border-b">
                                <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50">
                                    {logoPreview ? (
                                        <img src={logoPreview} alt="Logo" className="w-full h-full object-contain" />
                                    ) : (
                                        <Building2 size={32} className="text-gray-300" />
                                    )}
                                </div>
                                <div>
                                    <label className="cursor-pointer inline-flex items-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors text-sm">
                                        {logoUploading ? (
                                            <span className="inline-block w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin mr-2"></span>
                                        ) : (
                                            <Upload size={16} className="mr-2" />
                                        )}
                                        {logoUploading ? t('uploading') : t('changeLogo')}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleLogoUpload}
                                            className="hidden"
                                            disabled={logoUploading}
                                        />
                                    </label>
                                    <p className="text-xs text-gray-500 mt-1">{t('logoSpecs')}</p>
                                </div>
                            </div>

                            {/* Company Name & Website */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('companyName')}</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Building2 size={16} className="text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            value={org.name}
                                            onChange={e => setOrg({ ...org, name: e.target.value })}
                                            className="pl-10 w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none"
                                            placeholder="SARL Mon Entreprise"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('website')}</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Globe size={16} className="text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            value={org.website}
                                            onChange={e => setOrg({ ...org, website: e.target.value })}
                                            className="pl-10 w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none"
                                            placeholder="www.example.com"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Address */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('address1')}</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <MapPin size={16} className="text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        value={org.address_line1}
                                        onChange={e => setOrg({ ...org, address_line1: e.target.value })}
                                        className="pl-10 w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('address2')}</label>
                                <input
                                    type="text"
                                    value={org.address_line2}
                                    onChange={e => setOrg({ ...org, address_line2: e.target.value })}
                                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none"
                                />
                            </div>

                            {/* Phone & Email */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('phone')}</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Phone size={16} className="text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            value={org.phone}
                                            onChange={e => setOrg({ ...org, phone: e.target.value })}
                                            className="pl-10 w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('email')}</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail size={16} className="text-gray-400" />
                                        </div>
                                        <input
                                            type="email"
                                            value={org.email}
                                            onChange={e => setOrg({ ...org, email: e.target.value })}
                                            className="pl-10 w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Fiscal IDs */}
                            <div className="pt-2 border-t">
                                <p className="text-sm font-medium text-gray-600 mb-3">{t('fiscalIds')}</p>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('rc')}</label>
                                        <input type="text" value={org.rc} onChange={e => setOrg({ ...org, rc: e.target.value })} className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand-yellow outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('nif')}</label>
                                        <input type="text" value={org.nif} onChange={e => setOrg({ ...org, nif: e.target.value })} className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand-yellow outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('nis')}</label>
                                        <input type="text" value={org.nis} onChange={e => setOrg({ ...org, nis: e.target.value })} className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand-yellow outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('ai')}</label>
                                        <input type="text" value={org.ai} onChange={e => setOrg({ ...org, ai: e.target.value })} className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand-yellow outline-none" />
                                    </div>
                                </div>
                            </div>

                            {/* Bank Details */}
                            <div className="pt-2 border-t">
                                <p className="text-sm font-medium text-gray-600 mb-3">{t('bankDetailsHeading')}</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('bankName')}</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <CreditCard size={14} className="text-gray-400" />
                                            </div>
                                            <input type="text" value={org.bank_name} onChange={e => setOrg({ ...org, bank_name: e.target.value })} className="pl-9 w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand-yellow outline-none" placeholder="BNA" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('accountNo')}</label>
                                        <input type="text" value={org.bank_account} onChange={e => setOrg({ ...org, bank_account: e.target.value })} className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand-yellow outline-none" />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 border-t">
                                <button
                                    onClick={handleOrgSave}
                                    disabled={orgLoading}
                                    className={`w-full md:w-auto bg-brand-yellow text-gray-900 font-bold py-2.5 px-6 rounded-lg hover:bg-yellow-500 transition-colors flex items-center justify-center ${orgLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                                >
                                    {orgLoading ? (
                                        <span className="inline-block w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin mr-2"></span>
                                    ) : (
                                        <Save size={18} className="mr-2" />
                                    )}
                                    {t('saveCompanyInfo')}
                                </button>
                            </div>
                        </div>
                    </div>
                ) : null
            )}

            {/* Admin: Invite Codes Section */}
            {currentUser?.is_admin && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4 pb-2 border-b">
                        <div className="flex items-center">
                            <Shield size={20} className="text-brand-yellow mr-2" />
                            <h3 className="text-lg font-semibold text-gray-800">{t('inviteCodes')}</h3>
                        </div>
                        <button
                            onClick={generateInviteCode}
                            disabled={inviteLoading}
                            className="bg-brand-yellow text-gray-900 font-medium py-2 px-4 rounded-lg hover:bg-yellow-500 transition-colors flex items-center text-sm"
                        >
                            {inviteLoading ? (
                                <span className="inline-block w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin mr-2"></span>
                            ) : (
                                <Plus size={16} className="mr-1" />
                            )}
                            {t('generate')}
                        </button>
                    </div>

                    {inviteError && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg flex items-center text-sm mb-4">
                            <AlertCircle size={18} className="mr-2 flex-shrink-0" />
                            {inviteError}
                        </div>
                    )}

                    <div className="space-y-3">
                        {inviteCodes.length === 0 ? (
                            <p className="text-gray-500 text-sm text-center py-4">{t('noInvites')}</p>
                        ) : (
                            inviteCodes.map((invite) => (
                                <div
                                    key={invite.id}
                                    className={`flex items-center justify-between p-3 rounded-lg border ${invite.used_by_name ? 'bg-gray-50 border-gray-200' : 'bg-yellow-50 border-yellow-200'}`}
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center">
                                            <Key size={16} className={invite.used_by_name ? 'text-gray-400' : 'text-brand-yellow'} />
                                            <code className={`ml-2 font-mono text-sm ${invite.used_by_name ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                                                {invite.code}
                                            </code>
                                            {!invite.used_by_name && (
                                                <button
                                                    onClick={() => copyCode(invite.code)}
                                                    className="ml-2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                                                    title="Copier"
                                                >
                                                    {copiedCode === invite.code ? (
                                                        <CheckCircle size={14} className="text-green-500" />
                                                    ) : (
                                                        <Copy size={14} />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {invite.used_by_name
                                                ? `${t('usedBy')} ${invite.used_by_name}`
                                                : `${t('expiresOn')} ${new Date(invite.expires_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')}`}
                                        </p>
                                    </div>
                                    {!invite.used_by_name && (
                                        <button
                                            onClick={() => deleteInviteCode(invite.id)}
                                            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title={t('delete')}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfileSettings;

