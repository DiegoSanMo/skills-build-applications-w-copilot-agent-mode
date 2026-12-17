import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardRecord = { teamName: string; totalPoints: number; rank: number };

const loadLeaderboard = () =>
  getJson<{ leaderboard: LeaderboardRecord[] }>('/api/leaderboard').then(({ leaderboard }) => leaderboard);

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardRecord>
      title="Leaderboard"
      description="Compare team point totals."
      loadItems={loadLeaderboard}
      emptyText="No leaderboard scores yet."
      renderItem={(entry) => (
        <><strong>#{entry.rank} {entry.teamName}</strong> · {entry.totalPoints} points</>
      )}
    />
  );
}
