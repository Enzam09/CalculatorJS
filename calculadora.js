// ================================================
//  calculadora.js — configure sua lógica aqui
// ================================================

// Referências aos elementos do DOM
const display     = document.getElementById('result');
const expression  = document.getElementById('expression');

// Botões numéricos
const btn0   = document.getElementById('btn-0');
const btn1   = document.getElementById('btn-1');
const btn2   = document.getElementById('btn-2');
const btn3   = document.getElementById('btn-3');
const btn4   = document.getElementById('btn-4');
const btn5   = document.getElementById('btn-5');
const btn6   = document.getElementById('btn-6');
const btn7   = document.getElementById('btn-7');
const btn8   = document.getElementById('btn-8');
const btn9   = document.getElementById('btn-9');
const btnDot = document.getElementById('btn-dot');

// Botões de operação
const btnAdd  = document.getElementById('btn-add');
const btnSub  = document.getElementById('btn-sub');
const btnMul  = document.getElementById('btn-mul');
const btnDiv  = document.getElementById('btn-div');

// Botões especiais
const btnEq      = document.getElementById('btn-eq');
const btnClear   = document.getElementById('btn-clear');
const btnSign    = document.getElementById('btn-sign');
const btnPercent = document.getElementById('btn-percent');

// ------------------------------------------------
//  Estado interno
// ------------------------------------------------
let valorAtual    = '0';
let valorAnterior = '';
let operador      = null;
let aguardandoProximo = false;
let expressaoStr  = '';

// ------------------------------------------------
//  Atualiza o display
// ------------------------------------------------
function atualizarDisplay() {
  // Ajusta tamanho da fonte conforme comprimento
  display.classList.remove('shrink', 'shrink2');
  if (valorAtual.length > 12) display.classList.add('shrink2');
  else if (valorAtual.length > 8) display.classList.add('shrink');

  display.textContent   = formatarNumero(valorAtual);
  expression.textContent = expressaoStr;
}

function formatarNumero(val) {
  if (val === 'Erro') return 'Erro';
  // Exibe até 10 dígitos significativos sem notação científica quando possível
  const num = parseFloat(val);
  if (isNaN(num)) return val;
  if (Number.isInteger(num) && val.indexOf('.') === -1) return val;
  return val;
}

// ------------------------------------------------
//  Entrada de dígito
// ------------------------------------------------
function entrarDigito(digito) {
  if (aguardandoProximo) {
    valorAtual = digito;
    aguardandoProximo = false;
  } else {
    if (valorAtual === '0' && digito !== '.') {
      valorAtual = digito;
    } else {
      if (digito === '.' && valorAtual.includes('.')) return;
      if (valorAtual.length >= 15) return;
      valorAtual += digito;
    }
  }
  atualizarDisplay();
}

// ------------------------------------------------
//  Selecionar operador
// ------------------------------------------------
function selecionarOperador(op) {
  // Se já há um operador pendente e o usuário não digitou novo número, só troca o operador
  if (operador && aguardandoProximo) {
    operador = op;
    const simbolos = { '+': '+', '-': '−', '*': '×', '/': '÷' };
    expressaoStr = `${formatarNumero(valorAnterior)} ${simbolos[op]}`;
    atualizarDisplay();
    destacarOp(op);
    return;
  }

  if (valorAnterior !== '' && !aguardandoProximo) {
    calcular(false);
  }

  valorAnterior = valorAtual;
  operador = op;
  aguardandoProximo = true;

  const simbolos = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  expressaoStr = `${formatarNumero(valorAnterior)} ${simbolos[op]}`;
  atualizarDisplay();
  destacarOp(op);
}

// ------------------------------------------------
//  Calcular resultado
// ------------------------------------------------
function calcular(finalizar = true) {
  if (operador === null || valorAnterior === '') return;

  const a = parseFloat(valorAnterior);
  const b = parseFloat(valorAtual);
  let resultado;

  switch (operador) {
    case '+': resultado = a + b; break;
    case '-': resultado = a - b; break;
    case '*': resultado = a * b; break;
    case '/':
      if (b === 0) { valorAtual = 'Erro'; operador = null; valorAnterior = ''; expressaoStr = ''; atualizarDisplay(); return; }
      resultado = a / b;
      break;
    default: return;
  }

  // Evita problemas de ponto flutuante
  resultado = parseFloat(resultado.toPrecision(12));

  if (finalizar) {
    const simbolos = { '+': '+', '-': '−', '*': '×', '/': '÷' };
    expressaoStr = `${formatarNumero(valorAnterior)} ${simbolos[operador]} ${formatarNumero(valorAtual)} =`;
  }

  valorAtual    = String(resultado);
  valorAnterior = '';
  operador      = null;
  aguardandoProximo = finalizar;

  removerDestaquesOp();
  atualizarDisplay();
}

// ------------------------------------------------
//  Funções especiais
// ------------------------------------------------
function limpar() {
  valorAtual        = '0';
  valorAnterior     = '';
  operador          = null;
  aguardandoProximo = false;
  expressaoStr      = '';
  removerDestaquesOp();
  atualizarDisplay();
}

function trocarSinal() {
  if (valorAtual === '0' || valorAtual === 'Erro') return;
  valorAtual = valorAtual.startsWith('-')
    ? valorAtual.slice(1)
    : '-' + valorAtual;
  atualizarDisplay();
}

function porcentagem() {
  if (valorAtual === 'Erro') return;
  const num = parseFloat(valorAtual);
  if (operador && valorAnterior !== '') {
    // Percentual relativo ao valor anterior (ex: 200 + 10% = 200 + 20)
    valorAtual = String((parseFloat(valorAnterior) * num) / 100);
  } else {
    valorAtual = String(num / 100);
  }
  atualizarDisplay();
}

// ------------------------------------------------
//  Destaque visual no botão de operador ativo
// ------------------------------------------------
const botoesOp = {
  '+': btnAdd,
  '-': btnSub,
  '*': btnMul,
  '/': btnDiv,
};

function destacarOp(op) {
  removerDestaquesOp();
  if (botoesOp[op]) botoesOp[op].classList.add('active');
}

function removerDestaquesOp() {
  Object.values(botoesOp).forEach(b => b.classList.remove('active'));
}

// ------------------------------------------------
//  Event listeners — numéricos
// ------------------------------------------------
[btn0,btn1,btn2,btn3,btn4,btn5,btn6,btn7,btn8,btn9].forEach((btn, i) => {
  btn.addEventListener('click', () => entrarDigito(String(i)));
});

btnDot.addEventListener('click', () => entrarDigito('.'));

// ------------------------------------------------
//  Event listeners — operadores
// ------------------------------------------------
btnAdd.addEventListener('click', () => selecionarOperador('+'));
btnSub.addEventListener('click', () => selecionarOperador('-'));
btnMul.addEventListener('click', () => selecionarOperador('*'));
btnDiv.addEventListener('click', () => selecionarOperador('/'));

// ------------------------------------------------
//  Event listeners — especiais
// ------------------------------------------------
btnEq.addEventListener('click',      () => calcular(true));
btnClear.addEventListener('click',   () => limpar());
btnSign.addEventListener('click',    () => trocarSinal());
btnPercent.addEventListener('click', () => porcentagem());

// ------------------------------------------------
//  Suporte ao teclado
// ------------------------------------------------
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') entrarDigito(e.key);
  else if (e.key === '.' || e.key === ',') entrarDigito('.');
  else if (e.key === '+') selecionarOperador('+');
  else if (e.key === '-') selecionarOperador('-');
  else if (e.key === '*') selecionarOperador('*');
  else if (e.key === '/') { e.preventDefault(); selecionarOperador('/'); }
  else if (e.key === 'Enter' || e.key === '=') calcular(true);
  else if (e.key === 'Escape') limpar();
  else if (e.key === '%') porcentagem();
  else if (e.key === 'Backspace') {
    if (valorAtual.length > 1 && !aguardandoProximo) {
      valorAtual = valorAtual.slice(0, -1);
    } else {
      valorAtual = '0';
    }
    atualizarDisplay();
  }
});

// ------------------------------------------------
//  Init
// ------------------------------------------------
atualizarDisplay();