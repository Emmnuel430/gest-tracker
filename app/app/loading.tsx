import React from 'react';

export default function DashboardLoading() {
  return (
    <div
      className="w-full space-y-3.5 sm:space-y-4 max-w-xl mx-auto animate-pulse"
      aria-busy="true"
      aria-label="Chargement du tableau de bord"
    >
      {/* Zone 1 : Header utilitaire compact (~48px) */}
      <div className="flex items-center justify-between min-h-[48px]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-neutral-300 dark:bg-slate-700" />
          <div className="h-4 w-28 bg-neutral-200 dark:bg-slate-700 rounded" />
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-9 w-24 bg-neutral-200 dark:bg-slate-700 rounded-full" />
          <div className="w-10 h-10 bg-neutral-200 dark:bg-slate-700 rounded-full" />
          <div className="w-10 h-10 bg-neutral-200 dark:bg-slate-700 rounded-full" />
        </div>
      </div>

      {/* Zone 2 : Carte Hero unifiée (4-en-1) */}
      <div className="bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#334155] rounded-2xl p-4 sm:p-5 shadow-[4px_4px_0px_0px_#111827] dark:shadow-[4px_4px_0px_0px_#000000] space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-3.5 w-36 bg-neutral-200 dark:bg-slate-700 rounded" />
          <div className="h-3.5 w-16 bg-neutral-200 dark:bg-slate-700 rounded" />
        </div>
        <div className="flex items-baseline gap-2.5">
          <div className="h-9 w-44 bg-neutral-300 dark:bg-slate-600 rounded" />
          <div className="h-5 w-20 bg-neutral-200 dark:bg-slate-700 rounded-full" />
        </div>
        <div className="pt-3 border-t border-neutral-200 dark:border-slate-700/80 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="h-3 w-16 bg-neutral-200 dark:bg-slate-700 rounded" />
            <div className="h-5 w-24 bg-neutral-300 dark:bg-slate-600 rounded" />
          </div>
          <div className="space-y-1.5 border-l border-neutral-200 dark:border-slate-700/80 pl-3">
            <div className="h-3 w-16 bg-neutral-200 dark:bg-slate-700 rounded" />
            <div className="h-5 w-24 bg-neutral-300 dark:bg-slate-600 rounded" />
          </div>
        </div>
      </div>

      {/* Zone 3 : Rangée de 4 icônes d'actions rapides */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3 py-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-neutral-200 dark:bg-[#1E293B] border border-neutral-300 dark:border-[#334155]" />
            <div className="h-3 w-12 bg-neutral-200 dark:bg-slate-700 rounded" />
          </div>
        ))}
      </div>

      {/* Zone 4 : Slot contextuel compact */}
      <div className="h-16 bg-white dark:bg-[#1E293B] border border-neutral-200 dark:border-[#334155] rounded-2xl p-3.5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-neutral-200 dark:bg-slate-700 shrink-0" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3.5 w-40 bg-neutral-200 dark:bg-slate-700 rounded" />
          <div className="h-3 w-56 bg-neutral-100 dark:bg-slate-800 rounded" />
        </div>
      </div>

      {/* Zone 5 : Dernières opérations (3 lignes compactes) */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between">
          <div className="h-3.5 w-32 bg-neutral-200 dark:bg-slate-700 rounded" />
          <div className="h-3.5 w-16 bg-neutral-200 dark:bg-slate-700 rounded" />
        </div>
        <div className="bg-white dark:bg-[#1E293B] border border-neutral-200 dark:border-[#334155] rounded-2xl divide-y divide-neutral-200 dark:divide-slate-800">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-neutral-200 dark:bg-slate-700" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-24 bg-neutral-200 dark:bg-slate-700 rounded" />
                  <div className="h-3 w-28 bg-neutral-100 dark:bg-slate-800 rounded" />
                </div>
              </div>
              <div className="h-4 w-20 bg-neutral-200 dark:bg-slate-700 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
