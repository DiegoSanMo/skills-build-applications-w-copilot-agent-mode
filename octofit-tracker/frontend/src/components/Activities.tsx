import { CapabilityCard } from './CapabilityCard.js';

type ActivityRecord = { type: string; minutes: number; points: number };

export default function Activities() {
  return (
    <CapabilityCard<ActivityRecord>
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      dataKey="activities"
      emptyText="No activities yet."
      renderItem={(activity) => (
        <><strong>{activity.type}</strong> · {activity.minutes} minutes · {activity.points} points</>
      )}
    />
  );
}
