/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Send, Download, Building2, Smartphone, Plus, CheckCircle2, ShieldCheck, ArrowUpRight, ArrowDownLeft, Trash2, Wallet, CreditCard, Users, Printer, FileText, Check, QrCode, Share2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeCanvas } from 'qrcode.react';
import { User } from '../types';

interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  swiftCode: string;
  isPrimary?: boolean;
}

interface Partner {
  id: string;
  name: string;
  type: 'Supplier' | 'Creator' | 'Business Partner' | 'Contractor';
  method: 'M-Pesa' | 'Bank Wire';
  identifier: string; // phone or account number
  bankName?: string;
  avatar: string;
}

interface Transaction {
  id: string;
  type: 'send' | 'receive';
  method: 'M-Pesa' | 'Bank Wire';
  recipientOrSender: string;
  amount: number;
  date: string;
  status: 'Completed' | 'Pending';
  reference?: string;
  partnerName?: string;
}

interface SendReceiveMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  triggerToast: (message: string, type?: 'success' | 'heart' | 'alert' | 'info') => void;
}

export function SendReceiveMoneyModal({ isOpen, onClose, currentUser, triggerToast }: SendReceiveMoneyModalProps) {
  const [activeTab, setActiveTab] = useState<'send' | 'receive' | 'banks' | 'partners'>('send');
  
  // Bank accounts saved state
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([
    {
      id: '1',
      bankName: 'Equity Bank Kenya',
      accountNumber: '0123456789012',
      accountHolder: currentUser.name,
      swiftCode: 'EQBLKENX',
      isPrimary: true
    },
    {
      id: '2',
      bankName: 'KCB Bank Kenya',
      accountNumber: '1122334455667',
      accountHolder: currentUser.name,
      swiftCode: 'KCBLKENX',
      isPrimary: false
    }
  ]);

  // Partners state
  const [partners, setPartners] = useState<Partner[]>([
    {
      id: 'p-1',
      name: 'Jane Wanjiku (Lead Developer)',
      type: 'Contractor',
      method: 'M-Pesa',
      identifier: '+254 712 345 678',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
    },
    {
      id: 'p-2',
      name: 'Acme Global Supplies',
      type: 'Supplier',
      method: 'Bank Wire',
      identifier: '01122334455',
      bankName: 'Equity Bank Kenya',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
    },
    {
      id: 'p-3',
      name: 'Savannah Media Partners',
      type: 'Business Partner',
      method: 'M-Pesa',
      identifier: '+254 733 987 654',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
    }
  ]);

  // Add Partner form state
  const [showAddPartner, setShowAddPartner] = useState(false);
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerType, setNewPartnerType] = useState<Partner['type']>('Supplier');
  const [newPartnerMethod, setNewPartnerMethod] = useState<'M-Pesa' | 'Bank Wire'>('M-Pesa');
  const [newPartnerIdentifier, setNewPartnerIdentifier] = useState('');
  const [newPartnerBank, setNewPartnerBank] = useState('');

  // Add bank form state
  const [showAddBank, setShowAddBank] = useState(false);
  const [newBankName, setNewBankName] = useState('');
  const [newAccountNumber, setNewAccountNumber] = useState('');
  const [newAccountHolder, setNewAccountHolder] = useState(currentUser.name);
  const [newSwiftCode, setNewSwiftCode] = useState('');

  // Send Money state
  const [sendMethod, setSendMethod] = useState<'mpesa' | 'bank'>('mpesa');
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [selectedBankId, setSelectedBankId] = useState(bankAccounts[0]?.id || '');
  const [sendAmount, setSendAmount] = useState('');
  const [sendNote, setSendNote] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Receipt Modal State
  const [viewingReceipt, setViewingReceipt] = useState<Transaction | null>(null);

  // QR Code generator state
  const [qrAmount, setQrAmount] = useState('');
  const [qrNote, setQrNote] = useState('');
  const [qrMethod, setQrMethod] = useState<'mpesa' | 'bank'>('mpesa');

  // Transaction history
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: 'tx-101', type: 'receive', method: 'M-Pesa', recipientOrSender: '+254 712 345 678', amount: 2500, date: 'Today, 10:45 AM', status: 'Completed', reference: 'M-Pesa Deposit #MP-88231' },
    { id: 'tx-102', type: 'send', method: 'Bank Wire', recipientOrSender: 'Equity Bank - 01234567', amount: 15000, date: 'Yesterday', status: 'Completed', reference: 'Wire Transfer #WT-44120', partnerName: 'Acme Global Supplies' }
  ]);

  if (!isOpen) return null;

  const downloadQRCodeImage = () => {
    const canvas = document.getElementById('payment-qr-canvas') as HTMLCanvasElement;
    if (!canvas) {
      triggerToast('QR canvas not found', 'alert');
      return;
    }
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `QRCode_${currentUser.username}_${qrAmount || 'open'}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('QR Code downloaded successfully!', 'success');
  };

  const simulateIncomingPayment = () => {
    const amountNum = parseFloat(qrAmount) || 500;
    const newTx: Transaction = {
      id: 'tx-' + Math.floor(100000 + Math.random() * 900000),
      type: 'receive',
      method: qrMethod === 'mpesa' ? 'M-Pesa' : 'Bank Wire',
      recipientOrSender: qrMethod === 'mpesa' ? '+254 799 888 777 (Simulated Payer)' : `${bankAccounts[0]?.bankName || 'Equity Bank'} - Wire`,
      amount: amountNum,
      date: 'Just now',
      status: 'Completed',
      reference: `RCV-SCAN-${Math.floor(10000000 + Math.random() * 90000000)}`
    };
    setTransactions([newTx, ...transactions]);
    triggerToast(`Payment Received! +$${amountNum.toFixed(2)} from QR Scan`, 'success');
    setViewingReceipt(newTx);
  };

  const handleSelectPartner = (partner: Partner) => {
    setSelectedPartnerId(partner.id);
    if (partner.method === 'M-Pesa') {
      setSendMethod('mpesa');
      setRecipientPhone(partner.identifier.replace('+254 ', '').replace(/\s/g, ''));
    } else {
      setSendMethod('bank');
    }
    setSendNote(`Payment to partner: ${partner.name}`);
  };

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartnerName.trim() || !newPartnerIdentifier.trim()) {
      triggerToast('Please provide partner name and identifier', 'heart');
      return;
    }
    const partner: Partner = {
      id: 'p-' + Date.now(),
      name: newPartnerName.trim(),
      type: newPartnerType,
      method: newPartnerMethod,
      identifier: newPartnerIdentifier.trim(),
      bankName: newPartnerBank.trim() || undefined,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?w=150`
    };
    setPartners([...partners, partner]);
    setNewPartnerName('');
    setNewPartnerIdentifier('');
    setNewPartnerBank('');
    setShowAddPartner(false);
    triggerToast('Partner successfully added!', 'success');
  };

  const handleAddBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBankName.trim() || !newAccountNumber.trim()) {
      triggerToast('Please provide bank name and account number', 'heart');
      return;
    }
    const newAccount: BankAccount = {
      id: Date.now().toString(),
      bankName: newBankName.trim(),
      accountNumber: newAccountNumber.trim(),
      accountHolder: newAccountHolder.trim() || currentUser.name,
      swiftCode: newSwiftCode.trim() || 'GENKENX',
      isPrimary: bankAccounts.length === 0
    };
    setBankAccounts([...bankAccounts, newAccount]);
    setNewBankName('');
    setNewAccountNumber('');
    setNewSwiftCode('');
    setShowAddBank(false);
    triggerToast('Bank account successfully added and verified!', 'success');
  };

  const handleDeleteBank = (id: string) => {
    setBankAccounts(bankAccounts.filter(b => b.id !== id));
    triggerToast('Bank account removed', 'info');
  };

  const handleSendMoney = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(sendAmount);
    if (!amountNum || amountNum <= 0) {
      triggerToast('Please enter a valid amount to send', 'heart');
      return;
    }

    if (sendMethod === 'mpesa' && !recipientPhone) {
      triggerToast('Please enter recipient M-Pesa phone number', 'heart');
      return;
    }

    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      const partnerObj = partners.find(p => p.id === selectedPartnerId);
      const recipientLabel = partnerObj 
        ? `${partnerObj.name} (${partnerObj.method === 'M-Pesa' ? partnerObj.identifier : partnerObj.bankName})`
        : (sendMethod === 'mpesa' ? `M-Pesa (+254 ${recipientPhone})` : `Bank Wire Account`);

      const newTx: Transaction = {
        id: 'tx-' + Math.floor(100000 + Math.random() * 900000),
        type: 'send',
        method: sendMethod === 'mpesa' ? 'M-Pesa' : 'Bank Wire',
        recipientOrSender: recipientLabel,
        amount: amountNum,
        date: 'Just now',
        status: 'Completed',
        reference: `TRX-AUTH-${Math.floor(10000000 + Math.random() * 90000000)}`,
        partnerName: partnerObj?.name
      };

      setTransactions([newTx, ...transactions]);
      setSendAmount('');
      setRecipientPhone('');
      setSendNote('');
      setSelectedPartnerId('');
      triggerToast(`Successfully sent $${amountNum.toFixed(2)}!`, 'success');
      setViewingReceipt(newTx);
    }, 1500);
  };

  const downloadReceiptFile = (tx: Transaction) => {
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ByTheX Financial Receipt - ${tx.reference || tx.id}</title>
  <style>
    body {
      background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 50%, #ccfbf1 100%);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 40px 20px;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      color: #1e293b;
    }
    .receipt-card {
      background: #ffffff;
      width: 100%;
      max-width: 480px;
      border-radius: 24px;
      box-shadow: 0 25px 50px -12px rgba(79, 70, 229, 0.25);
      overflow: hidden;
      border: 1px solid rgba(99, 102, 241, 0.2);
    }
    .header {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #db2777 100%);
      color: white;
      padding: 36px 24px;
      text-align: center;
      position: relative;
    }
    .header h1 {
      margin: 0;
      font-size: 20px;
      font-weight: 800;
      letter-spacing: -0.5px;
    }
    .header p {
      margin: 6px 0 0;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 2px;
      opacity: 0.9;
    }
    .amount-section {
      background: #faf5ff;
      margin: -24px 24px 0;
      border-radius: 20px;
      padding: 24px;
      text-align: center;
      border: 1px solid #e9d5ff;
      box-shadow: 0 10px 15px -3px rgba(124, 58, 237, 0.1);
      position: relative;
    }
    .amount-section .label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      color: #7c3aed;
      letter-spacing: 1px;
    }
    .amount-section .amount {
      font-size: 36px;
      font-weight: 900;
      color: #059669;
      margin: 4px 0;
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      background: #ecfdf5;
      color: #047857;
      font-size: 11px;
      font-weight: 700;
      border-radius: 9999px;
      text-transform: uppercase;
    }
    .details {
      padding: 28px 24px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px dashed #e2e8f0;
      font-size: 13px;
    }
    .row:last-child {
      border-bottom: none;
    }
    .row .k {
      color: #64748b;
      font-weight: 500;
    }
    .row .v {
      color: #0f172a;
      font-weight: 600;
      text-align: right;
    }
    .footer {
      background: #f8fafc;
      padding: 20px 24px;
      text-align: center;
      border-top: 1px solid #e2e8f0;
      font-size: 11px;
      color: #64748b;
    }
    .footer strong {
      color: #4f46e5;
    }
  </style>
</head>
<body>
  <div class="receipt-card">
    <div class="header">
      <h1>ByTheX Secure Gateway</h1>
      <p>Official Colored Digital Receipt</p>
    </div>

    <div class="amount-section">
      <div class="label">Total Amount Processed</div>
      <div class="amount">$${tx.amount.toFixed(2)} USD</div>
      <div class="badge">✔ ${tx.status}</div>
    </div>

    <div class="details">
      <div class="row"><span class="k">Receipt ID</span><span class="v">${tx.id}</span></div>
      <div class="row"><span class="k">Reference Number</span><span class="v">${tx.reference || 'N/A'}</span></div>
      <div class="row"><span class="k">Date & Time</span><span class="v">${tx.date}</span></div>
      <div class="row"><span class="k">Transaction Type</span><span class="v">${tx.type === 'send' ? 'Outgoing Transfer' : 'Incoming Deposit'}</span></div>
      <div class="row"><span class="k">Payment Method</span><span class="v">${tx.method}</span></div>
      <div class="row"><span class="k">Sender</span><span class="v">${currentUser.name}</span></div>
      <div class="row"><span class="k">Recipient</span><span class="v">${tx.recipientOrSender}</span></div>
      ${tx.partnerName ? `<div class="row"><span class="k">Partner</span><span class="v">${tx.partnerName}</span></div>` : ''}
    </div>

    <div class="footer">
      Verified Secure by <strong>ByTheX Financial Network</strong><br>
      Hash: 0x8f9b4c32e1a7... &bull; Thank you for using ByTheX
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Receipt_${tx.reference || tx.id}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast('Colored HTML receipt downloaded successfully!', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-2xl bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base dark:text-white">Send Money & Partner Payouts</h2>
              <p className="font-sans text-xs text-neutral-500 dark:text-neutral-400">M-Pesa, Bank Wire & Instant Receipts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-neutral-200 dark:border-neutral-800 px-6 gap-6 bg-white dark:bg-neutral-900 overflow-x-auto">
          <button
            onClick={() => setActiveTab('send')}
            className={`py-3 font-sans text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'send'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
          >
            <Send className="w-4 h-4" />
            Send Money
          </button>
          <button
            onClick={() => setActiveTab('partners')}
            className={`py-3 font-sans text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'partners'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
          >
            <Users className="w-4 h-4" />
            Partners ({partners.length})
          </button>
          <button
            onClick={() => setActiveTab('receive')}
            className={`py-3 font-sans text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'receive'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
          >
            <Download className="w-4 h-4" />
            Receive Money
          </button>
          <button
            onClick={() => setActiveTab('banks')}
            className={`py-3 font-sans text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'banks'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
          >
            <Building2 className="w-4 h-4" />
            My Bank Accounts ({bankAccounts.length})
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'send' && (
            <form onSubmit={handleSendMoney} className="space-y-5">
              {/* Quick Partner Select */}
              {partners.length > 0 && (
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-xs uppercase tracking-wider text-neutral-500 font-semibold flex items-center justify-between">
                    <span>Quick Send to Partner</span>
                    {selectedPartnerId && (
                      <button 
                        type="button" 
                        onClick={() => setSelectedPartnerId('')} 
                        className="text-[10px] text-emerald-600 hover:underline lowercase font-sans font-normal"
                      >
                        clear selection
                      </button>
                    )}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {partners.map(p => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectPartner(p)}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                          selectedPartnerId === p.id
                            ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 ring-2 ring-emerald-600/30'
                            : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
                        }`}
                      >
                        <img src={p.avatar} alt={p.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="font-display font-bold text-xs truncate dark:text-white">{p.name.split(' ')[0]}</div>
                          <div className="text-[10px] text-neutral-400 truncate">{p.method}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                  Transfer Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => { setSendMethod('mpesa'); setSelectedPartnerId(''); }}
                    className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all cursor-pointer ${
                      sendMethod === 'mpesa'
                        ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <Smartphone className="w-5 h-5 text-emerald-600" />
                    <div className="text-left">
                      <div className="text-xs font-display">M-Pesa Mobile</div>
                      <div className="text-[10px] text-neutral-400 font-normal">Instant phone transfer</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSendMethod('bank'); setSelectedPartnerId(''); }}
                    className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all cursor-pointer ${
                      sendMethod === 'bank'
                        ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <Building2 className="w-5 h-5 text-emerald-600" />
                    <div className="text-left">
                      <div className="text-xs font-display">Bank Wire</div>
                      <div className="text-[10px] text-neutral-400 font-normal">Direct account transfer</div>
                    </div>
                  </button>
                </div>
              </div>

              {sendMethod === 'mpesa' ? (
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                    Recipient M-Pesa Phone Number
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 font-mono text-xs">+254</span>
                    <input
                      type="tel"
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      placeholder="712 345 678"
                      className="w-full pl-16 pr-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      required
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                    Select Destination Bank Account
                  </label>
                  <select
                    value={selectedBankId}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-sans dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bankName} - {b.accountNumber} ({b.accountHolder})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                  Amount ($ USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 font-bold">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={sendAmount}
                    onChange={(e) => setSendAmount(e.target.value)}
                    placeholder="100.00"
                    className="w-full pl-8 pr-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm font-bold font-mono dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                  Reference / Note (Optional)
                </label>
                <input
                  type="text"
                  value={sendNote}
                  onChange={(e) => setSendNote(e.target.value)}
                  placeholder="e.g., Monthly partner dividend / Supplier payout"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-sans dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-display font-bold text-sm tracking-wide shadow-lg transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>{isSending ? 'Processing Transfer & Generating Receipt...' : 'Send Money Securely Now'}</span>
              </button>
            </form>
          )}

          {activeTab === 'partners' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-sm dark:text-white">Business Partners & Suppliers</h3>
                  <p className="font-sans text-xs text-neutral-500">Quickly send payouts to your registered partners.</p>
                </div>
                {!showAddPartner && (
                  <button
                    onClick={() => setShowAddPartner(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs shadow-sm transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Partner</span>
                  </button>
                )}
              </div>

              {showAddPartner && (
                <form onSubmit={handleAddPartner} className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-bold text-xs dark:text-white flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-emerald-600" />
                      Add New Partner Details
                    </h4>
                    <button type="button" onClick={() => setShowAddPartner(false)} className="text-neutral-400 hover:text-neutral-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">Partner Name</label>
                      <input
                        type="text"
                        value={newPartnerName}
                        onChange={(e) => setNewPartnerName(e.target.value)}
                        placeholder="e.g. Acme Supplies"
                        className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">Role / Type</label>
                      <select
                        value={newPartnerType}
                        onChange={(e) => setNewPartnerType(e.target.value as any)}
                        className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      >
                        <option value="Supplier">Supplier</option>
                        <option value="Creator">Creator</option>
                        <option value="Contractor">Contractor</option>
                        <option value="Business Partner">Business Partner</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">Payment Method</label>
                      <select
                        value={newPartnerMethod}
                        onChange={(e) => setNewPartnerMethod(e.target.value as any)}
                        className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      >
                        <option value="M-Pesa">M-Pesa Mobile</option>
                        <option value="Bank Wire">Bank Wire</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">
                        {newPartnerMethod === 'M-Pesa' ? 'Phone Number (+254)' : 'Bank Account Number'}
                      </label>
                      <input
                        type="text"
                        value={newPartnerIdentifier}
                        onChange={(e) => setNewPartnerIdentifier(e.target.value)}
                        placeholder={newPartnerMethod === 'M-Pesa' ? '712 345 678' : '0112233445'}
                        className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddPartner(false)}
                      className="px-4 py-2 rounded-lg text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-xs font-sans"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-display font-bold shadow-sm"
                    >
                      Save Partner
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {partners.map(p => (
                  <div key={p.id} className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-3">
                      <img src={p.avatar} alt={p.name} className="w-12 h-12 rounded-xl object-cover shadow-sm" />
                      <div>
                        <h4 className="font-display font-bold text-xs dark:text-white">{p.name}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold">
                            {p.type}
                          </span>
                          <span className="text-[10px] text-neutral-500 font-mono">• {p.method}</span>
                        </div>
                        <p className="font-mono text-[11px] text-neutral-400 mt-0.5">{p.identifier}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        handleSelectPartner(p);
                        setActiveTab('send');
                      }}
                      className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-display font-bold shadow-sm transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'receive' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-neutral-50 dark:bg-neutral-800/40 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                {/* QR Canvas Display */}
                <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-white dark:bg-neutral-900 rounded-2xl shadow-md border border-neutral-200 dark:border-neutral-700">
                  <div className="p-3 bg-white rounded-xl shadow-xs">
                    <QRCodeCanvas
                      id="payment-qr-canvas"
                      value={JSON.stringify({
                        payee: currentUser.name,
                        username: currentUser.username,
                        method: qrMethod,
                        amount: qrAmount ? parseFloat(qrAmount) : 'open',
                        note: qrNote || 'ByTheX Pay',
                        accountId: qrMethod === 'mpesa' ? `BYTHE-${currentUser.id}` : bankAccounts[0]?.accountNumber
                      })}
                      size={180}
                      level="H"
                      includeMargin={true}
                    />
                  </div>
                  <div className="mt-3 text-center">
                    <span className="font-mono text-xs font-bold text-neutral-800 dark:text-neutral-200">
                      @{currentUser.username}
                    </span>
                    <p className="text-[10px] text-neutral-400 font-sans mt-0.5">
                      {qrAmount ? `$${parseFloat(qrAmount).toFixed(2)} requested` : 'Open Amount QR'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 mt-4 w-full">
                    <button
                      type="button"
                      onClick={downloadQRCodeImage}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download QR</span>
                    </button>
                    <button
                      type="button"
                      onClick={simulateIncomingPayment}
                      className="py-2.5 px-3 rounded-xl bg-neutral-900 dark:bg-neutral-800 hover:bg-neutral-800 text-white font-display font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Simulate someone scanning & paying this QR code"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Simulate Scan</span>
                    </button>
                  </div>
                </div>

                {/* QR Generator Controls */}
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <h3 className="font-display font-bold text-sm dark:text-white flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-emerald-600" />
                      <span>Interactive QR Code Generator</span>
                    </h3>
                    <p className="font-sans text-xs text-neutral-500 mt-0.5">
                      Customize payment details into your QR code. Anyone can scan this with their phone or app to pay you instantly.
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">Payment Rail</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setQrMethod('mpesa')}
                        className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          qrMethod === 'mpesa'
                            ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>M-Pesa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrMethod('bank')}
                        className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          qrMethod === 'bank'
                            ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        <Building2 className="w-3.5 h-3.5" />
                        <span>Bank Wire</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">Preset Amount ($ USD) — Optional</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 font-bold text-xs">$</span>
                      <input
                        type="number"
                        step="0.01"
                        value={qrAmount}
                        onChange={(e) => setQrAmount(e.target.value)}
                        placeholder="Leave blank for open amount"
                        className="w-full pl-7 pr-3 py-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">Payment Note / Reference</label>
                    <input
                      type="text"
                      value={qrNote}
                      onChange={(e) => setQrNote(e.target.value)}
                      placeholder="e.g., Invoice #1024 or Live Stream Support"
                      className="w-full px-3 py-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-sans dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/40 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-neutral-700 dark:text-neutral-200">
                    <Smartphone className="w-4 h-4 text-emerald-600" />
                    <span>M-Pesa Till / Paybill</span>
                  </div>
                  <p className="font-mono text-sm font-bold dark:text-white">Paybill: 522533 (Acc: BYTHE-{currentUser.id})</p>
                  <p className="font-sans text-[11px] text-neutral-500">Instant SMS notification & auto-credit to your balance.</p>
                </div>

                <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/40 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-neutral-700 dark:text-neutral-200">
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    <span>Primary Bank Wire</span>
                  </div>
                  <p className="font-mono text-xs font-bold dark:text-white">{bankAccounts[0]?.bankName || 'Equity Bank'}</p>
                  <p className="font-mono text-xs text-neutral-600 dark:text-neutral-300">Acc: {bankAccounts[0]?.accountNumber || '0123456789'}</p>
                  <p className="font-sans text-[11px] text-neutral-500">SWIFT: {bankAccounts[0]?.swiftCode || 'EQBLKENX'}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'banks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-sm dark:text-white">Linked Bank Accounts</h3>
                  <p className="font-sans text-xs text-neutral-500">Manage your payout and receiving bank details securely.</p>
                </div>
                {!showAddBank && (
                  <button
                    onClick={() => setShowAddBank(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs shadow-sm transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Bank Account</span>
                  </button>
                )}
              </div>

              {showAddBank && (
                <form onSubmit={handleAddBank} className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-bold text-xs dark:text-white flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                      Add New Bank Account Details
                    </h4>
                    <button type="button" onClick={() => setShowAddBank(false)} className="text-neutral-400 hover:text-neutral-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">Bank Name</label>
                      <input
                        type="text"
                        value={newBankName}
                        onChange={(e) => setNewBankName(e.target.value)}
                        placeholder="e.g. Equity Bank / Chase"
                        className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">Account Number</label>
                      <input
                        type="text"
                        value={newAccountNumber}
                        onChange={(e) => setNewAccountNumber(e.target.value)}
                        placeholder="0123456789"
                        className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">Account Holder Name</label>
                      <input
                        type="text"
                        value={newAccountHolder}
                        onChange={(e) => setNewAccountHolder(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[10px] uppercase text-neutral-500 font-semibold">SWIFT / Routing Code</label>
                      <input
                        type="text"
                        value={newSwiftCode}
                        onChange={(e) => setNewSwiftCode(e.target.value)}
                        placeholder="EQBLKENX"
                        className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddBank(false)}
                      className="px-4 py-2 rounded-lg text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-xs font-sans"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-display font-bold shadow-sm"
                    >
                      Save & Verify Account
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {bankAccounts.map((acc) => (
                  <div key={acc.id} className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-display font-bold text-xs dark:text-white">{acc.bankName}</h4>
                          {acc.isPrimary && (
                            <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold">
                              Primary
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-xs text-neutral-500 mt-0.5">Acc: {acc.accountNumber} • {acc.accountHolder}</p>
                        <p className="font-mono text-[10px] text-neutral-400">SWIFT: {acc.swiftCode}</p>
                      </div>
                    </div>
                    {bankAccounts.length > 1 && (
                      <button
                        onClick={() => handleDeleteBank(acc.id)}
                        className="p-2 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                        title="Remove Bank"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Transactions List */}
          <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-3">
            <h4 className="font-display font-bold text-xs text-neutral-500 uppercase tracking-wider">Recent Transactions & Receipts</h4>
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      tx.type === 'receive' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200'
                    }`}>
                      {tx.type === 'receive' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div>
                      <h5 className="font-sans font-bold text-xs dark:text-white">
                        {tx.type === 'receive' ? 'Received from' : 'Sent to'} {tx.recipientOrSender}
                      </h5>
                      <p className="font-sans text-[10px] text-neutral-400">{tx.method} • {tx.date} {tx.reference ? `• ${tx.reference}` : ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className={`font-mono font-bold text-xs ${
                        tx.type === 'receive' ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-900 dark:text-white'
                      }`}>
                        {tx.type === 'receive' ? '+' : '-'}${tx.amount.toFixed(2)}
                      </span>
                      <div className="text-[10px] text-emerald-600 font-semibold">{tx.status}</div>
                    </div>
                    <button
                      onClick={() => setViewingReceipt(tx)}
                      className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer"
                      title="View & Download Receipt"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Receipt View Modal */}
      <AnimatePresence>
        {viewingReceipt && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl overflow-hidden border border-emerald-500/30 text-neutral-900 dark:text-white"
            >
              {/* Colorful Gradient Header */}
              <div className="p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white flex items-center justify-between shadow-lg relative overflow-hidden">
                <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                <div className="flex items-center gap-3 relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
                    <CheckCircle2 className="w-7 h-7 text-emerald-200 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg">Official Bank Receipt</h3>
                    <p className="text-xs text-emerald-100 font-mono">{viewingReceipt.reference || viewingReceipt.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setViewingReceipt(null)}
                  className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors cursor-pointer relative z-10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="text-center py-5 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-neutral-800 dark:to-neutral-900 rounded-2xl border border-emerald-200 dark:border-neutral-700 shadow-inner">
                  <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">Total Amount Transferred</span>
                  <div className="font-display font-extrabold text-4xl text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600 mt-1">
                    ${viewingReceipt.amount.toFixed(2)} USD
                  </div>
                  <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-bold shadow-md">
                    ✓ Verified Secure Transfer
                  </span>
                </div>

                <div className="bg-neutral-50 dark:bg-neutral-800/40 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-700 space-y-3 font-sans text-xs">
                  <div className="flex justify-between py-1.5 border-b border-neutral-200 dark:border-neutral-700/60">
                    <span className="text-neutral-500 font-medium">Transaction Status</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {viewingReceipt.status}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-neutral-200 dark:border-neutral-700/60">
                    <span className="text-neutral-500 font-medium">Transfer Method</span>
                    <span className="font-bold dark:text-white">{viewingReceipt.method}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-neutral-200 dark:border-neutral-700/60">
                    <span className="text-neutral-500 font-medium">Sender</span>
                    <span className="font-bold dark:text-white">{currentUser.name}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-neutral-200 dark:border-neutral-700/60">
                    <span className="text-neutral-500 font-medium">Recipient / Partner</span>
                    <span className="font-bold dark:text-white">{viewingReceipt.recipientOrSender}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-neutral-500 font-medium">Timestamp</span>
                    <span className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300">{viewingReceipt.date}</span>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-neutral-100 dark:bg-neutral-800 border-t border-neutral-200 dark:border-neutral-700 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => downloadReceiptFile(viewingReceipt)}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-display font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Receipt (.txt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingReceipt(null)}
                  className="px-4 py-3 rounded-xl bg-neutral-200 dark:bg-neutral-700 hover:bg-neutral-300 dark:hover:bg-neutral-600 text-neutral-800 dark:text-white font-display font-bold text-xs transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
