/**
 * Currency Converter - Portfolio Frontend Controller
 * Coordinates API requests, DOM state transitions, and user events.
 */
document.addEventListener('DOMContentLoaded', () => {
    // DOM Element Declarations
    const converterForm = document.getElementById('converter-form');
    const amountInput = document.getElementById('amount');
    const fromCurrencySelect = document.getElementById('from-currency');
    const toCurrencySelect = document.getElementById('to-currency');
    const swapBtn = document.getElementById('swap-btn');
    const convertBtn = document.getElementById('convert-btn');
    
    // UI Feedback Components
    const btnText = convertBtn.querySelector('.btn-text');
    const btnLoader = convertBtn.querySelector('.btn-loader');
    const errorAlert = document.getElementById('error-alert');
    const errorMessage = document.getElementById('error-message');
    const resultContainer = document.getElementById('result-container');
    
    // Output Display Fields
    const conversionFormula = document.getElementById('conversion-formula');
    const finalResult = document.getElementById('final-result');
    const lastUpdated = document.getElementById('last-updated');

    /**
     * Hides the global error display alert box.
     */
    function clearError() {
        errorAlert.classList.add('hidden');
    }

    /**
     * Displays a customized error message banner inside the application block.
     * @param {string} text - Message context to show.
     */
    function showError(text) {
        errorMessage.textContent = text;
        errorAlert.classList.remove('hidden');
        resultContainer.classList.add('hidden');
    }

    /**
     * Modifies visibility flags to reflect active network loading states.
     * @param {boolean} isLoading - Sets active conversion state context.
     */
    function setSubmittingState(isLoading) {
        if (isLoading) {
            convertBtn.disabled = true;
            btnText.classList.add('hidden');
            btnLoader.classList.remove('hidden');
            clearError();
        } else {
            convertBtn.disabled = false;
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');
        }
    }

    /**
     * Executes asynchronous communication with the backend Flask application service layer.
     */
    async function performConversion() {
        const amount = amountInput.value.trim();
        const fromVal = fromCurrencySelect.value;
        const toVal = toCurrencySelect.value;

        // Visual Validation Guard Check
        if (!amount || parseFloat(amount) <= 0 || isNaN(amount)) {
            showError("Please provide a valid, positive currency amount.");
            return;
        }

        setSubmittingState(true);

        try {
            // Setup target query metrics
            const url = `/api/convert?from=${encodeURIComponent(fromVal)}&to=${encodeURIComponent(toVal)}&amount=${encodeURIComponent(amount)}`;
            
            const response = await fetch(url);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP validation warning matching status: ${response.status}`);
            }

            if (data.success) {
                // Render live metric updates cleanly
                conversionFormula.textContent = `1 ${data.from} = ${data.rate.toFixed(4)} ${data.to}`;
                finalResult.textContent = `${data.result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${data.to}`;
                lastUpdated.textContent = data.last_updated;
                
                // Expose visual wrapper container elements
                resultContainer.classList.remove('hidden');
            } else {
                throw new Error(data.error || "An unexpected issue was caught running conversion.");
            }

        } catch (err) {
            console.error("Conversion execution error details:", err);
            showError(err.message || "Network lost or exchange rate endpoint is unreachable.");
        } finally {
            setSubmittingState(false);
        }
    }

    // Intercept form submission behaviors
    converterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        performConversion();
    });

    // Handle interactive parameter reversals (Swap Button)
    swapBtn.addEventListener('click', () => {
        clearError();
        
        const originalFromValue = fromCurrencySelect.value;
        fromCurrencySelect.value = toCurrencySelect.value;
        toCurrencySelect.value = originalFromValue;

        // Auto-run conversion routine on swap if results are already visible
        if (!resultContainer.classList.contains('hidden')) {
            performConversion();
        }
    });

    // Clear alert frames when changes occur on form fields
    [fromCurrencySelect, toCurrencySelect, amountInput].forEach(element => {
        element.addEventListener('change', clearError);
    });
});