// Mock Data
const deviceData = {
    mobile: {
        title: "Sell Mobile",
        brands: [
            { id: "apple", name: "Apple", icon: "fa-brands fa-apple" },
            { id: "samsung", name: "Samsung", icon: "fa-brands fa-android" },
            { id: "oneplus", name: "OnePlus", icon: "fa-solid fa-mobile-screen" }
        ],
        models: {
            apple: [
                { id: "ip14", name: "iPhone 14 Pro", basePrice: 65000 },
                { id: "ip13", name: "iPhone 13", basePrice: 45000 },
                { id: "ip12", name: "iPhone 12", basePrice: 30000 }
            ],
            samsung: [
                { id: "s23", name: "Galaxy S23 Ultra", basePrice: 70000 },
                { id: "s22", name: "Galaxy S22", basePrice: 40000 }
            ],
            oneplus: [
                { id: "op11", name: "OnePlus 11", basePrice: 35000 },
                { id: "op10", name: "OnePlus 10 Pro", basePrice: 28000 }
            ]
        }
    },
    laptop: {
        title: "Sell Laptop",
        brands: [
            { id: "apple_mac", name: "Apple", icon: "fa-brands fa-apple" },
            { id: "dell", name: "Dell", icon: "fa-solid fa-laptop" },
            { id: "hp", name: "HP", icon: "fa-solid fa-laptop" }
        ],
        models: {
            apple_mac: [
                { id: "mac_m2", name: "MacBook Air M2", basePrice: 80000 },
                { id: "mac_m1", name: "MacBook Air M1", basePrice: 55000 }
            ],
            dell: [
                { id: "xps13", name: "Dell XPS 13", basePrice: 50000 }
            ],
            hp: [
                { id: "spectre", name: "HP Spectre x360", basePrice: 60000 }
            ]
        }
    }
};

// State
let currentCategory = 'mobile';
let selectedBrand = null;
let selectedModel = null;
let selectedCondition = 'flawless';

// DOM Elements
const brandGrid = document.getElementById('brandGrid');
const modelGrid = document.getElementById('modelGrid');
const stepBrand = document.getElementById('step-brand');
const stepModel = document.getElementById('step-model');
const stepCondition = document.getElementById('step-condition');
const stepQuote = document.getElementById('step-quote');
const sellTitle = document.getElementById('sellTitle');

const crumbBrand = document.getElementById('crumb-brand');
const crumbModel = document.getElementById('crumb-model');
const crumbCondition = document.getElementById('crumb-condition');
const crumbQuote = document.getElementById('crumb-quote');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Parse URL params
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    const brandParam = urlParams.get('brand');
    const modelParam = urlParams.get('model');
    
    if (categoryParam && deviceData[categoryParam]) {
        currentCategory = categoryParam;
    }

    if (sellTitle) {
        sellTitle.textContent = deviceData[currentCategory].title;
        renderBrands();

        // FAST FLOW: If brand and model are in URL, jump straight to condition
        if (brandParam && modelParam) {
            const brand = deviceData[currentCategory].brands.find(b => b.id === brandParam);
            if (brand) {
                selectedBrand = brand;
                const model = deviceData[currentCategory].models[brandParam].find(m => m.id === modelParam);
                if (model) {
                    selectedModel = model;
                    showStep('condition');
                    renderModels(); // Prepare model grid in background
                }
            }
        }
    }

    setupEventListeners();
});

function setupEventListeners() {
    // Back Buttons
    const btnBackToBrand = document.getElementById('btnBackToBrand');
    if (btnBackToBrand) btnBackToBrand.addEventListener('click', () => showStep('brand'));

    const btnBackToModel = document.getElementById('btnBackToModel');
    if (btnBackToModel) btnBackToModel.addEventListener('click', () => showStep('model'));

    // Condition -> Quote
    const btnGetQuote = document.getElementById('btnGetQuote');
    if (btnGetQuote) {
        btnGetQuote.addEventListener('click', () => {
            const conditionRadio = document.querySelector('input[name="condition"]:checked');
            selectedCondition = conditionRadio ? conditionRadio.value : 'flawless';
            calculateQuote();
            showStep('quote');
        });
    }

    // Quote Actions
    const btnRecalculate = document.getElementById('btnRecalculate');
    if (btnRecalculate) btnRecalculate.addEventListener('click', () => showStep('condition'));

    const btnProceed = document.getElementById('btnProceed');
    if (btnProceed) {
        btnProceed.addEventListener('click', () => {
            alert('This would open the pickup scheduling modal/page.');
        });
    }

    // Search Box (index.html)
    const btnSearch = document.getElementById('btnSearch');
    if(btnSearch) {
        btnSearch.addEventListener('click', () => {
            alert("Search functionality is a placeholder. Click on the category cards below.");
        });
    }
}

function renderBrands() {
    if (!brandGrid) return;
    brandGrid.innerHTML = '';
    const brands = deviceData[currentCategory].brands;
    
    brands.forEach(brand => {
        const div = document.createElement('div');
        div.className = 'selection-item';
        div.innerHTML = `
            <i class="${brand.icon}" style="font-size: 2rem; margin-bottom: 10px;"></i>
            <h3>${brand.name}</h3>
        `;
        div.addEventListener('click', () => {
            selectedBrand = brand;
            renderModels();
            showStep('model');
        });
        brandGrid.appendChild(div);
    });
}

function renderModels() {
    if (!modelGrid) return;
    modelGrid.innerHTML = '';
    const models = deviceData[currentCategory].models[selectedBrand.id];
    
    if(!models || models.length === 0) {
        modelGrid.innerHTML = '<p>No models found for this brand.</p>';
        return;
    }

    models.forEach(model => {
        const div = document.createElement('div');
        div.className = 'selection-item';
        div.innerHTML = `
            <h3 style="font-size: 1.1rem; margin-top: 10px;">${model.name}</h3>
        `;
        div.addEventListener('click', () => {
            selectedModel = model;
            showStep('condition');
        });
        modelGrid.appendChild(div);
    });
}

function calculateQuote() {
    if (!selectedModel) return;
    
    let multiplier = 1.0;
    if (selectedCondition === 'good') multiplier = 0.85;
    if (selectedCondition === 'average') multiplier = 0.65;

    const finalPrice = Math.round(selectedModel.basePrice * multiplier);
    
    document.getElementById('selectedDeviceName').textContent = `${selectedBrand.name} ${selectedModel.name} (${selectedCondition.charAt(0).toUpperCase() + selectedCondition.slice(1)})`;
    document.getElementById('finalQuotePrice').textContent = `₹${finalPrice.toLocaleString('en-IN')}`;
}

function showStep(stepName) {
    // Hide all
    stepBrand.classList.remove('active');
    stepModel.classList.remove('active');
    stepCondition.classList.remove('active');
    stepQuote.classList.remove('active');

    // Reset crumbs
    crumbBrand.classList.remove('active');
    crumbModel.classList.remove('active');
    crumbCondition.classList.remove('active');
    crumbQuote.classList.remove('active');

    // Show target
    if (stepName === 'brand') {
        stepBrand.classList.add('active');
        crumbBrand.classList.add('active');
    } else if (stepName === 'model') {
        stepModel.classList.add('active');
        crumbBrand.classList.add('active');
        crumbModel.classList.add('active');
    } else if (stepName === 'condition') {
        stepCondition.classList.add('active');
        crumbBrand.classList.add('active');
        crumbModel.classList.add('active');
        crumbCondition.classList.add('active');
    } else if (stepName === 'quote') {
        stepQuote.classList.add('active');
        crumbBrand.classList.add('active');
        crumbModel.classList.add('active');
        crumbCondition.classList.add('active');
        crumbQuote.classList.add('active');
    }
}
