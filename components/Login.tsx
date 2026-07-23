import React, { useState } from 'react';
import { Lock, User, LogIn, AlertCircle, Mail, UserPlus, Key } from 'lucide-react';
import { useTranslation } from '../i18n';

interface LoginProps {
    onLogin: (user: any, token: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const { t } = useTranslation();

    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [email, setEmail] = useState('');
    const [inviteCode, setInviteCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (isRegisterMode) {
            if (!inviteCode.trim()) {
                setError('Invite code is required');
                return;
            }
            if (password !== confirmPassword) {
                setError('Passwords do not match');
                return;
            }
            if (password.length < 6) {
                setError('Password must be at least 6 characters');
                return;
            }
            if (username.length < 3) {
                setError('Username must be at least 3 characters');
                return;
            }
        }

        setLoading(true);

        try {
            const endpoint = isRegisterMode ? '/api/register.php' : '/api/login.php';
            const body = isRegisterMode
                ? { username, password, email: email || undefined, inviteCode: inviteCode.toUpperCase() }
                : { username, password };

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const responseText = await response.text();

            try {
                const data = JSON.parse(responseText);
                if (response.ok) {
                    onLogin(data.user, data.token);
                } else {
                    setError(data.error || `Error: ${response.status}`);
                }
            } catch (parseErr) {
                setError('Server error: Invalid response from server.');
            }

        } catch (err: any) {
            console.error('Auth Fetch Failure:', err);
            if (err.name === 'AbortError') {
                setError('Request timed out.');
            } else if (err instanceof TypeError) {
                setError('Network error. Please check server status.');
            } else {
                setError(`Connection error: ${err.message || 'Unknown error'}`);
            }
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsRegisterMode(!isRegisterMode);
        setError('');
        setPassword('');
        setConfirmPassword('');
        setInviteCode('');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-lg overflow-hidden md:max-w-lg">
                <div className="bg-brand-dark p-8 text-center">
                    <div className="flex justify-center mb-6">
                        <img src="/logo.png" alt="Facturator Logo" className="w-24 h-24" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">
                        {isRegisterMode ? t('createAccount') : t('accessTitle')}
                    </h2>
                    <p className="text-gray-400 text-sm">
                        {isRegisterMode ? t('registerHelp') : t('signInHelp')}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="p-8">
                    {error && (
                        <div className="mb-6 bg-red-50 text-red-600 p-3 rounded-lg flex items-center text-sm">
                            <AlertCircle size={18} className="mr-2 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="space-y-5">
                        {isRegisterMode && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('inviteCodeLabel')}</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Key size={18} className="text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        value={inviteCode}
                                        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                                        className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none transition-all uppercase tracking-widest font-mono"
                                        placeholder="XXXXXXXXXXXXXXXX"
                                        required
                                        maxLength={16}
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-1">{t('inviteCodeHelp')}</p>
                            </div>
                        )}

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

                        {isRegisterMode && (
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
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('currentPassword')}</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock size={18} className="text-gray-400" />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-transparent outline-none transition-all"
                                    required
                                    minLength={isRegisterMode ? 6 : undefined}
                                />
                            </div>
                        </div>

                        {isRegisterMode && (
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
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full bg-brand-yellow text-gray-900 font-bold py-3 px-4 rounded-lg hover:bg-yellow-500 transition-colors flex items-center justify-center mt-4 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {loading ? (
                                <span className="inline-block w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin mr-2"></span>
                            ) : isRegisterMode ? (
                                <UserPlus size={20} className="mr-2" />
                            ) : (
                                <LogIn size={20} className="mr-2" />
                            )}
                            {loading ? 'Processing...' : (isRegisterMode ? t('createAccountBtn') : t('signInBtn'))}
                        </button>
                    </div>
                </form>

                <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 text-center">
                    <button
                        onClick={toggleMode}
                        className="text-sm text-gray-600 hover:text-brand-dark transition-colors"
                    >
                        {isRegisterMode
                            ? t('alreadyHaveAccount')
                            : t('haveInviteCode')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;
