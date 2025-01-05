import { SwapWidget } from '@/widgets/swap-widget';
import { Header } from '@/widgets/header';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <SwapWidget />
      </div>
    </main>
  );
}
