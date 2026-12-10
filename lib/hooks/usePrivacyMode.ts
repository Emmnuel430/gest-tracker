'use client';

import { useState, useEffect, useCallback } from 'react';

export const PRIVACY_STORAGE_KEY = 'gt_privacy_hide_amounts';
export const MASKED_AMOUNT_PLACEHOLDER = '•••••• FCFA';
export const MASKED_COMPACT_PLACEHOLDER = '•••• F';

/**
 * Masque un montant formaté lorsque le mode confidentialité est actif.
 */
export function maskAmount(
  formattedAmount: string,
  isHidden: boolean,
  compact: boolean = false
): string {
  if (!isHidden) {
    return formattedAmount;
  }
  return compact ? MASKED_COMPACT_PLACEHOLDER : MASKED_AMOUNT_PLACEHOLDER;
}

/**
 * Hook client gérant le mode confidentialité ("œil" du tableau de bord).
 * Persiste le choix localement par appareil sans provoquer de décalage d'hydratation SSR.
 */
export function usePrivacyMode() {
  const [isHidden, setIsHidden] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(PRIVACY_STORAGE_KEY);
      if (saved === 'true') {
        setIsHidden(true);
      }
    } catch {
      // Ignore les erreurs d'accès localStorage en navigation privée stricte
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === PRIVACY_STORAGE_KEY) {
        setIsHidden(event.newValue === 'true');
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setHidden = useCallback((nextValue: boolean) => {
    setIsHidden(nextValue);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(PRIVACY_STORAGE_KEY, String(nextValue));
      } catch {
        // Ignore si stockage indisponible
      }
    }
  }, []);

  const togglePrivacy = useCallback(() => {
    setIsHidden((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(PRIVACY_STORAGE_KEY, String(next));
        } catch {
          // Ignore si stockage indisponible
        }
      }
      return next;
    });
  }, []);

  return {
    isHidden,
    togglePrivacy,
    setHidden,
  };
}
