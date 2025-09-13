let exchangeRates = {};

function convertCurrency(currency) {
    const amount = parseFloat(document.getElementById("amountInput").value);

    if (!validateAmount(amount) || !validateCurrency(currency)) {
        return;
    }

    const rate = exchangeRates[currency];
    const convertedAmount = (amount / rate).toFixed(2);

    displayConversionResult(amount, convertedAmount, currency, rate);
}
async function fetchExchangeRates() {
    const ratesDiv = document.getElementById('currentRates');
    ratesDiv.innerHTML = '<p class="loading">Завантаження курсів валют...</p>';

    try {
        const response = await fetch('https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json');
        const data = await response.json();

        exchangeRates = {
            USD: data.find(currency => currency.cc === 'USD')?.rate || 36.9,
            EUR: data.find(currency => currency.cc === 'EUR')?.rate || 40.1,
            PLN: data.find(currency => currency.cc === 'PLN')?.rate || 9.1
        };

        updateRatesDisplay();
    } catch (error) {
        exchangeRates = {
            USD: 36.9,
            EUR: 40.1,
            PLN: 9.1
        };

        ratesDiv.innerHTML = `
            <div class="error">
                <p>⚠️ Не вдалося завантажити актуальні курси</p>
                <small>Використовуються приблизні значення</small>
            </div>
        `;

        setTimeout(updateRatesDisplay, 2000);
    }
}

function updateRatesDisplay() {
    const ratesDiv = document.getElementById('currentRates');

    ratesDiv.innerHTML = `
        <h4>📊 Поточні курси НБУ</h4>
        <p>💵 1 USD = ${exchangeRates.USD.toFixed(2)} UAH</p>
        <p>💶 1 EUR = ${exchangeRates.EUR.toFixed(2)} UAH</p>
        <p>🏛️ 1 PLN = ${exchangeRates.PLN.toFixed(2)} UAH</p>
        <small>🕐 Оновлено: ${new Date().toLocaleDateString('uk-UA')} ${new Date().toLocaleTimeString('uk-UA')}</small>
    `;
}

document.addEventListener('DOMContentLoaded', function () {
    fetchExchangeRates();
});

document.addEventListener('DOMContentLoaded', function () {
    const input = document.getElementById('amountInput');
    input.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            convertCurrency('USD');
        }
    });
});

function validateAmount(amount) {
    if (isNaN(amount) || amount <= 0) {
        alert("Будь ласка, введіть коректну суму у гривнях.");
        return false;
    }
    return true;
}

function validateCurrency(currency) {
    if (!exchangeRates[currency]) {
        alert("Курси валют ще завантажуються. Спробуйте через кілька секунд.");
        return false;
    }
    return true;
}

function getOrCreateOutputDiv() {
    let outputDiv = document.getElementById('conversionResult');
    if (!outputDiv) {
        outputDiv = document.createElement('div');
        outputDiv.id = 'conversionResult';
        outputDiv.className = 'conversion-result';
        document.querySelector('.content').appendChild(outputDiv);
    }
    return outputDiv;
}

function displayConversionResult(amount, convertedAmount, currency, rate) {
    const outputDiv = getOrCreateOutputDiv();

    outputDiv.innerHTML = `
        <h3>💰 Результат конвертації</h3>
        <p>${amount} UAH = ${convertedAmount} ${currency}</p>
        <small>Курс: 1 ${currency} = ${rate} UAH</small>
    `;
}