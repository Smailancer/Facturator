import React from 'react';
import { Invoice, OrganizationSettings } from '../types';
import { numberToFrench } from '../constants';

interface InvoiceTemplateProps {
  invoice: Invoice;
  orgSettings?: OrganizationSettings | null;
}

const InvoiceTemplate: React.FC<InvoiceTemplateProps> = ({ invoice, orgSettings }) => {
  // Use org settings directly (no fallbacks to hardcoded values)
  const company = {
    name: orgSettings?.name || '',
    website: orgSettings?.website || '',
    addressLine1: orgSettings?.address_line1 || '',
    addressLine2: orgSettings?.address_line2 || '',
    phone: orgSettings?.phone || '',
    email: orgSettings?.email || '',
    rc: orgSettings?.rc || '',
    nif: orgSettings?.nif || '',
    nis: orgSettings?.nis || '',
    ai: orgSettings?.ai || '',
  };

  const bankDetails = {
    bankName: orgSettings?.bank_name || '',
    accountNumber: orgSettings?.bank_account || '',
  };

  const logoUrl = orgSettings?.logo_url || '';

  // Constants for calculation logic display
  const tapRate = 0.02; // Taxe Activité Professionnelle (TAP) is 2%
  const tapAmount = (invoice.subtotal * tapRate).toFixed(2);

  // Check if we should show TAP (default to true for backwards compatibility)
  const showTap = invoice.showTap !== false;

  return (
    <div
      className="invoice-a4-container bg-white text-black font-sans"
      id="invoice-print-area"
      style={{
        width: '210mm',
        minHeight: '297mm',
        padding: '15mm',
        boxSizing: 'border-box',
        fontSize: '11pt',
        lineHeight: '1.4',
        flexShrink: 0, // Prevent shrinking on mobile
      }}
    >
      {/* Print and Screen Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body { 
            visibility: hidden; 
            background: white !important;
            margin: 0;
            padding: 0;
          }
          #invoice-print-area { 
            visibility: visible; 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 210mm !important;
            min-height: 297mm !important;
            padding: 15mm !important;
            margin: 0 !important;
            box-sizing: border-box !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print { display: none !important; }
        }
        @media screen {
          .invoice-a4-container {
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          }
        }
      `}} />

      {/* ===== HEADER SECTION ===== */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
        {/* Left: Company Info */}
        <div style={{ width: '55%' }}>
          <h1 style={{ fontSize: '16pt', fontWeight: 'bold', margin: '0 0 2px 0', color: '#111' }}>
            {company.name}
          </h1>
          <p style={{ fontSize: '10pt', color: '#555', margin: '0 0 8px 0' }}>{company.website}</p>
          <div style={{ fontSize: '9pt', color: '#333', lineHeight: '1.5' }}>
            <p style={{ margin: '0' }}>{company.addressLine1}</p>
            <p style={{ margin: '0' }}>{company.addressLine2}</p>
            <p style={{ margin: '0' }}>Tel: {company.phone}</p>
            <p style={{ margin: '0' }}>Email: {company.email}</p>
          </div>
        </div>
        {/* Right: Logo + Company IDs */}
        <div style={{ width: '40%', textAlign: 'right' }}>
          {logoUrl && (
            <img
              src={logoUrl}
              alt="Logo"
              style={{
                marginBottom: '8px',
                marginLeft: 'auto',
                display: 'block',
                objectFit: 'contain',
                maxHeight: '80px',
                maxWidth: '100%'
              }}
            />
          )}
          <div style={{ fontSize: '9pt', color: '#333', lineHeight: '1.5' }}>
            <p style={{ margin: '0' }}>R.C.N°: {company.rc}</p>
            <p style={{ margin: '0' }}>N.I.F : {company.nif}</p>
            <p style={{ margin: '0' }}>N.I.S : {company.nis}</p>
            <p style={{ margin: '0' }}>A.I: {company.ai}</p>
          </div>
        </div>
      </div>

      {/* ===== CLIENT SECTION ===== */}
      <div style={{ marginBottom: '20px' }}>
        {/* Yellow Bar */}
        <div style={{
          backgroundColor: '#FFC107',
          color: '#000',
          fontWeight: 'bold',
          padding: '4px 8px',
          fontSize: '10pt',
          marginBottom: '8px',
          borderLeft: '3px solid #FFA000'
        }}>
          CLIENT:
        </div>
        {/* Client Info */}
        <div style={{ paddingLeft: '4px' }}>
          <h2 style={{ fontSize: '14pt', fontWeight: 'bold', margin: '0 0 4px 0', textTransform: 'uppercase' }}>
            {invoice.client.name}
          </h2>
          <p style={{ fontSize: '9pt', color: '#444', whiteSpace: 'pre-line', margin: '0 0 6px 0' }}>
            {invoice.client.address}
          </p>
          <div style={{ fontSize: '9pt', color: '#444' }}>
            <p style={{ margin: '0' }}><strong>RC. N°:</strong> {invoice.client.rc}</p>
            <p style={{ margin: '0' }}><strong>NIF :</strong> {invoice.client.nif}</p>
            <p style={{ margin: '0' }}><strong>NIS :</strong> {invoice.client.nis}</p>
            <p style={{ margin: '0' }}><strong>AI:</strong> {invoice.client.ai}</p>
          </div>
        </div>
      </div>

      {/* ===== INVOICE INFO BAR ===== */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '15px',
        paddingBottom: '8px',
        borderBottom: '1px solid #ddd'
      }}>
        <h3 style={{ fontSize: '12pt', fontWeight: 'bold', margin: 0 }}>
          Facture N°: {invoice.number}
        </h3>
        <p style={{ fontSize: '10pt', margin: 0 }}>
          Alger, le {new Date(invoice.date).toLocaleDateString('fr-FR')}
        </p>
      </div>

      {/* ===== ITEMS TABLE ===== */}
      <div style={{ marginBottom: '15px' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '10pt',
          border: '1px solid #000'
        }}>
          <thead>
            <tr style={{ backgroundColor: '#FFC107', color: '#000', fontWeight: 'bold', textAlign: 'center' }}>
              <th style={{ border: '1px solid #000', padding: '8px', width: '30px' }}>N°</th>
              <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>Designation</th>
              <th style={{ border: '1px solid #000', padding: '8px', width: '50px' }}>Qté</th>
              <th style={{ border: '1px solid #000', padding: '8px', width: '90px' }}>Prix Unitaire</th>
              <th style={{ border: '1px solid #000', padding: '8px', width: '80px' }}>Montant</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, index) => (
              <tr key={item.id} style={{ verticalAlign: 'top' }}>
                <td style={{ borderLeft: '1px solid #000', borderRight: '1px solid #000', padding: '8px', textAlign: 'center' }}>
                  {index + 1}
                </td>
                <td style={{ borderLeft: '1px solid #000', borderRight: '1px solid #000', padding: '8px', whiteSpace: 'pre-line' }}>
                  {item.description}
                </td>
                <td style={{ borderLeft: '1px solid #000', borderRight: '1px solid #000', padding: '8px', textAlign: 'center' }}>
                  {item.quantity}
                </td>
                <td style={{ borderLeft: '1px solid #000', borderRight: '1px solid #000', padding: '8px', textAlign: 'right' }}>
                  {item.unitPrice.toFixed(2)}
                </td>
                <td style={{ borderLeft: '1px solid #000', borderRight: '1px solid #000', padding: '8px', textAlign: 'right', fontWeight: '500' }}>
                  {(item.quantity * item.unitPrice).toFixed(2)}
                </td>
              </tr>
            ))}
            {/* Empty spacer row */}
            <tr style={{ height: '60px' }}>
              <td style={{ borderLeft: '1px solid #000', borderRight: '1px solid #000', borderBottom: '1px solid #000' }}></td>
              <td style={{ borderLeft: '1px solid #000', borderRight: '1px solid #000', borderBottom: '1px solid #000' }}></td>
              <td style={{ borderLeft: '1px solid #000', borderRight: '1px solid #000', borderBottom: '1px solid #000' }}></td>
              <td style={{ borderLeft: '1px solid #000', borderRight: '1px solid #000', borderBottom: '1px solid #000' }}></td>
              <td style={{ borderLeft: '1px solid #000', borderRight: '1px solid #000', borderBottom: '1px solid #000' }}></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ===== TOTALS SECTION ===== */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
        <div style={{ width: '45%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt', border: '1px solid #000' }}>
            <tbody>
              <tr>
                <td style={{ border: '1px solid #000', padding: '6px 10px' }}>Montant HT:</td>
                <td style={{ border: '1px solid #000', padding: '6px 10px', textAlign: 'right', fontWeight: '500' }}>
                  {invoice.subtotal.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #000', padding: '6px 10px' }}>Remise -,-%</td>
                <td style={{ border: '1px solid #000', padding: '6px 10px', textAlign: 'right' }}>0,00</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #000', padding: '6px 10px' }}>TVA {invoice.tvaRate}%</td>
                <td style={{ border: '1px solid #000', padding: '6px 10px', textAlign: 'right' }}>
                  {invoice.tvaAmount.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #000', padding: '6px 10px' }}>Timbre</td>
                <td style={{ border: '1px solid #000', padding: '6px 10px', textAlign: 'right' }}>
                  {invoice.timbre.toFixed(2)}
                </td>
              </tr>
              <tr style={{ backgroundColor: '#FFC107', fontWeight: 'bold', fontSize: '11pt' }}>
                <td style={{ border: '1px solid #000', padding: '8px 10px' }}>Montant TTC:</td>
                <td style={{ border: '1px solid #000', padding: '8px 10px', textAlign: 'right' }}>
                  {invoice.total.toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>

          {/* TAP Info Box - Conditionally rendered */}
          {showTap && (
            <div style={{ marginTop: '8px', border: '1px solid #000', display: 'flex' }}>
              <div style={{ padding: '6px 10px', width: '65%', fontSize: '9pt', borderRight: '1px solid #000' }}>
                Taxe de Pub 2% est à la<br />charge de l'entreprise
              </div>
              <div style={{ padding: '6px 10px', width: '35%', textAlign: 'right', fontSize: '10pt', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                {tapAmount}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===== FOOTER TEXT ===== */}
      <div style={{ marginBottom: '15px', fontSize: '10pt' }}>
        <p style={{ margin: '0 0 6px 0' }}>Arrêtée la présente facture de vente à la somme de:</p>
        <p style={{
          fontWeight: 'bold',
          borderBottom: '1px dotted #000',
          paddingBottom: '4px',
          margin: 0,
          minHeight: '16px'
        }}>
          {numberToFrench(invoice.total)}
        </p>
      </div>

      <div style={{ fontSize: '10pt', marginTop: '25px' }}>
        <p style={{ margin: '0 0 4px 0' }}>
          Réglement par chèque ou virement au plus tard huit (8) jours date de réception de la facture
        </p>
        <p style={{ fontWeight: 'bold', margin: 0 }}>
          Compte bancaire {bankDetails.bankName}: {bankDetails.accountNumber}
        </p>
      </div>

    </div>
  );
};

export default InvoiceTemplate;