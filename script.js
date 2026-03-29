const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');

let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetInput = false;

function updateDisplay() {
    resultEl.textContent = currentInput;
    resultEl.classList.toggle('small', currentInput.length > 9);
}

function inputNumber(value) {
    if (shouldResetInput) {
        currentInput = value;
        shouldResetInput = false;
    } else {
        if (currentInput === '0' && value !== '.') {
            currentInput = value;
        } else {
            if (currentInput.length >= 15) return;
            currentInput += value;
        }
    }
    updateDisplay();
}

function inputDecimal() {
    if (shouldResetInput) {
        currentInput = '0.';
        shouldResetInput = false;
    } else if (!currentInput.includes('.')) {
        currentInput += '.';
    }
    updateDisplay();
}

function getOperatorSymbol(op) {
    const symbols = {
        add: '+',
        subtract: '−',
        multiply: '×',
        divide: '÷'
    };
    return symbols[op] || op;
}

function calculate(a, b, op) {
    const numA = parseFloat(a);
    const numB = parseFloat(b);
    switch (op) {
        case 'add': return numA + numB;
        case 'subtract': return numA - numB;
        case 'multiply': return numA * numB;
        case 'divide':
            if (numB === 0) return 'Xatolik';
            return numA / numB;
        default: return numB;
    }
}

function formatResult(value) {
    if (typeof value === 'string') return value;
    if (!isFinite(value)) return 'Xatolik';

    const str = value.toString();
    if (str.length <= 15) {
        return parseFloat(value.toPrecision(12)).toString();
    }
    return value.toExponential(6);
}

function handleOperator(action) {
    if (operator && !shouldResetInput) {
        const result = calculate(previousInput, currentInput, operator);
        const formatted = formatResult(result);
        expressionEl.textContent = `${previousInput} ${getOperatorSymbol(operator)} ${currentInput}`;
        currentInput = formatted;
        previousInput = formatted;
        updateDisplay();
    } else {
        previousInput = currentInput;
    }
    operator = action;
    expressionEl.textContent = `${previousInput} ${getOperatorSymbol(action)}`;
    shouldResetInput = true;
}

function handleEquals() {
    if (!operator || shouldResetInput) return;

    const result = calculate(previousInput, currentInput, operator);
    const formatted = formatResult(result);
    expressionEl.textContent = `${previousInput} ${getOperatorSymbol(operator)} ${currentInput} =`;
    currentInput = formatted;
    previousInput = '';
    operator = null;
    shouldResetInput = true;
    updateDisplay();
}

function handleClear() {
    currentInput = '0';
    previousInput = '';
    operator = null;
    shouldResetInput = false;
    expressionEl.textContent = '';
    updateDisplay();
}

function handleToggleSign() {
    if (currentInput === '0' || currentInput === 'Xatolik') return;
    currentInput = currentInput.startsWith('-')
        ? currentInput.slice(1)
        : '-' + currentInput;
    updateDisplay();
}

function handlePercent() {
    currentInput = formatResult(parseFloat(currentInput) / 100);
    updateDisplay();
}

// Button clicks
document.querySelector('.buttons').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    if (currentInput === 'Xatolik' && btn.dataset.action !== 'clear') {
        handleClear();
    }

    if (btn.dataset.value !== undefined) {
        inputNumber(btn.dataset.value);
    } else {
        switch (btn.dataset.action) {
            case 'clear': handleClear(); break;
            case 'toggle-sign': handleToggleSign(); break;
            case 'percent': handlePercent(); break;
            case 'decimal': inputDecimal(); break;
            case 'equals': handleEquals(); break;
            case 'add':
            case 'subtract':
            case 'multiply':
            case 'divide':
                handleOperator(btn.dataset.action);
                break;
        }
    }
});

// Keyboard support
document.addEventListener('keydown', (e) => {
    const keyMap = {
        '0': '[data-value="0"]',
        '1': '[data-value="1"]',
        '2': '[data-value="2"]',
        '3': '[data-value="3"]',
        '4': '[data-value="4"]',
        '5': '[data-value="5"]',
        '6': '[data-value="6"]',
        '7': '[data-value="7"]',
        '8': '[data-value="8"]',
        '9': '[data-value="9"]',
        '.': '[data-action="decimal"]',
        '+': '[data-action="add"]',
        '-': '[data-action="subtract"]',
        '*': '[data-action="multiply"]',
        '/': '[data-action="divide"]',
        'Enter': '[data-action="equals"]',
        '=': '[data-action="equals"]',
        'Escape': '[data-action="clear"]',
        'Backspace': null,
        '%': '[data-action="percent"]'
    };

    if (e.key === 'Backspace') {
        e.preventDefault();
        if (currentInput.length > 1 && currentInput !== 'Xatolik') {
            currentInput = currentInput.slice(0, -1);
        } else {
            currentInput = '0';
        }
        updateDisplay();
        return;
    }

    const selector = keyMap[e.key];
    if (selector) {
        e.preventDefault();
        const btn = document.querySelector(selector);
        if (btn) {
            btn.click();
            btn.classList.add('active');
            setTimeout(() => btn.classList.remove('active'), 150);
        }
    }
});
