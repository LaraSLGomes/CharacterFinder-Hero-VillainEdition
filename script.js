const heroInput = document.getElementById('heroInput');
const searchButton = document.getElementById('searchButton');
const resultsDiv = document.getElementById('results');
const loader = document.getElementById('loader');
const message = document.getElementById('message');
const publisherFilter = document.getElementById('publisherFilter'); 

const apiUrl = 'https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api/all.json';

let allHeroes = [];

async function initializeApp() {
    message.textContent = 'Loading hero database...';
    loader.style.display = 'block';
    try {
        const response = await fetch(apiUrl);
        allHeroes = await response.json();
        message.textContent = 'Database loaded. Ready to search!';
        console.log(`${allHeroes.length} heroes were loaded.`);
        populatePublisherFilter(); 
    } catch (error) {
        console.error('Error loading hero list:', error);
        message.textContent = 'Failed to load the database. Try refreshing the page.';
    } finally {
        loader.style.display = 'none';
    }
}

// After downloading the full list, it filters the publishers, removes duplicates, and creates a list. I did this to show how extensive the character database is and to help you discover new ones.

function populatePublisherFilter() {
    const publishers = [...new Set(allHeroes.map(hero => hero.biography.publisher).filter(p => p))];
    publishers.sort(); 

    publishers.forEach(publisher => {
        const option = document.createElement('option');
        option.value = publisher;
        option.textContent = publisher;
        publisherFilter.appendChild(option);
    });
}

searchButton.addEventListener('click', performSearch);
heroInput.addEventListener('keyup', (event) => {
    if (event.key === "Enter") {
        performSearch();
    }
});
publisherFilter.addEventListener('change', performSearch); 

function performSearch() {
    const searchTerm = heroInput.value.trim().toLowerCase();
    const selectedPublisher = publisherFilter.value; 
    resultsDiv.innerHTML = '';

    let heroesToDisplay = allHeroes;

    if (selectedPublisher) {
        heroesToDisplay = heroesToDisplay.filter(hero => hero.biography.publisher === selectedPublisher);
    }
    if (searchTerm) {
        heroesToDisplay = heroesToDisplay.filter(hero =>
            hero.name.toLowerCase().includes(searchTerm)
        );
    }
    
    if (heroesToDisplay.length === 0 && (searchTerm || selectedPublisher)) {
        message.textContent = `No hero found for the selected criteria.`;
    } else {
        message.textContent = '';
        displayResults(heroesToDisplay);
    }
}

function displayResults(heroes) {
    resultsDiv.innerHTML = '';

    heroes.forEach(hero => {
        const getAlignment = (alignment) => {
            if (alignment === 'good') return 'Herói';
            if (alignment === 'bad') return 'Vilão';
            return 'Neutro';
        };

        const heroCard = `
            <div class="hero-card">
                <img src="${hero.images.md}" alt="Image of ${hero.name}" onerror="this.onerror=null;this.src='https://via.placeholder.com/300x400?text=Image+N/A';">
                <h2>${hero.name}</h2>
                
                <p><strong>Full Name:</strong> ${hero.biography.fullName || 'Not available'}</p>
                <p><strong>Alignment:</strong> ${getAlignment(hero.biography.alignment)}</p>
                <p><strong>Race:</strong> ${hero.appearance.race || 'Not available'}</p>
                
                <h3>Power Attributes</h3>
                <ul class="powerstats">
                    <li><span>🧠 Intelligence:</span> <span>${hero.powerstats.intelligence || '?'}</span></li>
                    <li><span>💪 Strength:</span> <span>${hero.powerstats.strength || '?'}</span></li>
                    <li><span>⚡ Speed:</span> <span>${hero.powerstats.speed || '?'}</span></li>
                    <li><span>🛡️ Durability:</span> <span>${hero.powerstats.durability || '?'}</span></li>
                    <li><span>🔋 Power:</span> <span>${hero.powerstats.power || '?'}</span></li>
                    <li><span>⚔️ Combat:</span> <span>${hero.powerstats.combat || '?'}</span></li>
                </ul>
            </div>
        `;
        resultsDiv.innerHTML += heroCard;
    });
}

initializeApp();