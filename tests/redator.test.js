'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function site() {
  const elements = {};
  for (const id of ['pauta','titulo','tipo','tempo','local','data','relato','observacoes','saida','contador','resultado','copiar','abrir','editar','aviso','form-title']) {
    elements[id] = {value:'', hidden:true, textContent:'', classList:{add(){},remove(){}},
      addEventListener(type, fn){this[type]=fn}, focus(){}, select(){}, scrollIntoView(){}};
  }
  vm.runInNewContext(fs.readFileSync('script.js','utf8'), {
    document:{getElementById:id=>elements[id], execCommand:()=>true},
    window:{open(){}}, navigator:{}, setTimeout, clearTimeout
  });
  return elements;
}

test('o pedido inclui regras editoriais, preserva fatos e abre o resultado', () => {
  const el = site();
  el.titulo.value = 'Culto em Blumenau';
  el.tipo.value = 'Matéria completa';
  el.tempo.value = '1 minuto';
  el.relato.value = 'Os irmãos participaram de um culto na igreja.';
  el.pauta.submit({preventDefault(){}});
  const prompt = el.saida.value;
  for (const trecho of ['culto de glorificação a Deus pelo matrimônio', 'Santa Ceia',
    'Maanains', 'minisseminário', 'Almeida Revista e Corrigida', 'fé vem de Deus',
    'SONORA — ENTREVISTA REAL', 'Os irmãos participaram', 'Não invente']) {
    assert.ok(prompt.includes(trecho), trecho);
  }
  assert.equal(el.resultado.hidden, false);
});

test('formulário incompleto não gera pedido', () => {
  const el = site();
  el.pauta.submit({preventDefault(){}});
  assert.equal(el.saida.value, '');
  assert.equal(el.resultado.hidden, true);
});
