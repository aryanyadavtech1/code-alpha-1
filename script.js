const historyEl = document.getElementById('history');
const currentEl = document.getElementById('current');

let firstOperand = null;
let operator = null;
let currentInput = '0';
let waitingForSecond = false;
let justEvaluated = false;

const opMap = { '/': '÷', '*': '×', '-': '−', '+': '+' };

function formatNumber(numStr){
  if (numStr === 'Error') return numStr;
  const num = Number(numStr);
  if (!isFinite(num)) return 'Error';
  let str = num.toString();
  if (str.length > 14) {
    str = num.toPrecision(10).toString();
    str = Number(str).toString();
  }
  return str;
}

function updateDisplay(){
  currentEl.textContent = currentInput;
  currentEl.classList.toggle('error', currentInput === 'Error');
  if (operator && firstOperand !== null){
    historyEl.textContent = `${formatNumber(firstOperand)} ${operator}`;
  } else if (!operator) {
    historyEl.textContent = '\u00A0';
  }
}

function inputDigit(d){
  if (currentInput === 'Error') resetAll();
  if (waitingForSecond){
    currentInput = d;
    waitingForSecond = false;
  } else {
    currentInput = currentInput === '0' ? d : currentInput + d;
  }
  justEvaluated = false;
  updateDisplay();
}

function inputDecimal(){
  if (currentInput === 'Error') resetAll();
  if (waitingForSecond){
    currentInput = '0.';
    waitingForSecond = false;
    updateDisplay();
    return;
  }
  if (!currentInput.includes('.')){
    currentInput += '.';
    updateDisplay();
  }
}

function chooseOperator(nextOp){
  if (currentInput === 'Error') return;
  if (operator && waitingForSecond){
    operator = nextOp;
    updateDisplay();
    return;
  }
  if (firstOperand === null){
    firstOperand = parseFloat(currentInput);
  } else if (operator && !waitingForSecond){
    const result = compute(firstOperand, parseFloat(currentInput), operator);
    firstOperand = result;
    currentInput = formatNumber(result.toString());
  }
  operator = nextOp;
  waitingForSecond = true;
  justEvaluated = false;
  updateDisplay();
}

function compute(a, b, op){
  switch(op){
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
    default: return b;
  }
}

function equals(){
  if (operator === null || firstOperand === null || waitingForSecond) return;
  const second = parseFloat(currentInput);
  const result = compute(firstOperand, second, operator);
  const resultStr = isFinite(result) ? formatNumber(result.toString()) : 'Error';
  historyEl.textContent = `${formatNumber(firstOperand)} ${operator} ${formatNumber(second)} =`;
  currentInput = resultStr;
  firstOperand = null;
  operator = null;
  waitingForSecond = false;
  justEvaluated = true;
  currentEl.textContent = currentInput;
  currentEl.classList.toggle('error', currentInput === 'Error');
}

function percent(){
  if (currentInput === 'Error') return;
  const val = parseFloat(currentInput);
  currentInput = formatNumber((val / 100).toString());
  updateDisplay();
}

function backspace(){
  if (currentInput === 'Error' || waitingForSecond) return;
  currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : '0';
  updateDisplay();
}

function resetAll(){
  firstOperand = null;
  operator = null;
  currentInput = '0';
  waitingForSecond = false;
  justEvaluated = false;
  historyEl.textContent = '\u00A0';
  currentEl.classList.remove('error');
  updateDisplay();
}

function flashKey(btn){
  if (!btn) return;
  btn.classList.add('pressed');
  setTimeout(() => btn.classList.remove('pressed'), 100);
}

document.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    if (action === 'digit') inputDigit(btn.dataset.digit);
    else if (action === 'decimal') inputDecimal();
    else if (action === 'op') chooseOperator(btn.dataset.op);
    else if (action === 'equals') equals();
    else if (action === 'percent') percent();
    else if (action === 'backspace') backspace();
    else if (action === 'clear') resetAll();
  });
});

window.addEventListener('keydown', (e) => {
  const key = e.key;
  let selector = null;

  if (/^[0-9]$/.test(key)){
    inputDigit(key);
    selector = `[data-action="digit"][data-digit="${key}"]`;
  } else if (key === '.'){
    inputDecimal();
    selector = '[data-action="decimal"]';
  } else if (['/', '*', '-', '+'].includes(key)){
    const sym = opMap[key];
    chooseOperator(sym);
    selector = `[data-action="op"][data-op="${sym}"]`;
  } else if (key === 'Enter' || key === '='){
    e.preventDefault();
    equals();
    selector = '[data-action="equals"]';
  } else if (key === 'Backspace'){
    backspace();
    selector = '[data-action="backspace"]';
  } else if (key === 'Escape'){
    resetAll();
    selector = '[data-action="clear"]';
  } else if (key === '%'){
    percent();
    selector = '[data-action="percent"]';
  }

  if (selector){
    flashKey(document.querySelector(selector));
  }
});

updateDisplay();