import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

const loadWorkouts = () =>
  getJson<{ suggestions: WorkoutSuggestion[] }>(
    `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`,
  ).then(({ suggestions }) => suggestions);

export default function Workouts() {
  return (
    <CapabilityCard<WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loadItems={loadWorkouts}
      emptyText="No workout suggestions available."
      renderItem={(workout) => (
        <>
          <strong>{workout.title}</strong>
          {workout.focus && <> · {workout.focus}</>}
          {workout.minutes !== undefined && <> · {workout.minutes} minutes</>}
          {workout.difficulty && <> · {workout.difficulty}</>}
          {workout.reason && <p className="mb-0">{workout.reason}</p>}
        </>
      )}
    />
  );
}
