import { STORE } from '../../data/store.js';

/* "20:00" vira "20h"; "20:30" vira "20h30"; sem hora, fica só o dia. */
export function whenText(day, time) {
  const [hours, minutes] = time.split(':');
  if (!minutes) return day;
  return `${day}, ${Number(hours)}h${minutes === '00' ? '' : minutes}`;
}

export function inviteText(name, when) {
  const { street, city } = STORE.address;
  const route = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${street}, ${city} - RS`)}`;
  return `${name} na Locomotiva. ${when}. ${street}, ${city}. Rota: ${route}`;
}
