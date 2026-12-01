export type RecruitmentDiscordEvent =
  | "application_submitted"
  | "interview_scheduled"
  | "interview_completed"
  | "awaiting_final_decision"
  | "application_accepted"
  | "application_rejected";

// Shared with lib/devDiagnostics.ts so the Dev Dashboard probes exactly the
// URL notifications are sent to.
export function discordBotBaseUrl(): string {
  return (process.env.DISCORD_BOT_WEBHOOK_URL ?? process.env.DISCORD_BOT_BASE_URL ?? "http://localhost:30121").replace(/\/$/, "");
}

export function discordBotSecret(): string {
  return process.env.DISCORD_BOT_WEBHOOK_SECRET ?? process.env.FXSERVER_LOG_SECRET ?? "";
}

export async function emitRecruitmentBotEvent(
  event: RecruitmentDiscordEvent,
  payload: Record<string, string | number | boolean | null | undefined>,
): Promise<void> {
  const baseUrl = discordBotBaseUrl();
  const secret = discordBotSecret();

  if (!secret) {
    return;
  }

  try {
    const response = await fetch(`${baseUrl}/recruitment/${event}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-sfos-log-secret": secret,
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      console.warn(`[samrp-web] Discord bot rejected ${event} notification: HTTP ${response.status}`);
    }
  } catch (err) {
    console.warn(`[samrp-web] failed to notify Discord bot for ${event}:`, err);
  }
}
