import { Metadata } from 'next';
import { requireOnboarding } from '@/lib/onboarding';
import { getWalletsAction } from '@/actions/wallets';
import { TransferForm } from '@/components/wallets/TransferForm';

export const metadata: Metadata = {
  title: 'Virement interne | GEST TRACKER',
  description: 'Transférez des fonds entre vos portefeuilles avec gestion optionnelle des frais et date personnalisée.',
};

export const dynamic = 'force-dynamic';

interface VirementPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function VirementPage({ searchParams }: VirementPageProps) {
  await requireOnboarding();

  const [walletsRes, resolvedParams] = await Promise.all([
    getWalletsAction(),
    searchParams,
  ]);

  const rawFrom = typeof resolvedParams.from === 'string' ? resolvedParams.from : undefined;
  const rawReturnTo = typeof resolvedParams.returnTo === 'string' ? resolvedParams.returnTo : undefined;
  const returnHref = rawReturnTo === '/portefeuilles' ? '/portefeuilles' : '/app';

  return (
    <div className="py-2">
      <TransferForm
        serverWallets={walletsRes.success && walletsRes.data ? walletsRes.data : []}
        defaultSourceId={rawFrom}
        returnHref={returnHref}
      />
    </div>
  );
}
