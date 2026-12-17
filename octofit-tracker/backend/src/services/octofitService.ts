import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function clientError(message: string, status = 400) {
  return Object.assign(new Error(message), { status });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw clientError('Activity details are required');
  }
  const body = input as Record<string, unknown>;
  if (typeof body.userId !== 'string' || !mongoose.isValidObjectId(body.userId)) {
    throw clientError('A valid userId is required');
  }
  if (typeof body.teamId !== 'string' || !mongoose.isValidObjectId(body.teamId)) {
    throw clientError('A valid teamId is required');
  }
  if (typeof body.type !== 'string' || !body.type.trim()) {
    throw clientError('An activity type is required');
  }
  if (typeof body.minutes !== 'number' || !Number.isFinite(body.minutes) || body.minutes <= 0) {
    throw clientError('Activity minutes must be a positive number');
  }
  let occurredAt = new Date();
  if (body.occurredAt !== undefined) {
    if (typeof body.occurredAt !== 'string' && typeof body.occurredAt !== 'number') {
      throw clientError('A valid occurredAt date is required');
    }
    occurredAt = new Date(body.occurredAt);
  }
  if (Number.isNaN(occurredAt.getTime())) {
    throw clientError('A valid occurredAt date is required');
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: body.userId }),
    Team.exists({ _id: body.teamId }),
  ]);
  if (!user || !team) throw clientError('The referenced user or team does not exist', 404);

  return Activity.create({
    user: body.userId,
    team: body.teamId,
    type: body.type.trim(),
    minutes: body.minutes,
    points: body.minutes,
    occurredAt,
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw clientError('Team details are required');
  }
  const body = input as Record<string, unknown>;
  if (typeof body.name !== 'string' || !body.name.trim()) {
    throw clientError('A team name is required');
  }
  if (typeof body.mascot !== 'string' || !body.mascot.trim()) {
    throw clientError('A team mascot is required');
  }
  const members = body.members ?? [];
  if (
    !Array.isArray(members) ||
    members.some((member) => typeof member !== 'string' || !mongoose.isValidObjectId(member))
  ) {
    throw clientError('Team members must be valid user IDs');
  }
  if (members.length > 0) {
    const existingMembers = await User.countDocuments({ _id: { $in: members } });
    if (existingMembers !== new Set(members).size) {
      throw clientError('One or more team members do not exist', 404);
    }
  }
  return Team.create({
    name: body.name.trim(),
    mascot: body.mascot.trim(),
    members,
  });
}

export async function getLeaderboard() {
  const teams = await Activity.aggregate<{ teamName: string; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    { $sort: { totalPoints: -1, _id: 1 } },
    {
      $lookup: {
        from: Team.collection.name,
        localField: '_id',
        foreignField: '_id',
        as: 'team',
      },
    },
    { $unwind: '$team' },
    { $project: { _id: 0, teamName: '$team.name', totalPoints: 1 } },
  ]);
  return teams.map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw clientError('User not found', 404);

  const activities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const focusByActivityType: Record<string, string> = {
    run: 'endurance',
    cycle: 'endurance',
    walk: 'endurance',
    strength: 'strength',
    yoga: 'mobility',
    stretching: 'mobility',
  };
  const priorities = [
    user.fitnessGoal,
    ...activities.map((activity) => focusByActivityType[activity.type.toLowerCase()] ?? activity.type.toLowerCase()),
  ].filter((focus, index, all) => all.indexOf(focus) === index);

  const workouts = await Workout.find({ focus: { $in: priorities } }).lean();
  workouts.sort((left, right) => priorities.indexOf(left.focus) - priorities.indexOf(right.focus));
  return workouts.map((workout) => {
    const activity = activities.find(({ type }) =>
      (focusByActivityType[type.toLowerCase()] ?? type.toLowerCase()) === workout.focus,
    );
    const reason = workout.focus === user.fitnessGoal
      ? `Recommended for your ${workout.focus} goal and activity pattern.`
      : `Recommended based on your recent ${activity?.type ?? workout.focus} activity.`;
    return { ...workout, reason };
  });
}

export { User };
