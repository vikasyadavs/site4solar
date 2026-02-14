document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const rangeInput = document.getElementById('bill-range');
    const billDisplay = document.getElementById('bill-display');
    const billInput = document.getElementById('bill-amount');

    const step1 = document.getElementById('step-1');
    const step2 = document.getElementById('step-2');
    const step3 = document.getElementById('step-3');

    const btnToStep2 = document.getElementById('btn-to-step-2');
    const btnShowResults = document.getElementById('btn-show-results');
    const btnBackToStep1 = document.getElementById('btn-back-to-step-1');

    const progressFill = document.getElementById('progress-fill');
    const stepDots = document.querySelectorAll('.step-dot');

    // Input Sync (Slider <-> Text)
    if (rangeInput && billDisplay) {
        rangeInput.addEventListener('input', (e) => {
            const val = e.target.value;
            billDisplay.textContent = val;
            billInput.value = val;
        });
    }

    // Navigation Logic
    function showStep(stepNum) {
        // Hide all
        [step1, step2, step3].forEach(el => el.classList.remove('active'));
        // Show target
        if (stepNum === 1) step1.classList.add('active');
        if (stepNum === 2) step2.classList.add('active');
        if (stepNum === 3) step3.classList.add('active');

        // Update Progress
        const progress = (stepNum / 3) * 100;
        progressFill.style.width = `${progress}%`;

        stepDots.forEach(dot => {
            const dotStep = parseInt(dot.dataset.step);
            if (dotStep <= stepNum) dot.classList.add('active');
            else dot.classList.remove('active');
        });

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Step 1 -> 2
    if (btnToStep2) {
        btnToStep2.addEventListener('click', () => {
            const suburb = document.getElementById('suburb').value;
            if (!suburb) {
                alert('Please enter your suburb or postcode.');
                return;
            }
            showStep(2);
            // GA4 Tracking
            console.log('Event: calculator_step_1_complete');
        });
    }

    // Back to Step 1
    if (btnBackToStep1) {
        btnBackToStep1.addEventListener('click', () => {
            showStep(1);
        });
    }

    // Step 2 -> 3 (Submit & Calculate)
    const formStep2 = document.getElementById('calc-form-step-2');
    if (formStep2) {
        formStep2.addEventListener('submit', (e) => {
            e.preventDefault();

            // Validate Phone
            const phone = document.getElementById('lead-phone').value;
            const phoneRegex = /^(04\d{8}|1800\d{6}|13\d{4}|0[2378]\d{8})$/;
            const phoneClean = phone.replace(/[\s-]/g, '');

            if (!phoneRegex.test(phoneClean)) {
                alert('Please enter a valid Australian mobile number (e.g., 04XX XXX XXX).');
                return;
            }

            // Perform Calculation
            const billAmount = parseFloat(document.getElementById('bill-amount').value);
            const suburbName = document.getElementById('suburb').value;
            const results = calculateSolar(billAmount, suburbName);

            // Populate Results
            populateResults(results, billAmount, suburbName);

            showStep(3);

            // GA4 Tracking
            console.log('Event: calculator_completed', results);
            console.log('Event: lead_form_submitted');
        });
    }
});

// Calculation Logic
function calculateSolar(quarterlyBill, suburb) {
    // Tariff estimate (AU average) - simplified
    const avgTariff = 0.28; // $0.28/kWh

    // Convert Quarterly Bill to Annual Usage
    // Bill = Usage * Tariff + Service Charge (~$90/qtr)
    const serviceChargeQtr = 90;
    const usageCostQtr = Math.max(0, quarterlyBill - serviceChargeQtr);
    const quarterlyUsageKwh = usageCostQtr / avgTariff;
    const annualUsage = quarterlyUsageKwh * 4;

    // Recommend system size
    let systemSize;
    if (annualUsage < 4000) systemSize = 3.3; // Very low usage
    else if (annualUsage < 6500) systemSize = 5.0; // Low-Medium
    else if (annualUsage < 10000) systemSize = 6.6; // Average Family (Most common)
    else if (annualUsage < 16000) systemSize = 10.56; // High usage
    else systemSize = 13.2; // Very high usage

    // Estimate annual production (varies by location, avg 4.2 peak sun hours conservative)
    const annualProduction = systemSize * 4.2 * 365;

    // Self Consumption Ratio (Assume 35-40% without battery, 70-80% with battery - simplified to solar-only avg)
    const selfConsumptionRate = 0.40;
    const exportRate = 0.60;
    const feedInTariff = 0.05; // $0.05/kWh export

    // Savings Calculation
    const savingsSelfConsumption = annualProduction * selfConsumptionRate * avgTariff;
    const savingsExport = annualProduction * exportRate * feedInTariff;
    const annualSavings = savingsSelfConsumption + savingsExport;

    // STC rebate estimate (approx $350 per kW unit in 2025/2026, dropping)
    // STC price ~ $38, Zone 3 multiplier ~1.1
    const stcValue = systemSize * 300;

    // System Cost Estimate (Market average)
    // ~$900-$1000 per kW fully installed before rebate? No, usually advertised "after rebate"
    // Let's reconstruct "Before Rebate" price roughly:
    // 6.6kW after rebate is ~$4000 -> Value ~$600/kW after rebate
    const costPerKwInstalled = 1000; // After rebate approx ? No let's do pre-rebate
    const estimatedTotalCost = systemSize * 1500; // Pre-rebate
    const finalCost = Math.max(2500, estimatedTotalCost - stcValue); // Floor price

    // Payback
    const payback = finalCost / annualSavings;

    return {
        systemSize: systemSize.toFixed(1), // e.g. "6.6"
        annualSavings: Math.round(annualSavings),
        payback: payback.toFixed(1),
        rebate: Math.round(stcValue),
        finalCost: Math.round(finalCost),
        totalSavings: Math.round(annualSavings * 25)
    };
}

function populateResults(data, bill, suburb) {
    document.getElementById('result-bill').textContent = bill;
    document.getElementById('result-suburb').textContent = suburb;

    document.getElementById('result-system-size').textContent = data.systemSize;
    document.getElementById('result-annual-savings').textContent = data.annualSavings.toLocaleString();
    document.getElementById('result-payback').textContent = data.payback;

    document.getElementById('result-rebate').textContent = data.rebate.toLocaleString();
    document.getElementById('result-cost').textContent = data.finalCost.toLocaleString();
    document.getElementById('result-total-savings').textContent = data.totalSavings.toLocaleString();
}
