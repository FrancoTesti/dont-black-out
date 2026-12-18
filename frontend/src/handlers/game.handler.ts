import type { Locale } from '@/i18n/types';
import {
  boardCombi,
  buyTicket,
  choosePlan,
  createRun,
  exitCombi,
  getRun,
  getRunSummary,
  goToClub,
  moveZone,
  performAction,
  pickupId,
  resolveEventChoice,
  shareDrink,
  talkToNpc,
  type ActionOptions,
} from '@/services/game.service';
import type {
  BusChoice,
  GameZone,
  NpcDialogueView,
  NpcSubtopic,
  NpcTopic,
  RunSummary,
  RunView,
  SelectableNightPlan,
} from '@/types/api';

const GUEST_TOKEN_PREFIX = 'dbo.guestToken.';

function saveGuestToken(runId: number, token: string): void {
  if (typeof window !== 'undefined') {
    window.sessionStorage.setItem(`${GUEST_TOKEN_PREFIX}${runId}`, token);
  }
}

function readGuestToken(runId: number): string | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.sessionStorage.getItem(`${GUEST_TOKEN_PREFIX}${runId}`) ?? undefined;
}

export async function handleStartRun(archetypeCode: string, locale: Locale): Promise<RunView> {
  const { run, guestToken } = await createRun(archetypeCode, locale);
  if (guestToken) {
    saveGuestToken(run.id, guestToken);
  }
  return run;
}

export async function handleLoadRun(runId: number, locale: Locale): Promise<RunView> {
  const { run } = await getRun(runId, locale, readGuestToken(runId));
  return run;
}

export async function handleMoveZone(
  runId: number,
  zone: GameZone,
  locale: Locale,
): Promise<RunView> {
  const { run } = await moveZone(runId, zone, locale, readGuestToken(runId));
  return run;
}

export async function handleChoosePlan(
  runId: number,
  plan: SelectableNightPlan,
  locale: Locale,
): Promise<RunView> {
  const { run } = await choosePlan(runId, plan, locale, readGuestToken(runId));
  return run;
}

export async function handleTalkToNpc(
  runId: number,
  npcId: string,
  topic: NpcTopic,
  locale: Locale,
  subtopic?: NpcSubtopic,
): Promise<{ run: RunView; dialogue: NpcDialogueView }> {
  return talkToNpc(runId, npcId, topic, locale, readGuestToken(runId), subtopic);
}

export async function handlePickupId(runId: number, locale: Locale): Promise<RunView> {
  const { run } = await pickupId(runId, locale, readGuestToken(runId));
  return run;
}

export async function handleBuyTicket(runId: number, locale: Locale): Promise<RunView> {
  const { run } = await buyTicket(runId, locale, readGuestToken(runId));
  return run;
}

export async function handleBoardCombi(runId: number, locale: Locale): Promise<RunView> {
  const { run } = await boardCombi(runId, locale, readGuestToken(runId));
  return run;
}

export async function handleExitCombi(runId: number, locale: Locale): Promise<RunView> {
  const { run } = await exitCombi(runId, locale, readGuestToken(runId));
  return run;
}

export async function handleShareDrink(
  runId: number,
  npcId: string,
  drinkCode: string,
  locale: Locale,
): Promise<{ run: RunView; reply: string; affinityAfter: number; becameFriends: boolean }> {
  return shareDrink(runId, npcId, drinkCode, locale, readGuestToken(runId));
}

export async function handleGoToClub(
  runId: number,
  locale: Locale,
  busChoice?: BusChoice,
): Promise<RunView> {
  const { run } = await goToClub(runId, locale, readGuestToken(runId), busChoice);
  return run;
}

export async function handlePerformAction(
  runId: number,
  consumableCode: string,
  locale: Locale,
  options?: ActionOptions,
): Promise<RunView> {
  const { run } = await performAction(
    runId,
    consumableCode,
    locale,
    readGuestToken(runId),
    options,
  );
  return run;
}

export async function handleResolveEventChoice(
  runId: number,
  choiceCode: string,
  locale: Locale,
): Promise<RunView> {
  const { run } = await resolveEventChoice(runId, choiceCode, locale, readGuestToken(runId));
  return run;
}

export async function handleLoadSummary(runId: number, locale: Locale): Promise<RunSummary> {
  return getRunSummary(runId, locale, readGuestToken(runId));
}
