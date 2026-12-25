/* Aberto ou fechado, no horário de Eldorado do Sul (UTC−3, sem horário de verão),
   mesmo que o celular esteja em outro fuso. */
const MINUTE = 60_000;
const DAY = 24 * 60;
/* Feriados nacionais de data fixa (mês-dia): a loja pode mudar o horário. */
const HOLIDAYS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];

const minutes = (clock) => { const [hour, minute] = clock.split(':').map(Number); return hour * 60 + minute; };
const hourText = (clock) => {
  const [hour, minute] = clock.split(':').map(Number);
  if (hour === 0 && minute === 0) return 'meia-noite';
  return `${hour}h${minute ? String(minute).padStart(2, '0') : ''}`;
};
const withArticle = (clock, preposition) => {
  const text = hourText(clock);
  const single = text === 'meia-noite' || text.startsWith('1h');
  return { at: `${single ? 'à' : 'às'} ${text}`, until: `até ${single ? 'a' : 'as'} ${text}` }[preposition];
};

/* `hours[0]` é domingo. Quem fecha "antes" de abrir fecha na madrugada do dia seguinte. */
export function openingStatus(hours, now = new Date()) {
  const local = new Date(now.getTime() - 180 * MINUTE);
  const today = local.getUTCDay();
  const minute = local.getUTCHours() * 60 + local.getUTCMinutes();
  const session = (day) => {
    const opens = minutes(hours[day].opens);
    const closes = minutes(hours[day].closes);
    return { opens, closes: closes <= opens ? closes + DAY : closes };
  };
  const yesterday = (today + 6) % 7;
  const holiday = HOLIDAYS.includes(local.toISOString().slice(5, 10));

  if (minute + DAY < session(yesterday).closes) return { open: true, day: yesterday, holiday, detail: withArticle(hours[yesterday].closes, 'until') };
  const { opens, closes } = session(today);
  if (minute >= opens && minute < closes) return { open: true, day: today, holiday, detail: withArticle(hours[today].closes, 'until') };
  if (minute < opens) return { open: false, day: today, holiday, detail: `abre hoje ${withArticle(hours[today].opens, 'at')}` };
  const tomorrow = (today + 1) % 7;
  return { open: false, day: today, holiday, detail: `abre amanhã ${withArticle(hours[tomorrow].opens, 'at')}` };
}
