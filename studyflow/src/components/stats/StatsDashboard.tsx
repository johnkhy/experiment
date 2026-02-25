import DailySummary from './DailySummary';
import CategoryChart from './CategoryChart';
import WeeklyChart from './WeeklyChart';
import AIFeedbackCard from './AIFeedbackCard';

export default function StatsDashboard() {
  return (
    <section className="flex flex-col gap-6">
      <AIFeedbackCard />
      <DailySummary />
      <WeeklyChart />
      <CategoryChart />
    </section>
  );
}
