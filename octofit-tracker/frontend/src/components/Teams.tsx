import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type TeamRecord = { name: string; members?: unknown[] };

const loadTeams = () =>
  getJson<{ teams: TeamRecord[] }>('/api/teams').then(({ teams }) => teams);

export default function Teams() {
  return (
    <CapabilityCard<TeamRecord>
      title="Teams"
      description="Manage teams and members."
      loadItems={loadTeams}
      emptyText="No teams yet."
      renderItem={(team) => (
        <><strong>{team.name}</strong> · {team.members?.length ?? 0} members</>
      )}
    />
  );
}
