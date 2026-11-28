import "server-only";
import type { SettingsInput } from "@/lib/schemas/study";
import type { TimerConfig } from "@/lib/timer";
import { db } from "../db";

export const DEFAULT_SETTINGS = {
  workMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  workPeriodsBeforeLongBreak: 4,
  autoStartNext: false,
  countdownMinutes: 30,
  soundEnabled: true,
  dailyGoalMinutes: 120,
};

export type UserSettingsView = typeof DEFAULT_SETTINGS;

/** The user's settings, falling back to the defaults for anything not saved yet. */
export async function getSettings(userId: string): Promise<UserSettingsView> {
  const row = await db.userSettings.findUnique({ where: { userId } });
  if (!row) return { ...DEFAULT_SETTINGS };
  return {
    workMinutes: row.workMinutes,
    shortBreakMinutes: row.shortBreakMinutes,
    longBreakMinutes: row.longBreakMinutes,
    workPeriodsBeforeLongBreak: row.workPeriodsBeforeLongBreak,
    autoStartNext: row.autoStartNext,
    countdownMinutes: row.countdownMinutes,
    soundEnabled: row.soundEnabled,
    dailyGoalMinutes: row.dailyGoalMinutes,
  };
}

export async function updateSettings(userId: string, data: SettingsInput): Promise<UserSettingsView> {
  await db.userSettings.upsert({ where: { userId }, create: { userId, ...data }, update: data });
  return getSettings(userId);
}

export function timerConfigFrom(s: UserSettingsView, countdownMinutes?: number): TimerConfig {
  return {
    workSec: s.workMinutes * 60,
    shortSec: s.shortBreakMinutes * 60,
    longSec: s.longBreakMinutes * 60,
    longEvery: s.workPeriodsBeforeLongBreak,
    autoStart: s.autoStartNext,
    countdownSec: (countdownMinutes ?? s.countdownMinutes) * 60,
  };
}
