import { Invoice, PaymentStatus } from '../types';

const API_URL = '/api/backend.php';

// Helper to get token
const getToken = (): string => localStorage.getItem('auth_token') || '';

export const getInvoices = async (): Promise<Invoice[]> => {
  try {
    const token = getToken();
    const response = await fetch(`${API_URL}?token=${token}`, {
      method: 'GET'
    });
    if (!response.ok) throw new Error('Failed to fetch invoices');
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error in getInvoices:', error);
    return [];
  }
};

export const saveInvoice = async (invoice: Invoice): Promise<boolean> => {
  try {
    const token = getToken();
    // Add token to the invoice object directly
    const payload = { ...invoice, token };

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return response.ok;
  } catch (error) {
    console.error('Error in saveInvoice:', error);
    return false;
  }
};

export const updateInvoiceStatus = async (id: string, status: PaymentStatus): Promise<boolean> => {
  try {
    const token = getToken();
    const response = await fetch(API_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, token })
    });
    return response.ok;
  } catch (error) {
    console.error('Error in updateInvoiceStatus:', error);
    return false;
  }
};

export const deleteInvoice = async (id: string): Promise<boolean> => {
  try {
    const token = getToken();
    const response = await fetch(`${API_URL}?id=${id}&token=${token}`, {
      method: 'DELETE'
    });
    return response.ok;
  } catch (error) {
    console.error('Error in deleteInvoice:', error);
    return false;
  }
};

export const generateInvoiceNumber = async (): Promise<string> => {
  const invoices = await getInvoices();
  const currentYear = new Date().getFullYear();
  const thisYearInvoices = invoices.filter(inv => inv.date.includes(currentYear.toString()));
  const nextNum = thisYearInvoices.length + 1;
  return `FC ${String(nextNum).padStart(3, '0')}/${currentYear.toString().slice(-2)}`;
};