import { CapabilityCard } from './CapabilityCard.js';

type TeamRecord = { name: string; members?: unknown[] };

export default function Teams() {
  return (
    <CapabilityCard<TeamRecord>
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      dataKey="teams"
      emptyText="No teams yet."
      renderItem={(team) => (
        <><strong>{team.name}</strong> · {team.members?.length ?? 0} members</>
      )}
    />
  );
}
