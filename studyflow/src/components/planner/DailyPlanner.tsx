import TodoInput from './TodoInput';
import TodoList from './TodoList';
import CategoryManager from './CategoryManager';
import GoalInput from './GoalInput';

export default function DailyPlanner() {
  return (
    <section className="flex flex-col h-full">
      <GoalInput />
      <TodoInput />
      <div className="flex-1 overflow-y-auto">
        <TodoList />
      </div>
      <CategoryManager />
    </section>
  );
}
