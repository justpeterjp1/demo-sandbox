// Transaction history storage
const history = JSON.parse(localStorage.getItem('transactionHistory')) || [];

async function updateConversion() {
  const fromCurrency = document.getElementById('fromCurrency').value;
  const toCurrency = document.getElementById('toCurrency').value;
  const amountInput = document.getElementById('amount');
  const receivedAmountInput = document.getElementById('receivedAmount');
  const COMMISSION_RATE = 0.0225; // 2.25% commission

  // Prevent negative numbers
  let amount = parseFloat(amountInput.value);
  if (amount < 0) {
    amountInput.value = 0;
    amount = 0;
  }

  if (!amount) {
    receivedAmountInput.value = '';
    return;
  }

  const exchangeRate = await getExchangeRate(fromCurrency, toCurrency);
  
  // Calculate conversion with commission
  const convertedAmount = amount * exchangeRate;
  const commission = convertedAmount * COMMISSION_RATE;
  const finalAmount = (convertedAmount - commission).toFixed(3);
  
  // Update the received amount input
  receivedAmountInput.value = `${finalAmount} ${toCurrency}`;
  
  // Save to history
  history.push({
    from: fromCurrency,
    to: toCurrency,
    amount,
    result: finalAmount
  });
  localStorage.setItem('transactionHistory', JSON.stringify(history));
}

function updateAvailableTokens() {
    const fromCurrency = document.getElementById('fromCurrency');
    const toCurrency = document.getElementById('toCurrency');
    
    // Enable all options first
    Array.from(toCurrency.options).forEach(option => {
        option.disabled = false;
    });
    
    // Disable the selected fromCurrency in toCurrency dropdown
    Array.from(toCurrency.options).forEach(option => {
        if (option.value === fromCurrency.value) {
            option.disabled = true;
            // If the currently selected 'to' currency is now disabled, select the first available option
            if (toCurrency.value === option.value) {
                const firstAvailable = Array.from(toCurrency.options).find(opt => opt.value !== fromCurrency.value);
                if (firstAvailable) {
                    toCurrency.value = firstAvailable.value;
                }
            }
        }
    });
    
    // Trigger conversion update
    updateConversion();
}

document.addEventListener("DOMContentLoaded", function() {
    // Theme toggle functionality for all pages
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;

    // Set initial theme button text based on current theme
    if (themeToggle) {
        themeToggle.textContent = body.classList.contains('dark') ? 'Light Mode' : 'Dark Mode';
        
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('dark');
            body.classList.toggle('light');
            themeToggle.textContent = body.classList.contains('dark') ? 'Light Mode' : 'Dark Mode';
            // Save theme preference
            localStorage.setItem('theme', body.classList.contains('dark') ? 'dark' : 'light');
        });
    }

    // Load saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        body.classList.remove('light', 'dark');
        body.classList.add(savedTheme);
        if (themeToggle) {
            themeToggle.textContent = savedTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
        }
    }

    // Get the current page name
    const currentPage = window.location.pathname.split('/').pop();

    if (currentPage === '' || currentPage === 'index.html') {
        // Index page specific code
        const getStartedButton = document.getElementById('getStarted');
        const exchangeSection = document.getElementById('exchangeSection');
        const historyButton = document.getElementById('historyButton');
        const confirmButton = document.getElementById('confirmButton');

        // Add conversion-related event listeners
        const fromCurrency = document.getElementById('fromCurrency');
        const toCurrency = document.getElementById('toCurrency');
        const amount = document.getElementById('amount');

        fromCurrency.addEventListener('change', updateAvailableTokens);
        toCurrency.addEventListener('change', updateConversion);
        amount.addEventListener('input', updateConversion);

        // Initialize available tokens on page load
        updateAvailableTokens();

        getStartedButton.addEventListener('click', () => {
            exchangeSection.style.display = 'block';
            window.scrollTo({ top: exchangeSection.offsetTop, behavior: 'smooth' });
        });

        historyButton.addEventListener('click', () => {
            window.location.href = 'history.html';
        });

        confirmButton.addEventListener('click', () => {
            alert("An address has been generated for you to deposit crypto. Redirecting to address page...");
            window.location.href = 'address.html';
        });
    } 
    else if (currentPage === 'history.html') {
        // Display transaction history
        const historyList = document.getElementById('historyList');
        const transactions = JSON.parse(localStorage.getItem('transactionHistory')) || [];
        
        transactions.forEach(transaction => {
            const li = document.createElement('li');
            li.textContent = `${transaction.amount} ${transaction.from} → ${transaction.result} ${transaction.to}`;
            historyList.appendChild(li);
        });
    }
    else if (currentPage === 'address.html') {
        // Address page specific code
        const submitAddressButton = document.getElementById('submitAddressButton');
        submitAddressButton.addEventListener('click', () => {
            const address = document.getElementById('receivingAddress').value;
            if (address) {
                alert('Address submitted successfully!');
                window.location.href = 'index.html';
            } else {
                alert('Please enter a valid address');
            }
        });
    }
});

async function getExchangeRate(from, to) {
  const rates = {
    BTC: { BTC: 1, ETH: 15, USDT: 20000 },
    ETH: { BTC: 0.07, ETH: 1, USDT: 1333 },
    USDT: { BTC: 0.00005, ETH: 0.00075, USDT: 1 },
  };
  return rates[from][to];
}