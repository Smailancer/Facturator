import { Client } from '../types';

const API_URL = '/api/clients.php';
const getToken = (): string => localStorage.getItem('auth_token') || '';

export const getClients = async (): Promise<Client[]> => {
    const token = getToken();
    const response = await fetch(`${API_URL}?token=${token}`);
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to fetch clients');
    }
    const data = await response.json();
    return Array.isArray(data) ? data : [];
};

export const createClient = async (client: Omit<Client, 'id'>): Promise<Client> => {
    const token = getToken();
    const response = await fetch(`${API_URL}?token=${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(client)
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to create client');
    }
    return await response.json();
};

export const updateClient = async (client: Client): Promise<Client> => {
    const token = getToken();
    const response = await fetch(`${API_URL}?token=${token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(client)
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to update client');
    }
    return await response.json();
};

export const deleteClient = async (id: number): Promise<void> => {
    const token = getToken();
    const response = await fetch(`${API_URL}?id=${id}&token=${token}`, {
        method: 'DELETE'
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to delete client');
    }
};
