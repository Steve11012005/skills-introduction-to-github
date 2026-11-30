const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keys = document.querySelector(".keys");

let currentInput = "0";
let storedValue = null;
let pendingOperator = null;
let waitingForInput = false;
let finishedCalculation = false;

const operatorSymbols = {
  "/": "÷",
  "*": "×",
  "-": "−",
  "+": "+"
};

function updateDisplay() {
  display.textContent = currentInput;
  expression.textContent = storedValue === null || pendingOperator === null
    ? ""
    : `${storedValue} ${operatorSymbols[pendingOperator]}`;
}

function formatNumber(number) {
  if (!Number.isFinite(number)) return "Error";
  return String(Number.parseFloat(number.toPrecision(10)));
}

function enterNumber(number) {
  if (currentInput === "Error" || waitingForInput || finishedCalculation) {
    currentInput = number;
    waitingForInput = false;
    finishedCalculation = false;
  } else if (currentInput === "0") {
    currentInput = number;
  } else if (currentInput.replace("-", "").length < 16) {
    currentInput += number;
  }
  updateDisplay();
}

function calculate(left, right, operator) {
  switch (operator) {
    case "+": return left + right;
    case "-": return left - right;
    case "*": return left * right;
    case "/": return right === 0 ? NaN : left / right;
    default: return right;
  }
}

function chooseOperator(operator) {
  if (currentInput === "Error") return;
  const inputValue = Number(currentInput);

  if (pendingOperator !== null && !waitingForInput) {
    const result = calculate(storedValue, inputValue, pendingOperator);
    currentInput = formatNumber(result);
    if (currentInput === "Error") {
      storedValue = null;
      pendingOperator = null;
      waitingForInput = false;
      updateDisplay();
      return;
    }
    storedValue = Number(currentInput);
  } else {
    storedValue = inputValue;
  }

  pendingOperator = operator;
  waitingForInput = true;
  finishedCalculation = false;
  updateDisplay();
}

function calculateResult() {
  if (pendingOperator === null || storedValue === null || currentInput === "Error") return;
  const result = calculate(storedValue, Number(currentInput), pendingOperator);
  currentInput = formatNumber(result);
  storedValue = null;
  pendingOperator = null;
  waitingForInput = true;
  finishedCalculation = true;
  updateDisplay();
}

function handleAction(action) {
  if (action === "clear") {
    currentInput = "0";
    storedValue = null;
    pendingOperator = null;
    waitingForInput = false;
    finishedCalculation = false;
  } else if (action === "equals") {
    calculateResult();
    return;
  } else if (action === "decimal") {
    if (currentInput === "Error" || waitingForInput || finishedCalculation) {
      currentInput = "0.";
      waitingForInput = false;
      finishedCalculation = false;
    } else if (!currentInput.includes(".")) {
      currentInput += ".";
    }
  } else if (action === "sign" && currentInput !== "Error" && Number(currentInput) !== 0) {
    currentInput = currentInput.startsWith("-") ? currentInput.slice(1) : `-${currentInput}`;
  } else if (action === "percent" && currentInput !== "Error") {
    currentInput = formatNumber(Number(currentInput) / 100);
  } else if (action === "backspace" && currentInput !== "Error" && !waitingForInput && !finishedCalculation) {
    currentInput = currentInput.length > 1
      ? currentInput.slice(0, -1)
      : "0";
    if (currentInput === "-") currentInput = "0";
  }
  updateDisplay();
}

function handleKey(key) {
  if (/^[0-9]$/.test(key)) {
    enterNumber(key);
  } else if (Object.hasOwn(operatorSymbols, key)) {
    chooseOperator(key);
  } else if (key === "." || key === ",") {
    handleAction("decimal");
  } else if (key === "Enter" || key === "=") {
    calculateResult();
  } else if (key === "Escape") {
    handleAction("clear");
  } else if (key === "Backspace") {
    handleAction("backspace");
  } else if (key === "%") {
    handleAction("percent");
  }
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) {
    enterNumber(button.dataset.number);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action) {
    handleAction(button.dataset.action);
  }
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9.,+\-*/=%]$/.test(event.key) || ["Enter", "Escape", "Backspace"].includes(event.key)) {
    event.preventDefault();
    handleKey(event.key);
  }
});

updateDisplay();
