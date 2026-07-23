import { OrganizationSettings } from '../types';

const API_URL = '/api/organization.php';
const getToken = (): string => localStorage.getItem('auth_token') || '';

export const getOrganization = async (): Promise<OrganizationSettings | null> => {
    try {
        const response = await fetch(`${API_URL}?token=${getToken()}`);
        if (!response.ok) return null;
        return await response.json();
    } catch {
        console.error('Failed to fetch organization settings');
        return null;
    }
};

export const updateOrganization = async (data: Partial<OrganizationSettings>): Promise<OrganizationSettings | null> => {
    const token = getToken();
    const response = await fetch(`${API_URL}?token=${token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to update organization');
    }
    return await response.json();
};

export const uploadLogo = async (file: File): Promise<{ success: boolean; logo_url?: string }> => {
    const token = getToken();
    const formData = new FormData();
    formData.append('logo', file);

    const response = await fetch(`${API_URL}?token=${token}`, {
        method: 'POST',
        body: formData
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to upload logo');
    }
    return await response.json();
};
