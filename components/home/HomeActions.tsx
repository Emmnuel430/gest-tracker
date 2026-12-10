'use client';

import React, { useState } from 'react';
import Link, { useLinkStatus } from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Minus, ArrowRightLeft, Repeat } from 'lucide-react';
import { TransferModal } from '@/components/wallets/TransferModal';
import { useWallets } from '@/components/providers/ReferenceDataProvider';
import { cn } from '@/lib/utils';

interface HomeActionsProps {
  urgentRecurringCount?: number;
}

function ActionIconTile({
  label,
  icon: Icon,
  iconColorClass,
  badgeCount = 0,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColorClass: string;
  badgeCount?: number;
}) {
  const { pending } = useLinkStatus();

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      <div
        className={cn(
          'relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#475569] shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] flex items-center justify-center transition-all duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px] group-hover:shadow-[4px_4px_0px_0px_#111827] dark:group-hover:shadow-[4px_4px_0px_0px_#000000] group-active:translate-x-[2px] group-active:translate-y-[2px] group-active:shadow-none',
          pending && 'bg-[#FFE600] border-[#111827] translate-x-[2px] translate-y-[2px] shadow-none'
        )}
      >
        <Icon className={cn('w-5 h-5 sm:w-6 sm:h-6 stroke-[2.75]', pending ? 'text-[#111827]' : iconColorClass)} />
        {badgeCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-[#FFE600] border-2 border-[#111827] dark:border-[#0F172A]"
          />
        )}
      </div>
      <span className="text-[11px] sm:text-xs font-black text-[#111827] dark:text-slate-100 truncate max-w-full">
        {pending ? 'Ouverture...' : label}
      </span>
    </div>
  );
}

export function HomeActions({ urgentRecurringCount = 0 }: HomeActionsProps) {
  const router = useRouter();
  const { wallets, refreshWallets } = useWallets();
  const [isTransferModalOpen, setIsTransferModalOpen] = useState<boolean>(false);

  const handleTransferSuccess = async () => {
    await refreshWallets();
    router.refresh();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gt-refresh-reference-data'));
    }
  };

  return (
    <section aria-label="Actions rapides financières" className="w-full py-1">
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {/* 1. Entrée */}
        <Link
          href="/entrant"
          aria-label="Enregistrer un flux entrant ou revenu"
          className="group block outline-hidden focus-visible:rounded-2xl"
        >
          <ActionIconTile
            label="Entrée"
            icon={Plus}
            iconColorClass="text-[#16A34A] dark:text-[#4ADE80]"
          />
        </Link>

        {/* 2. Sortie */}
        <Link
          href="/sortant"
          aria-label="Enregistrer un flux sortant ou dépense"
          className="group block outline-hidden focus-visible:rounded-2xl"
        >
          <ActionIconTile
            label="Sortie"
            icon={Minus}
            iconColorClass="text-[#DC2626] dark:text-[#F87171]"
          />
        </Link>

        {/* 3. Virement (ouverture directe de TransferModal) */}
        <button
          type="button"
          onClick={() => setIsTransferModalOpen(true)}
          aria-label="Effectuer un virement interne entre portefeuilles"
          className="group block w-full outline-hidden cursor-pointer focus-visible:rounded-2xl"
        >
          <div className="flex flex-col items-center gap-1.5 select-none">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#475569] shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] flex items-center justify-center transition-all duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px] group-hover:shadow-[4px_4px_0px_0px_#111827] dark:group-hover:shadow-[4px_4px_0px_0px_#000000] group-active:translate-x-[2px] group-active:translate-y-[2px] group-active:shadow-none">
              <ArrowRightLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.75] text-[#2563EB] dark:text-[#60A5FA]" />
            </div>
            <span className="text-[11px] sm:text-xs font-black text-[#111827] dark:text-slate-100 truncate max-w-full">
              Virement
            </span>
          </div>
        </button>

        {/* 4. Récurrents */}
        <Link
          href="/recurrences"
          aria-label="Accéder aux paiements récurrents"
          className="group block outline-hidden focus-visible:rounded-2xl"
        >
          <ActionIconTile
            label="Récurrents"
            icon={Repeat}
            iconColorClass="text-[#D97706] dark:text-[#F59E0B]"
            badgeCount={urgentRecurringCount}
          />
        </Link>
      </div>

      {/* Modal Virement Interne */}
      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        wallets={wallets}
        onSuccess={handleTransferSuccess}
      />
    </section>
  );
}
