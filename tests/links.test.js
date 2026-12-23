import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STORE } from '../data/store.js';
import { activeCampaigns } from '../js/modules/campaign-schedule.js';
import { shareLink, whatsappLink } from '../js/services/whatsapp.js';
import { inviteText } from '../js/modules/invite.js';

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

test('o convite leva o que foi preenchido e pula o que ficou vazio', () => {
  const url = 'https://x.y/';
  assert.equal(inviteText({ plans: ['sinuca', 'resenha'], crew: 'Duda e Rafa', time: '19h30' }, url),
    'Bora na Locomotiva, 19h30?\nNa mesa: Duda e Rafa.\nHoje é dia de sinuca e resenha.\nAv. Emancipação, 417, Eldorado do Sul.\nhttps://x.y/');
  assert.equal(inviteText({ plans: [], crew: '', time: '' }, url), 'Bora na Locomotiva depois do serviço?\nAv. Emancipação, 417, Eldorado do Sul.\nhttps://x.y/');
});
