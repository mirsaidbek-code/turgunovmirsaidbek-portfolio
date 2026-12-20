const BOT_REGEX =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|headlesschrome|lighthouse|curl|wget|python-requests|axios|postman|uptimerobot|cron-job/i;

export function isBotUserAgent(userAgent?: string | null): boolean {
  if (!userAgent) return true;
  return BOT_REGEX.test(userAgent);
}
