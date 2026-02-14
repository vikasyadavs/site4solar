/**
 * Suburb Data & Injection Logic
 * Handles dynamic population of suburb-specific content.
 */

const suburbData = {
    'leppington': {
        name: 'Leppington',
        state: 'NSW',
        postcode: '2179',
        dnsp: 'Endeavour Energy',
        council: 'Camden Council',
        avgSunHours: '5.5',
        exportLimit: '5 kW (single-phase)',
        roofType: 'Tile & Metal'
    },
    'parramatta': {
        name: 'Parramatta',
        state: 'NSW',
        postcode: '2150',
        dnsp: 'Endeavour Energy',
        council: 'City of Parramatta',
        avgSunHours: '5.4',
        exportLimit: '5 kW (single-phase)',
        roofType: 'Tile'
    },
    'brisbane-city': {
        name: 'Brisbane City',
        state: 'QLD',
        postcode: '4000',
        dnsp: 'Energex',
        council: 'Brisbane City Council',
        avgSunHours: '5.8',
        exportLimit: '10 kW (three-phase)',
        roofType: 'Metal'
    }
    // Add more suburbs here
};

/**
 * Populates the page with suburb data based on the slug.
 * @param {string} suburbSlug 
 */
function populateSuburbData(suburbSlug) {
    const data = suburbData[suburbSlug];
    if (!data) {
        console.warn(`Suburb data not found for slug: ${suburbSlug}`);
        return;
    }

    // Update Text Content with data-suburb attributes
    document.querySelectorAll('[data-suburb]').forEach(el => {
        const key = el.getAttribute('data-suburb');
        if (data[key]) {
            el.textContent = data[key];
        }
    });

    // Update Input Values (e.g., hidden fields or pre-filled postcode)
    document.querySelectorAll('input[data-suburb]').forEach(el => {
        const key = el.getAttribute('data-suburb');
        if (data[key]) {
            el.value = data[key];
        }
    });

    // Update Title and Meta Description if needed dynamically
    document.title = `Solar Panels in ${data.name} ${data.state} – Local Quotes & Rebates`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
        metaDesc.setAttribute('content', `Compare solar panel installers in ${data.name}. Check rebates, pricing & ${data.dnsp} export rules. CEC-accredited installers. Free quotes.`);
    }

    // Update Schema
    const schemaScript = document.getElementById('local-schema');
    if (schemaScript) {
        const schema = {
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "name": `Solar Panels ${data.name}`,
            "address": {
                "@type": "PostalAddress",
                "addressLocality": data.name,
                "addressRegion": data.state,
                "addressCountry": "AU",
                "postalCode": data.postcode
            },
            "areaServed": {
                "@type": "Place",
                "name": data.name
            },
            "telephone": "+61-1800-123-456"
        };
        schemaScript.textContent = JSON.stringify(schema, null, 2);
    }
}

// Auto-detect suburb from URL query param or filename for testing
document.addEventListener('DOMContentLoaded', () => {
    // Check for ?suburb=slug
    const urlParams = new URLSearchParams(window.location.search);
    const slug = urlParams.get('suburb') || 'leppington'; // Default to Leppington for template view

    populateSuburbData(slug.toLowerCase());
});
