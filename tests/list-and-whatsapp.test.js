import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STORE } from '../data/store.js';
import { activeCampaigns } from '../js/modules/campaign-schedule.js';
import { createListStore } from '../js/modules/list-store.js';
import { listMessage, productMessage, whatsappLink } from '../js/services/whatsapp.js';
import { wrapWords } from '../js/utils/text.js';

const POLAR = { id: 'polar', name: 'Polar', detail: 'Latão', volume: '473 ml' };
const SOL = { id: 'sol', name: 'Sol', detail: null, volume: null };
const memory = (initial) => {
  let value = initial;
  return { read: (_, fallback) => value ?? fallback, write: (_, next) => { value = next; }, get value() { return value; } };
};

test('lista soma, diminui e remove ao chegar em zero', () => {
  const store = createListStore([POLAR, SOL], memory());
  store.change('polar', 1);
  store.change('polar', 1);
  store.change('sol', 1);
  assert.equal(store.total(), 3);
  store.change('sol', -1);
  assert.deepEqual(store.items().map(({ product, quantity }) => [product.id, quantity]), [['polar', 2]]);
});

test('lista ignora produto desconhecido e dados salvos corrompidos', () => {
  const store = createListStore([POLAR], memory({ polar: 2, sumiu: 3, sol: 'x' }));
  store.change('inexistente', 1);
  assert.equal(store.total(), 2);
  assert.equal(createListStore([POLAR], memory(null)).total(), 0);
});

test('lista guarda o que mudou', () => {
  const storage = memory();
  createListStore([POLAR], storage).change('polar', 1);
  assert.deepEqual(storage.value, { polar: 1 });
});

test('mensagens omitem campos vazios', () => {
  assert.match(productMessage(SOL), /Tem Sol\?/);
  assert.match(productMessage(POLAR), /Tem Polar, Latão, 473 ml\?/);
});

test('mensagem da lista traz quantidades e observação', () => {
  const message = listMessage([{ product: POLAR, quantity: 6 }, { product: SOL, quantity: 1 }], ' gelada ');
  assert.match(message, /6x Polar, Latão, 473 ml\n1x Sol\n\nObservação: gelada$/);
  assert.doesNotMatch(listMessage([{ product: SOL, quantity: 1 }]), /Observação/);
});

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

test('o painel quebra a pergunta em linhas sem partir palavra', () => {
  assert.deepEqual(wrapWords('Monta kit com gelo e energético?', 18), ['Monta kit com gelo', 'e energético?']);
  assert.deepEqual(wrapWords('Está aberto agora?', 34), ['Está aberto agora?']);
});
