// Testes unitários da validação e preparação de dados do backend.
// Usa o test runner nativo do Node.js (sem dependências novas).
import test from 'node:test';
import assert from 'node:assert/strict';
import { prepararEntrada, resumoManual, mensagemSegura } from '../src/lib/manual-api.ts';

const rascunho = () => ({
  identificacao: { nome: 'Torno CNC', patrimonio: '  122264  ', modelo: '  ABC  ', codigo: '  M-100  ' },
});

test('aceita um rascunho com identificação válida', () => {
  const dados = rascunho();
  assert.equal(prepararEntrada(dados), dados);
});

test('rejeita rascunho vazio, nulo ou array', () => {
  for (const dados of [null, undefined, 0, [], 'teste']) {
    assert.throws(() => prepararEntrada(dados), /Rascunho inválido/);
  }
});

test('rejeita ausência ou formato incorreto da identificação', () => {
  for (const dados of [{}, { identificacao: null }, { identificacao: [] }]) {
    assert.throws(() => prepararEntrada(dados), /identificação da máquina/);
  }
});

test('rejeita nome da máquina que não seja texto', () => {
  assert.throws(() => prepararEntrada({ identificacao: { nome: 123 } }), /Nome da máquina inválido/);
});

test('extrai resumo com espaços removidos', () => {
  assert.deepEqual(resumoManual(rascunho()), {
    nome: 'Torno CNC', patrimonio: '122264', modelo: 'ABC', codigo: 'M-100',
  });
});

test('usa nome padrão quando o nome está vazio', () => {
  const dados = rascunho();
  dados.identificacao.nome = '   ';
  assert.equal(resumoManual(dados).nome, 'Manual sem nome');
});

test('limita metadados a 120 caracteres', () => {
  const dados = rascunho();
  dados.identificacao.modelo = 'A'.repeat(130);
  assert.equal(resumoManual(dados).modelo.length, 120);
});

test('mensagemSegura mantém erros de validação', () => {
  assert.equal(mensagemSegura(new Error('Rascunho inválido.')), 'Rascunho inválido.');
});

test('mensagemSegura não expõe informações sensíveis ao usuário', () => {
  const original = console.error;
  console.error = () => {};
  try {
    const resposta = mensagemSegura(new Error('DATABASE_URL=postgresql://usuario:senha@localhost'));
    assert.equal(resposta.includes('usuario:senha'), false);
    assert.match(resposta, /Falha de acesso/);
  } finally { console.error = original; }
});
