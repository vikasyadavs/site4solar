document.addEventListener('DOMContentLoaded', () => {
    // Postcode Validation
    const quoteForm = document.getElementById('hero-quote-form');
    if (quoteForm) {
        quoteForm.addEventListener('submit', (e) => {
            const postcode = document.getElementById('postcode');
            const phone = document.getElementById('phone');
            
            // Validate Postcode (Australia: 0200-9999 roughly, but 0000-9999 for simplicity)
            // Stricter range: 0200-0299 (ACT), 1000-2999 (NSW), 3000-3999 (VIC), etc.
            // Simple check: 4 digits
            if (postcode.value.length !== 4) {
                e.preventDefault();
                alert('Please enter a valid 4-digit Australian postcode.');
                postcode.focus();
                return;
            }

            // Validate Phone
            // Simple Regex for AU mobile/landline
            const phoneRegex = /^(04\d{8}|1800\d{6}|13\d{4}|0[2378]\d{8})$/;
            // Strip spaces/dashes
            const phoneClean = phone.value.replace(/[\s-]/g, '');
            if (!phoneRegex.test(phoneClean)) {
                e.preventDefault();
                alert('Please enter a valid Australian phone number (e.g., 04XX XXX XXX).');
                phone.focus();
                return;
            }
        });
    }

    // FAQ Accordion Interaction (Optional, uses <details> native behavior but can add animation here if needed)
    // Currently relying on native <details> for performance and simplicity.
});
