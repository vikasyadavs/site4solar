// Track page views (automatic with GTM)

// Track phone clicks
document.querySelectorAll('a[href^="tel:"]').forEach(function (el) {
    el.addEventListener('click', function () {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
            'event': 'call_click',
            'phone_number': this.href.replace('tel:', '')
        });
    });
});

// Track form submissions
document.querySelectorAll('form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
            'event': 'form_submit',
            'form_id': this.id || 'unknown',
            'form_name': this.name || 'unknown'
        });
    });
});

// Track calculator usage
function trackCalculator(action) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
        'event': 'calculator_' + action,
        'calculator_step': action
    });
}

// Track scroll depth
let scrollDepth = { 50: false, 75: false, 100: false };
window.addEventListener('scroll', function () {
    let scrollPercent = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;

    if (scrollPercent > 50 && !scrollDepth[50]) {
        window.dataLayer.push({ 'event': 'scroll_50' });
        scrollDepth[50] = true;
    }
    if (scrollPercent > 75 && !scrollDepth[75]) {
        window.dataLayer.push({ 'event': 'scroll_75' });
        scrollDepth[75] = true;
    }
    if (scrollPercent > 99 && !scrollDepth[100]) {
        window.dataLayer.push({ 'event': 'scroll_100' });
        scrollDepth[100] = true;
    }
});

// Track suburb selection
function trackSuburbSelect(suburb) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
        'event': 'suburb_select',
        'suburb_name': suburb
    });
}
