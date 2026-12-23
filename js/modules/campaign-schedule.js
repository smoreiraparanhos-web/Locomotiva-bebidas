/* Aprovada e dentro do prazo. `endsAt` conta até o fim do dia, no horário de Brasília. */
export function activeCampaigns(campaigns, now = new Date()) {
  return campaigns.filter(({ approved, startsAt, endsAt }) => approved === true
    && now >= new Date(`${startsAt}T00:00:00-03:00`)
    && now <= new Date(`${endsAt}T23:59:59-03:00`));
}
