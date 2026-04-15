import { WalletGate } from '@/components/auth/WalletGate';

export default function PaperLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <WalletGate>{children}</WalletGate>;
}
