import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardRecord = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardRecord>
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      dataKey="leaderboard"
      emptyText="No leaderboard scores yet."
      renderItem={(entry) => (
        <><strong>#{entry.rank} {entry.teamName}</strong> · {entry.totalPoints} points</>
      )}
    />
  );
}
