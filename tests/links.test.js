import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STORE } from '../data/store.js';
import { activeCampaigns } from '../js/modules/campaign-schedule.js';
import { inviteText, whenText } from '../js/modules/crew-invite-text.js';
import { listMessage } from '../js/modules/drink-list-text.js';
import { openingStatus } from '../js/modules/opening-status.js';
import { follow, loadOrder, nearestLoaded, sceneProgress } from '../js/modules/pour-frames.js';
import { matches } from '../js/modules/search-text.js';
import { shareLink, whatsappLink } from '../js/services/whatsapp.js';

test('link aponta para o número da loja e preserva o texto', () => {
  const link = new URL(whatsappLink('Olá & até\nlogo'));
  assert.equal(link.origin + link.pathname, 'https://api.whatsapp.com/send');
  assert.equal(link.searchParams.get('phone'), STORE.whatsapp);
  assert.equal(link.searchParams.get('text'), 'Olá & até\nlogo');
});

test('campanha só aparece aprovada e dentro do prazo', () => {
  const campaign = { approved: true, startsAt: '2027-03-01', endsAt: '2027-03-20' };
  const at = (date, changes) => activeCampaigns([{ ...campaign, ...changes }], new Date(date)).length;
  assert.equal(at('2027-03-20T22:00:00-03:00'), 1);
  assert.equal(at('2027-03-21T00:01:00-03:00'), 0);
  assert.equal(at('2027-02-28T23:00:00-03:00'), 0);
  assert.equal(at('2027-03-10T12:00:00-03:00', { approved: false }), 0);
});

test('convite para amigos não leva número: quem envia escolhe o destino', () => {
  const link = new URL(shareLink('Bora na Locomotiva hoje?'));
  assert.equal(link.searchParams.get('phone'), null);
  assert.equal(link.searchParams.get('text'), 'Bora na Locomotiva hoje?');
});

test('convite da turma: hora por extenso e convite com endereço e rota', () => {
  assert.equal(whenText('Sexta', '20:00'), 'Sexta, 20h');
  assert.equal(whenText('Hoje', '09:30'), 'Hoje, 9h30');
  assert.equal(whenText('Hoje', ''), 'Hoje');
  const text = inviteText('Turma do Zé', 'Sexta, 20h');
  assert.ok(text.startsWith('Encontro marcado: Turma do Zé na Locomotiva. Sexta, 20h.'));
  assert.ok(text.includes(STORE.address.street) && text.includes('https://www.google.com/maps/dir/'));
});

test('lista vira uma mensagem só, com quantidade e pergunta', () => {
  const text = listMessage([{ amount: 2, label: 'Cerveja Polar, latão', price: 6 }, { amount: 1, label: 'Gin Tanqueray, London Dry', price: null }]);
  assert.deepEqual(text.split('\n').slice(1), ['2x Cerveja Polar, latão: R$ 12,00', '1x Gin Tanqueray, London Dry: sem preço no site', 'Soma do que tem preço: R$ 12,00', 'Vocês têm tudo hoje? Qual é o preço do que está sem valor?']);
  assert.match(listMessage([{ amount: 3, label: 'Cerveja Sol', price: 6 }]), /Total no site: R\$ 18,00\nVocês têm tudo hoje\?$/);
});

test('busca ignora acento, maiúscula e apóstrofo, e exige todas as palavras', () => {
  assert.ok(matches('ciroc', 'Vodka Vodka Cîroc, Snap Frost'));
  assert.ok(matches('POLAR latao', 'Cervejas Cerveja Polar, latão'));
  assert.ok(matches('ballantines', 'Whisky Ballantine’s, 12 anos'));
  assert.ok(!matches('polar gin', 'Cervejas Cerveja Polar, latão'));
});

test('aberto ou fechado respeita a madrugada, a virada do dia e o feriado', () => {
  const at = (date) => { const { open, detail } = openingStatus(STORE.hours, new Date(date)); return `${open ? 'aberto' : 'fechado'}, ${detail}`; };
  assert.equal(at('2027-01-08T13:59:00-03:00'), 'fechado, abre hoje às 14h'); // sexta
  assert.equal(at('2027-01-08T14:00:00-03:00'), 'aberto, até as 4h');
  assert.equal(at('2027-01-09T03:59:00-03:00'), 'aberto, até as 4h'); // madrugada de sábado ainda é a sexta
  assert.equal(at('2027-01-09T04:00:00-03:00'), 'fechado, abre hoje às 18h');
  assert.equal(at('2027-01-10T23:59:00-03:00'), 'aberto, até a meia-noite'); // domingo
  assert.equal(at('2027-01-11T00:00:00-03:00'), 'fechado, abre hoje às 13h');
  assert.equal(at('2027-01-12T02:00:00Z'), 'aberto, até a meia-noite'); // 23h de segunda, em outro fuso
  assert.equal(openingStatus(STORE.hours, new Date('2026-12-25T15:00:00-03:00')).holiday, true);
});

test('a rolagem escolhe o quadro da cena, mesmo com quadros ainda chegando', () => {
  const at = (sectionTop, stageTop) => sceneProgress({ top: sectionTop, height: 2600 }, { top: stageTop, height: 600 });
  assert.equal(at(300, 300), 0);
  assert.equal(at(-900, 100), .5);
  assert.equal(at(-2400, -400), 1);
  const order = loadOrder(60);
  assert.deepEqual([...order].sort((a, b) => a - b), Array.from({ length: 60 }, (_, index) => index));
  assert.deepEqual(order.slice(0, 3), [0, 8, 16]);
  assert.equal(nearestLoaded([0, 8, 16], 13), 16);
  assert.equal(nearestLoaded([], 13), -1);
  // Dois passos de 8 ms andam o mesmo que um de 16 ms, e a perseguição termina no lugar exato.
  assert.ok(Math.abs(follow(follow(0, 60, 8), 60, 8) - follow(0, 60, 16)) < 1e-9);
  let position = 0;
  for (let i = 0; i < 80; i += 1) position = follow(position, 60, 16);
  assert.equal(position, 60);
});
