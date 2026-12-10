import React from 'react';

export default function VirementLoading() {
  return (
    <div
      className="max-w-xl mx-auto space-y-6 py-2 animate-pulse"
      aria-busy="true"
      aria-label="Chargement du formulaire de virement"
    >
      <div className="flex items-center justify-between">
        <div className="h-4 w-32 bg-neutral-200 dark:bg-slate-700 rounded" />
        <div className="h-6 w-28 bg-neutral-200 dark:bg-slate-700 rounded-md" />
      </div>
      <div className="bg-white dark:bg-[#1E293B] border-3 border-[#111827] dark:border-[#334155] rounded-2xl shadow-[6px_6px_0px_0px_#111827] dark:shadow-[6px_6px_0px_0px_#000000] p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <div className="h-7 w-48 bg-neutral-300 dark:bg-slate-600 rounded" />
          <div className="h-3.5 w-64 bg-neutral-200 dark:bg-slate-700 rounded" />
        </div>
        <div className="h-14 w-full bg-neutral-200 dark:bg-slate-700 rounded-xl" />
        <div className="grid grid-cols-2 gap-2">
          <div className="h-12 bg-neutral-200 dark:bg-slate-700 rounded-lg" />
          <div className="h-12 bg-neutral-200 dark:bg-slate-700 rounded-lg" />
        </div>
        <div className="h-12 w-full bg-neutral-200 dark:bg-slate-700 rounded-xl" />
        <div className="h-12 w-full bg-neutral-300 dark:bg-slate-600 rounded-xl" />
      </div>
    </div>
  );
}
