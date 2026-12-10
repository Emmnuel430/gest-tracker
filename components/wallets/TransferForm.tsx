'use client';

import React, { useState, useEffect, useTransition, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRightLeft,
  ArrowUpDown,
  Banknote,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  Percent,
  Plus,
  RotateCcw,
  AlertTriangle,
  Wallet,
} from 'lucide-react';
import { useWallets } from '@/components/providers/ReferenceDataProvider';
import { WalletItem, transferBetweenWalletsAction } from '@/actions/wallets';
import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { Button } from '@/components/ui/Button';
import { APP_CONFIG, formatCurrency, parseAmountInput } from '@/constants/config';
import { formatDateForInput, formatTimeForInput, combineDateAndTime } from '@/lib/dates';
import { computeTransferFee, formatTransferFeePreview, TransferFeeMode } from '@/lib/transfer-fees';
import { cn } from '@/lib/utils';

interface TransferFormProps {
  serverWallets?: WalletItem[];
  defaultSourceId?: string;
  returnHref?: '/app' | '/portefeuilles';
}

export function TransferForm({
  serverWallets = [],
  defaultSourceId,
  returnHref = '/app',
}: TransferFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { wallets: providerWallets, refreshWallets } = useWallets();

  const effectiveWallets = useMemo(
    () => (providerWallets.length > 0 ? providerWallets : serverWallets),
    [providerWallets, serverWallets]
  );

  useEffect(() => {
    if (providerWallets.length === 0) {
      refreshWallets();
    }
  }, [providerWallets.length, refreshWallets]);

  const initialSource = useMemo(() => {
    if (defaultSourceId && effectiveWallets.some((w) => w.id === defaultSourceId)) {
      return defaultSourceId;
    }
    return effectiveWallets.find((w) => w.isDefault)?.id || effectiveWallets[0]?.id || '';
  }, [defaultSourceId, effectiveWallets]);

  const [sourceId, setSourceId] = useState<string>(initialSource);
  const [targetId, setTargetId] = useState<string>(
    () => effectiveWallets.find((w) => w.id !== initialSource)?.id || ''
  );
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');

  // Frais de virement (optionnel)
  const [showFeeSection, setShowFeeSection] = useState<boolean>(false);
  const [hasFee, setHasFee] = useState<boolean>(false);
  const [feeMode, setFeeMode] = useState<TransferFeeMode>('AMOUNT');
  const [feeValueInput, setFeeValueInput] = useState<string>('');

  // Date & heure personnalisées (parité avec /entrant et /sortant)
  const [showCustomDate, setShowCustomDate] = useState<boolean>(false);
  const [customDate, setCustomDate] = useState<string>(() => formatDateForInput());
  const [customTime, setCustomTime] = useState<string>(() => formatTimeForInput());

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (effectiveWallets.length === 0) return;
    if (!sourceId || !effectiveWallets.some((w) => w.id === sourceId)) {
      setSourceId(initialSource);
    }
    if (!targetId || targetId === sourceId || !effectiveWallets.some((w) => w.id === targetId)) {
      const nextTarget = effectiveWallets.find((w) => w.id !== (sourceId || initialSource))?.id || '';
      setTargetId(nextTarget);
    }
  }, [effectiveWallets, initialSource, sourceId, targetId]);

  const sourceWallet = useMemo(
    () => effectiveWallets.find((w) => w.id === sourceId),
    [effectiveWallets, sourceId]
  );
  const targetWallet = useMemo(
    () => effectiveWallets.find((w) => w.id === targetId),
    [effectiveWallets, targetId]
  );

  const numericAmount = useMemo(() => parseAmountInput(amount), [amount]);
  const numericFeeValue = useMemo(() => {
    if (feeMode === 'AMOUNT') {
      return parseAmountInput(feeValueInput);
    }
    const parsed = parseFloat(feeValueInput.replace(',', '.'));
    return isNaN(parsed) ? 0 : parsed;
  }, [feeMode, feeValueInput]);

  const computedFee = useMemo(() => {
    if (!hasFee || isNaN(numericFeeValue) || numericFeeValue <= 0) return 0;
    return computeTransferFee({
      amount: numericAmount > 0 ? numericAmount : 0,
      mode: feeMode,
      value: numericFeeValue,
    });
  }, [hasFee, feeMode, numericFeeValue, numericAmount]);

  const handleSwapWallets = () => {
    if (!sourceId || !targetId) return;
    setSourceId(targetId);
    setTargetId(sourceId);
  };

  const handleSelectSource = (nextSourceId: string) => {
    setSourceId(nextSourceId);
    if (targetId === nextSourceId) {
      const alternate = effectiveWallets.find((w) => w.id !== nextSourceId)?.id || '';
      setTargetId(alternate);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!sourceId || !targetId) {
      setErrorMessage('Veuillez sélectionner les deux comptes concernés');
      return;
    }

    if (sourceId === targetId) {
      setErrorMessage('Le compte émetteur et le compte récepteur doivent être différents');
      return;
    }

    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMessage('Veuillez entrer un montant supérieur à 0 FCFA');
      return;
    }

    if (hasFee) {
      if (numericFeeValue < 0) {
        setErrorMessage('Les frais doivent être supérieurs ou égaux à 0');
        return;
      }
      if (feeMode === 'PERCENT' && numericFeeValue > 100) {
        setErrorMessage('Le pourcentage de frais ne peut pas dépasser 100 %');
        return;
      }
      if (computedFee > numericAmount) {
        setErrorMessage('Les frais ne peuvent pas dépasser le montant du transfert');
        return;
      }
    }

    startTransition(async () => {
      const finalDate =
        showCustomDate && customDate
          ? combineDateAndTime(customDate, customTime)
          : new Date();

      const res = await transferBetweenWalletsAction({
        sourceWalletId: sourceId,
        targetWalletId: targetId,
        amount: numericAmount,
        hasFee,
        feeMode: hasFee ? feeMode : 'AMOUNT',
        feeValue: hasFee ? numericFeeValue : 0,
        note: note.trim() || undefined,
        date: finalDate,
      });

      if (res.success) {
        setSuccessMessage(res.message || 'Virement effectué avec succès !');
        await refreshWallets();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('gt-refresh-reference-data'));
        }
        setTimeout(() => {
          router.push(returnHref);
          router.refresh();
        }, 450);
      } else {
        setErrorMessage(res.error);
      }
    });
  };

  const backLabel = returnHref === '/portefeuilles' ? 'Portefeuilles' : 'Tableau de bord';

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* En-tête retour & badge de flux */}
      <div className="flex items-center justify-between">
        <Link
          href={returnHref}
          className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-[#111827] dark:text-[#F8FAFC] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 stroke-3" />
          <span>{backLabel}</span>
        </Link>
        <span className="text-[11px] font-black uppercase px-2.5 py-1 border-2 border-[#111827] dark:border-[#334155] rounded-md shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] bg-[#DBEAFE] text-[#1D4ED8] dark:bg-[#1E3A8A] dark:text-[#93C5FD]">
          Virement interne
        </span>
      </div>

      <div className="bg-white dark:bg-[#1E293B] border-3 border-[#111827] dark:border-[#334155] rounded-2xl shadow-[6px_6px_0px_0px_#111827] dark:shadow-[6px_6px_0px_0px_#000000] p-5 sm:p-7">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#111827] dark:text-[#F8FAFC]">
            Nouveau Virement
          </h1>
          <p className="text-xs font-bold text-neutral-600 dark:text-neutral-400 mt-1">
            Déplacez des fonds entre deux portefeuilles sans impacter vos revenus ni vos dépenses.
          </p>
        </div>

        {effectiveWallets.length < 2 ? (
          <div className="space-y-4">
            <div className="p-4 bg-[#FEF3C7] dark:bg-[#78350F]/30 border-2 border-[#111827] dark:border-[#F59E0B] rounded-xl text-xs font-bold text-[#92400E] dark:text-[#FDE68A] flex items-start gap-2.5">
              <Wallet className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <span>
                Un virement interne nécessite au moins 2 comptes actifs. Vous disposez actuellement de{' '}
                {effectiveWallets.length} compte{effectiveWallets.length === 0 ? '' : ' actif'}.
              </span>
            </div>
            <Link href="/portefeuilles" className="block">
              <Button type="button" variant="primary" size="lg" fullWidth className="text-sm uppercase">
                <Plus className="w-4 h-4 mr-1.5 stroke-3" />
                Ajouter un portefeuille
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Montant à transférer */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-[#111827] dark:text-[#F8FAFC] mb-2">
                Montant crédité ({APP_CONFIG.currency}) *
              </label>
              <CurrencyInput
                value={amount}
                onChange={setAmount}
                placeholder="0"
                autoFocus
                className="text-2xl sm:text-3xl font-black py-3 sm:py-4 border-3"
              />
            </div>

            {/* Compte émetteur (Débit) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-black uppercase tracking-wider text-[#111827] dark:text-[#F8FAFC]">
                  Compte débité (source) *
                </label>
                <Link
                  href="/portefeuilles"
                  className="text-[11px] font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                >
                  Gérer
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {effectiveWallets.map((w) => {
                  const isSelected = sourceId === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => handleSelectSource(w.id)}
                      className={cn(
                        'px-3 py-2 rounded-xl text-left border-2 border-[#111827] dark:border-[#334155] transition-all cursor-pointer select-none',
                        isSelected
                          ? 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] -translate-y-0.5 ring-2 ring-[#2563EB]'
                          : 'bg-white dark:bg-[#131C31] hover:bg-neutral-50 dark:hover:bg-[#1E293B] shadow-[1px_1px_0px_0px_#111827] dark:shadow-[1px_1px_0px_0px_#000000]'
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#111827]"
                            style={{ backgroundColor: w.color }}
                          />
                          <span className="text-xs font-black uppercase truncate text-[#111827] dark:text-white">
                            {w.name}
                          </span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-3 text-[#2563EB] shrink-0" />}
                      </div>
                      <p className="text-[10px] font-bold text-neutral-500 dark:text-slate-400 mt-0.5 tabular-nums truncate">
                        {formatCurrency(w.currentBalance)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bouton d'inversion rapide Source <-> Cible */}
            <div className="flex justify-center -my-1">
              <button
                type="button"
                onClick={handleSwapWallets}
                aria-label="Inverser le compte source et le compte cible"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-[#0F172A] border-2 border-[#111827] dark:border-[#475569] shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none text-[11px] font-black uppercase text-[#111827] dark:text-[#F8FAFC] hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A] transition-all cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5 stroke-[2.5] text-[#2563EB] dark:text-[#60A5FA]" />
                <span>Inverser</span>
              </button>
            </div>

            {/* Compte récepteur (Crédit) */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-[#111827] dark:text-[#F8FAFC] mb-2">
                Compte crédité (destination) *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {effectiveWallets.map((w) => {
                  const isDisabled = w.id === sourceId;
                  const isSelected = targetId === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => setTargetId(w.id)}
                      className={cn(
                        'px-3 py-2 rounded-xl text-left border-2 border-[#111827] dark:border-[#334155] transition-all select-none',
                        isDisabled
                          ? 'opacity-40 cursor-not-allowed bg-neutral-100 dark:bg-[#0F172A]'
                          : isSelected
                          ? 'bg-[#F0FDF4] dark:bg-[#064E3B]/50 shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] -translate-y-0.5 ring-2 ring-[#16A34A] cursor-pointer'
                          : 'bg-white dark:bg-[#131C31] hover:bg-neutral-50 dark:hover:bg-[#1E293B] shadow-[1px_1px_0px_0px_#111827] dark:shadow-[1px_1px_0px_0px_#000000] cursor-pointer'
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#111827]"
                            style={{ backgroundColor: w.color }}
                          />
                          <span className="text-xs font-black uppercase truncate text-[#111827] dark:text-white">
                            {w.name}
                          </span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-3 text-[#16A34A] shrink-0" />}
                      </div>
                      <p className="text-[10px] font-bold text-neutral-500 dark:text-slate-400 mt-0.5 tabular-nums truncate">
                        {isDisabled ? 'Compte source' : formatCurrency(w.currentBalance)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section Frais de virement (optionnel) */}
            <div className="border-2 border-[#111827] dark:border-[#334155] rounded-xl bg-neutral-50 dark:bg-[#0F172A] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowFeeSection(!showFeeSection)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-black uppercase text-[#111827] dark:text-[#F8FAFC] cursor-pointer hover:bg-neutral-100 dark:hover:bg-[#131C31] transition-all"
              >
                <span className="flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FFE600] shrink-0" />
                  Frais de virement (optionnel)
                  {hasFee && computedFee > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-[#FFE600] text-[#111827] border border-[#111827] rounded-md font-black tabular-nums">
                      +{formatCurrency(computedFee)}
                    </span>
                  )}
                </span>
                {showFeeSection ? (
                  <ChevronUp className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                )}
              </button>

              {showFeeSection && (
                <div className="p-3.5 pt-2 space-y-3 border-t-2 border-neutral-200 dark:border-[#334155]">
                  <div className="flex items-center justify-between">
                    <label htmlFor="virement-fee-toggle" className="text-xs font-bold text-[#111827] dark:text-[#F8FAFC] cursor-pointer">
                      Ce virement comporte des frais
                    </label>
                    <input
                      id="virement-fee-toggle"
                      type="checkbox"
                      checked={hasFee}
                      onChange={(e) => setHasFee(e.target.checked)}
                      className="w-4 h-4 accent-[#2563EB] rounded cursor-pointer"
                    />
                  </div>

                  {hasFee && (
                    <div className="space-y-3 pt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setFeeMode('AMOUNT')}
                          className={cn(
                            'py-1.5 px-2 text-xs font-black uppercase rounded-lg border-2 flex items-center justify-center gap-1 cursor-pointer transition-all',
                            feeMode === 'AMOUNT'
                              ? 'bg-[#111827] dark:bg-[#2563EB] text-white border-[#111827] dark:border-white shadow-[2px_2px_0px_0px_#111827]'
                              : 'bg-white dark:bg-[#1E293B] text-neutral-600 dark:text-neutral-400 border-neutral-300 dark:border-neutral-700'
                          )}
                        >
                          <Banknote className="w-3.5 h-3.5" />
                          Montant (FCFA)
                        </button>
                        <button
                          type="button"
                          onClick={() => setFeeMode('PERCENT')}
                          className={cn(
                            'py-1.5 px-2 text-xs font-black uppercase rounded-lg border-2 flex items-center justify-center gap-1 cursor-pointer transition-all',
                            feeMode === 'PERCENT'
                              ? 'bg-[#111827] dark:bg-[#2563EB] text-white border-[#111827] dark:border-white shadow-[2px_2px_0px_0px_#111827]'
                              : 'bg-white dark:bg-[#1E293B] text-neutral-600 dark:text-neutral-400 border-neutral-300 dark:border-neutral-700'
                          )}
                        >
                          <Percent className="w-3.5 h-3.5" />
                          Pourcentage (%)
                        </button>
                      </div>

                      <div>
                        <label className="block text-[11px] font-black uppercase text-neutral-600 dark:text-neutral-400 mb-1">
                          {feeMode === 'AMOUNT' ? 'Montant des frais (FCFA)' : 'Taux des frais (%)'}
                        </label>
                        {feeMode === 'AMOUNT' ? (
                          <CurrencyInput
                            value={feeValueInput}
                            onChange={setFeeValueInput}
                            placeholder="Ex: 100"
                          />
                        ) : (
                          <div className="relative">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              max="100"
                              value={feeValueInput}
                              onChange={(e) => setFeeValueInput(e.target.value)}
                              placeholder="Ex: 1 ou 1.5"
                              className="w-full px-3 py-2 pr-8 text-xs font-bold border-2 border-[#111827] dark:border-[#334155] rounded-xl bg-white dark:bg-[#0F172A] text-[#111827] dark:text-[#F8FAFC]"
                            />
                            <span className="absolute right-3 top-2.5 text-xs font-black text-neutral-400">
                              %
                            </span>
                          </div>
                        )}
                      </div>

                      {numericAmount > 0 && (
                        <div className="p-2.5 bg-[#FFFBEB] dark:bg-[#2C2108] border-2 border-[#F59E0B] rounded-xl text-xs font-bold text-[#111827] dark:text-[#F8FAFC]">
                          {formatTransferFeePreview({
                            amount: numericAmount,
                            fee: computedFee,
                            sourceName: sourceWallet?.name || 'Compte source',
                            targetName: targetWallet?.name || 'Compte cible',
                            mode: feeMode,
                            percentValue: feeMode === 'PERCENT' ? numericFeeValue : undefined,
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Motif optionnel */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-[#111827] dark:text-[#F8FAFC] mb-1.5">
                Motif du virement (optionnel)
              </label>
              <input
                type="text"
                placeholder="Ex: Retrait Wave vers Espèces, alimentation épargne..."
                value={note}
                maxLength={250}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-white dark:bg-[#131C31] border-2 border-[#111827] dark:border-[#334155] rounded-lg px-3 py-2 text-sm font-medium text-[#111827] dark:text-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] focus:outline-none focus:bg-[#EFF6FF] dark:focus:bg-[#1E293B]"
              />
            </div>

            {/* Date & Heure : instantanée par défaut ou rétroactive (parité /entrant & /sortant) */}
            <div className="pt-0.5">
              {!showCustomDate ? (
                <div className="flex items-center justify-between p-3 bg-[#F8FAFC] dark:bg-[#131C31] border-2 border-dashed border-[#111827]/40 dark:border-[#334155] rounded-xl">
                  <div className="flex items-center gap-2 text-xs font-bold text-neutral-600 dark:text-neutral-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] shadow-[1px_1px_0px_0px_#111827]" />
                    <span>
                      Date : <strong className="font-black text-[#111827] dark:text-[#F8FAFC]">Instantanée (maintenant)</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCustomDate(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer select-none"
                  >
                    <Calendar className="w-3.5 h-3.5 stroke-2.5" />
                    <span>Modifier la date / heure</span>
                  </button>
                </div>
              ) : (
                <div className="p-3.5 bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#334155] rounded-xl shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] space-y-3">
                  <div className="flex items-center justify-between border-b border-neutral-200 dark:border-[#334155] pb-2">
                    <span className="text-xs font-black uppercase text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] stroke-2.5" />
                      Date & Heure personnalisées
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCustomDate(false)}
                      className="text-[11px] font-bold text-[#DC2626] hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Revenir à maintenant</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-black uppercase text-neutral-600 dark:text-neutral-300 mb-1">
                        Date précise *
                      </label>
                      <input
                        type="date"
                        value={customDate}
                        onChange={(e) => setCustomDate(e.target.value)}
                        required
                        className="w-full bg-[#EFF6FF] dark:bg-[#131C31] border-2 border-[#111827] dark:border-[#334155] rounded-lg px-3 py-2 text-xs font-bold text-[#111827] dark:text-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-black uppercase text-neutral-600 dark:text-neutral-300 mb-1">
                        Heure (optionnel)
                      </label>
                      <input
                        type="time"
                        value={customTime}
                        onChange={(e) => setCustomTime(e.target.value)}
                        className="w-full bg-[#EFF6FF] dark:bg-[#131C31] border-2 border-[#111827] dark:border-[#334155] rounded-lg px-3 py-2 text-xs font-bold text-[#111827] dark:text-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Rappel neutralité financière */}
            <div className="p-3 bg-neutral-100 dark:bg-[#0F172A] border-2 border-dashed border-neutral-300 dark:border-[#334155] rounded-xl text-xs font-medium text-neutral-600 dark:text-neutral-400 flex items-start gap-2">
              <Info className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0 mt-0.5" />
              <span>
                {hasFee && computedFee > 0 ? (
                  <>
                    Le virement de <strong>{formatCurrency(numericAmount)}</strong> est neutre, mais les frais de{' '}
                    <strong>{formatCurrency(computedFee)}</strong> seront enregistrés en dépense sur{' '}
                    {sourceWallet?.name || 'le compte source'}.
                  </>
                ) : (
                  <>
                    Ce mouvement est un <strong>virement interne</strong> : il n&apos;impacte ni vos revenus ni vos dépenses. Votre solde total reste inchangé.
                  </>
                )}
              </span>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3 bg-[#FEF2F2] dark:bg-[#2C0B0E] border-2 border-[#111827] dark:border-[#334155] rounded-lg shadow-[2px_2px_0px_0px_#111827] text-xs font-bold text-[#DC2626] flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3 bg-[#F0FDF4] dark:bg-[#062413] border-2 border-[#111827] dark:border-[#334155] rounded-lg shadow-[2px_2px_0px_0px_#111827] text-xs font-black text-[#16A34A] flex items-center gap-2">
                <Check className="w-4 h-4 stroke-3" />
                <span>{successMessage}</span>
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              fullWidth
              variant="primary"
              disabled={isPending}
              className="text-base py-4 inline-flex items-center justify-center gap-2"
            >
              <ArrowRightLeft className="w-4 h-4 stroke-[2.75]" />
              <span>{isPending ? 'Transfert en cours...' : 'Effectuer ce virement'}</span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
