'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Sparkles } from 'lucide-react';
import { Transaction } from '@/types/transaction';
import { TransactionListItem } from '@/components/transactions/TransactionListItem';
import { TransactionDetailsModal } from '@/components/transactions/TransactionDetailsModal';

interface RecentTransactionsListProps {
  transactions: Transaction[];
  isAmountHidden?: boolean;
  maxItems?: number;
  variant?: 'card' | 'compact';
}

export function RecentTransactionsList({
  transactions,
  isAmountHidden = false,
  maxItems = 3,
  variant = 'compact',
}: RecentTransactionsListProps) {
  const router = useRouter();
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  if (!transactions || transactions.length === 0) {
    return (
      <div className="w-full mt-2 bg-white dark:bg-[#1E293B] border border-neutral-200 dark:border-[#334155] rounded-2xl p-5 text-center">
        <div className="w-10 h-10 bg-[#DBEAFE] dark:bg-[#1E3A8A]/50 text-[#2563EB] dark:text-[#93C5FD] rounded-xl flex items-center justify-center mx-auto mb-2.5">
          <Sparkles className="w-5 h-5 stroke-[2.5]" />
        </div>
        <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
          Aucune opération récente
        </h3>
        <p className="text-xs font-medium text-neutral-600 dark:text-slate-300 mt-1 max-w-xs mx-auto leading-relaxed">
          Notez votre première entrée ou dépense ci-dessus pour démarrer votre suivi.
        </p>
      </div>
    );
  }

  const displayedTransactions = transactions.slice(0, maxItems);

  const handleDeleted = () => {
    setSelectedTransaction(null);
    router.refresh();
  };

  const handleUpdated = () => {
    setSelectedTransaction(null);
    router.refresh();
  };

  return (
    <section aria-label="Dernières opérations" className="w-full pt-1">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xs font-black uppercase tracking-wider text-neutral-600 dark:text-slate-400">
          Dernières opérations
        </h2>
        <Link
          href="/historique"
          className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline inline-flex items-center gap-0.5"
        >
          <span>Tout voir</span>
          <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
        </Link>
      </div>

      {variant === 'compact' ? (
        <div className="bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#475569] rounded-2xl shadow-[4px_4px_0px_0px_#111827] dark:shadow-[4px_4px_0px_0px_#000000] divide-y-2 divide-[#111827]/10 dark:divide-slate-700/80 overflow-hidden">
          {displayedTransactions.map((tx) => (
            <TransactionListItem
              key={tx.id}
              transaction={tx}
              variant="compact"
              isAmountHidden={isAmountHidden}
              onClick={(clickedTx) => setSelectedTransaction(clickedTx)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayedTransactions.map((tx) => (
            <TransactionListItem
              key={tx.id}
              transaction={tx}
              variant="card"
              isAmountHidden={isAmountHidden}
              onClick={(clickedTx) => setSelectedTransaction(clickedTx)}
            />
          ))}
        </div>
      )}

      {/* Modal unique de détail des opérations pour l'accueil */}
      <TransactionDetailsModal
        transaction={selectedTransaction}
        isOpen={Boolean(selectedTransaction)}
        onClose={() => setSelectedTransaction(null)}
        onDeleted={handleDeleted}
        onUpdated={handleUpdated}
      />
    </section>
  );
}
