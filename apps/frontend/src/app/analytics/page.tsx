import { VolumeChart } from '@/features/analytics/components/VolumeChart';

export default function AnalyticsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Analytics Dashboard</h1>

        <div className="grid grid-cols-1 gap-6">
          <VolumeChart />
        </div>
      </div>
    </main>
  );
}
