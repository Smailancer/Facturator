import React, { createContext, useContext, useState } from 'react';

export type Language = 'fr' | 'en';

export const translations = {
  // Navigation
  dashboard: { fr: 'Tableau de bord', en: 'Dashboard' },
  newInvoice: { fr: 'Nouvelle Facture', en: 'New Invoice' },
  history: { fr: 'Historique', en: 'History' },
  clients: { fr: 'Clients', en: 'Clients' },
  settings: { fr: 'Paramètres', en: 'Settings' },
  logout: { fr: 'Déconnexion', en: 'Sign Out' },
  subtitle: { fr: 'Gestion de Facturation', en: 'Billing & Invoice Management' },

  // Dashboard
  globalRevenue: { fr: "Chiffre d'affaires Global", en: 'Total Revenue' },
  paidInvoices: { fr: 'Factures Payées', en: 'Paid Invoices' },
  unpaidInvoices: { fr: 'Factures Non Payées', en: 'Unpaid Invoices' },
  revenueEvolution: { fr: 'Évolution du C.A. (6 derniers mois)', en: 'Revenue Growth (Last 6 Months)' },
  revenue: { fr: 'Revenu', en: 'Revenue' },
  loadError: { fr: 'Erreur de chargement des données. Veuillez rafraîchir la page.', en: 'Error loading data. Please refresh the page.' },

  // History & Table
  invoiceHistory: { fr: 'Historique des Factures', en: 'Invoice History' },
  number: { fr: 'Numéro', en: 'Number' },
  date: { fr: 'Date', en: 'Date' },
  client: { fr: 'Client', en: 'Client' },
  amountTtc: { fr: 'Montant TTC', en: 'Total Amount' },
  status: { fr: 'État', en: 'Status' },
  actions: { fr: 'Actions', en: 'Actions' },
  noInvoices: { fr: 'Aucune facture enregistrée.', en: 'No invoices recorded.' },
  viewPrint: { fr: 'Voir/Imprimer', en: 'View/Print' },
  delete: { fr: 'Supprimer', en: 'Delete' },
  confirmDelete: { fr: 'Êtes-vous sûr de vouloir supprimer cette facture ?', en: 'Are you sure you want to delete this invoice?' },
  deleteError: { fr: "Erreur lors de la suppression de la facture.", en: 'Error deleting invoice.' },
  updateStatusError: { fr: "Erreur lors de la mise à jour de l'état.", en: 'Error updating status.' },

  // Preview / Template
  back: { fr: 'Retour', en: 'Back' },
  markPaid: { fr: 'Marquer comme Payé', en: 'Mark as Paid' },
  markUnpaid: { fr: 'Marquer comme Non Payé', en: 'Mark as Unpaid' },
  printPdf: { fr: 'Imprimer / PDF', en: 'Print / PDF' },
  invoiceNo: { fr: 'Facture N°', en: 'Invoice No' },
  algiersDate: { fr: 'Alger, le', en: 'Algiers, date:' },
  designation: { fr: 'Désignation', en: 'Description' },
  qty: { fr: 'Qté', en: 'Qty' },
  unitPrice: { fr: 'Prix Unitaire', en: 'Unit Price' },
  amount: { fr: 'Montant', en: 'Amount' },
  subtotalHt: { fr: 'Montant HT:', en: 'Subtotal:' },
  discount: { fr: 'Remise -,-%', en: 'Discount -,-%' },
  tva: { fr: 'TVA', en: 'VAT' },
  timbre: { fr: 'Timbre', en: 'Stamp Duty' },
  totalTtc: { fr: 'Montant TTC:', en: 'Total:' },
  tapNotice: { fr: "Taxe de Pub 2% est à la\ncharge de l'entreprise", en: 'Ad Tax 2% is paid\nby company' },
  wordsNotice: { fr: 'Arrêtée la présente facture de vente à la somme de:', en: 'The present invoice is issued for the sum of:' },
  paymentNotice: { fr: 'Réglement par chèque ou virement au plus tard huit (8) jours date de réception de la facture', en: 'Payment by cheque or transfer within eight (8) days of invoice receipt' },
  bankAccount: { fr: 'Compte bancaire', en: 'Bank Account' },

  // Invoice Form
  invoiceTitle: { fr: 'Facture:', en: 'Invoice:' },
  clientInfo: { fr: 'Informations Client', en: 'Client Information' },
  selectClient: { fr: 'Sélectionner un client', en: 'Select a client' },
  chooseExistingClient: { fr: '— Choisir un client existant —', en: '— Choose existing client —' },
  createClient: { fr: '➕ Créer un nouveau client', en: '➕ Create a new client' },
  manageClients: { fr: '📋 Gérer les clients...', en: '📋 Manage clients...' },
  newClientBanner: { fr: 'Nouveau client — les champs ci-dessous seront sauvegardés', en: 'New client — fields below will be saved' },
  companyName: { fr: 'Raison Sociale *', en: 'Company Name *' },
  address: { fr: 'Adresse', en: 'Address' },
  nif: { fr: 'NIF *', en: 'NIF *' },
  rc: { fr: 'RC', en: 'RC' },
  nis: { fr: 'NIS', en: 'NIS' },
  ai: { fr: 'AI / ART', en: 'AI / ART' },
  saveClient: { fr: 'Enregistrer et utiliser ce client', en: 'Save & Use Client' },
  fillClientRequired: { fr: 'Le nom du client est obligatoire', en: 'Client name is required' },
  fiscalSettings: { fr: 'Paramètres Fiscaux', en: 'Fiscal Settings' },
  tvaRate: { fr: 'Taux TVA', en: 'VAT Rate' },
  standard19: { fr: '19% (Standard)', en: '19% (Standard)' },
  reduced9: { fr: '9% (Réduit)', en: '9% (Reduced)' },
  exempt0: { fr: '0% (Non assujetti/Exonéré)', en: '0% (Exempt)' },
  timbreLabel: { fr: 'Droit de Timbre (DA)', en: 'Stamp Duty (DA)' },
  timbreHelp: { fr: 'Laissez à 0 pour les paiements par virement/chèque.', en: 'Leave at 0 for bank transfer or check payments.' },
  showTapToggle: { fr: 'Afficher Taxe de Pub 2%', en: 'Display 2% Ad Tax' },
  showTapHelp: { fr: 'Affiche la mention "Taxe de Pub 2% à la charge de l\'entreprise" sur la facture.', en: 'Shows "Ad Tax 2% paid by company" on invoice.' },
  itemDetails: { fr: 'Détail des Prestations', en: 'Service Line Items' },
  addLine: { fr: 'Ajouter une ligne', en: 'Add Line Item' },
  saveInvoice: { fr: 'Enregistrer la Facture', en: 'Save Invoice' },
  fillRequiredFields: { fr: 'Veuillez remplir les informations obligatoires du client (Nom, NIF)', en: 'Please fill in required client fields (Name, NIF)' },

  // Clients Page
  clientManagement: { fr: 'Gestion des Clients', en: 'Client Management' },
  newClientBtn: { fr: 'Nouveau Client', en: 'New Client' },
  searchPlaceholder: { fr: 'Rechercher par nom ou NIF...', en: 'Search by name or NIF...' },
  clearSearch: { fr: 'Effacer la recherche', en: 'Clear search' },
  editClient: { fr: 'Modifier le Client', en: 'Edit Client' },
  update: { fr: 'Mettre à jour', en: 'Update' },
  save: { fr: 'Enregistrer', en: 'Save' },
  noClientsFound: { fr: 'Aucun client trouvé pour «', en: 'No clients found for "' },
  noClientsYet: { fr: 'Aucun client enregistré. Cliquez sur "Nouveau Client" pour en ajouter.', en: 'No clients recorded yet. Click "New Client" to add one.' },
  confirmDeleteClient: { fr: 'Êtes-vous sûr de vouloir supprimer ce client ?', en: 'Are you sure you want to delete this client?' },

  // Profile & Org Settings
  accountSettings: { fr: 'Paramètres', en: 'Settings' },
  accountInfo: { fr: 'Informations du Compte', en: 'Account Information' },
  username: { fr: "Nom d'utilisateur", en: 'Username' },
  email: { fr: 'Email', en: 'Email' },
  changePassword: { fr: 'Changer le Mot de Passe', en: 'Change Password' },
  leaveEmptyPassword: { fr: 'Laissez vide pour conserver votre mot de passe actuel.', en: 'Leave empty to keep current password.' },
  currentPassword: { fr: 'Mot de passe actuel', en: 'Current Password' },
  newPassword: { fr: 'Nouveau mot de passe', en: 'New Password' },
  confirmPassword: { fr: 'Confirmer le nouveau', en: 'Confirm New Password' },
  profileUpdated: { fr: 'Profil mis à jour avec succès !', en: 'Profile updated successfully!' },
  companyInfo: { fr: "Informations de l'Entreprise", en: 'Company Information' },
  changeLogo: { fr: 'Changer le logo', en: 'Upload Logo' },
  uploading: { fr: 'Envoi...', en: 'Uploading...' },
  logoSpecs: { fr: 'PNG, JPG, SVG. Max 2 Mo.', en: 'PNG, JPG, SVG. Max 2MB.' },
  website: { fr: 'Site Web', en: 'Website' },
  address1: { fr: 'Adresse (Ligne 1)', en: 'Address (Line 1)' },
  address2: { fr: 'Adresse (Ligne 2)', en: 'Address (Line 2)' },
  phone: { fr: 'Téléphone', en: 'Phone' },
  fiscalIds: { fr: 'Identifiants Fiscaux', en: 'Fiscal IDs' },
  bankDetailsHeading: { fr: 'Coordonnées Bancaires', en: 'Bank Details' },
  bankName: { fr: 'Nom de la Banque', en: 'Bank Name' },
  accountNo: { fr: 'N° de Compte', en: 'Account Number' },
  saveCompanyInfo: { fr: 'Enregistrer les infos entreprise', en: 'Save Company Info' },
  companyInfoSaved: { fr: "Informations de l'entreprise mises à jour !", en: 'Company information updated!' },
  inviteCodes: { fr: "Codes d'Invitation", en: 'Invite Codes' },
  generate: { fr: 'Générer', en: 'Generate' },
  noInvites: { fr: 'Aucun code d\'invitation. Cliquez sur "Générer" pour en créer un.', en: 'No invite codes. Click "Generate" to create one.' },
  usedBy: { fr: 'Utilisé par', en: 'Used by' },
  expiresOn: { fr: 'Expire le', en: 'Expires on' },

  // Login
  accessTitle: { fr: 'Accès Facturator', en: 'Facturator Access' },
  createAccount: { fr: 'Créer un Compte', en: 'Create Account' },
  signInHelp: { fr: 'Veuillez vous connecter pour continuer', en: 'Please sign in to continue' },
  registerHelp: { fr: 'Inscrivez-vous avec votre code d\'invitation', en: 'Register with your invite code' },
  inviteCodeLabel: { fr: 'Code d\'Invitation *', en: 'Invite Code *' },
  inviteCodeHelp: { fr: 'Demandez un code d\'invitation à un administrateur', en: 'Ask an admin for an invite code' },
  signInBtn: { fr: 'Se Connecter', en: 'Sign In' },
  createAccountBtn: { fr: 'Créer un Compte', en: 'Create Account' },
  alreadyHaveAccount: { fr: 'Déjà un compte ? Se Connecter', en: 'Already have an account? Sign In' },
  haveInviteCode: { fr: 'Un code d\'invitation ? S\'inscrire', en: 'Have an invite code? Register' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'fr',
  setLanguage: () => {},
  t: (key) => translations[key]?.fr || String(key),
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('app_lang');
    return (saved === 'en' || saved === 'fr') ? saved : 'fr';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('app_lang', lang);
  };

  const t = (key: keyof typeof translations): string => {
    if (!translations[key]) return String(key);
    return translations[key][language] || translations[key].fr;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => useContext(LanguageContext);
