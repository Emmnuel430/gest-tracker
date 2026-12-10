import { Metadata } from 'next';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { requireOnboarding } from '@/lib/onboarding';
import { getCategoriesAction } from '@/actions/categories';
import { getWalletsAction } from '@/actions/wallets';

export const metadata: Metadata = {
  title: 'Nouveau Revenu | GEST TRACKER',
  description: 'Enregistrez rapidement une entrée de fonds ou un revenu en FCFA.',
};

export default async function EntrantPage() {
  await requireOnboarding();

  const [categoriesRes, walletsRes] = await Promise.all([
    getCategoriesAction('INCOME'),
    getWalletsAction(),
  ]);

  return (
    <div className="py-2">
      <TransactionForm
        type="INCOME"
        serverCategories={categoriesRes.success && categoriesRes.data ? categoriesRes.data : []}
        serverWallets={walletsRes.success && walletsRes.data ? walletsRes.data : []}
      />
    </div>
  );
}
