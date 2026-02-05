// D&D 5e API Base URL
const API_BASE_URL = 'https://www.dnd5eapi.co/api';

// Local cache for API data
const localCache = {
    races: [],
    classes: [],
    spells: [],
    monsters: [],
    equipment: [],
    magicItems: []
};

// Current encyclopedia category
let currentCategory = 'spells';

// Helper function to convert category to cache key
function getCacheKey(category) {
    const mapping = {
        'spells': 'spells',
        'monsters': 'monsters',
        'equipment': 'equipment',
        'magic-items': 'magicItems'
    };
    return mapping[category] || category;
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeCharacterBuilder();
    initializeEncyclopedia();
});

// ==================== Character Builder Functions ====================

async function initializeCharacterBuilder() {
    // Load races and classes from API
    await loadRaces();
    await loadClasses();
    
    // Set up event listeners for ability scores
    const abilityScores = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'];
    abilityScores.forEach(ability => {
        const input = document.getElementById(ability);
        input.addEventListener('input', () => updateAbilityModifiers());
    });
    
    // Set up event listeners for race and class selection
    document.getElementById('race-select').addEventListener('change', loadRaceDetails);
    document.getElementById('class-select').addEventListener('change', loadClassDetails);
    
    // Initial modifier calculation
    updateAbilityModifiers();
}

async function loadRaces() {
    try {
        const response = await fetch(`${API_BASE_URL}/races`);
        const data = await response.json();
        localCache.races = data.results;
        
        const raceSelect = document.getElementById('race-select');
        data.results.forEach(race => {
            const option = document.createElement('option');
            option.value = race.index;
            option.textContent = race.name;
            raceSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading races:', error);
        showError('race-details', 'Failed to load races from API');
    }
}

async function loadClasses() {
    try {
        const response = await fetch(`${API_BASE_URL}/classes`);
        const data = await response.json();
        localCache.classes = data.results;
        
        const classSelect = document.getElementById('class-select');
        data.results.forEach(cls => {
            const option = document.createElement('option');
            option.value = cls.index;
            option.textContent = cls.name;
            classSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading classes:', error);
        showError('class-details', 'Failed to load classes from API');
    }
}

async function loadRaceDetails() {
    const raceIndex = document.getElementById('race-select').value;
    const raceDetailsDiv = document.getElementById('race-details');
    
    if (!raceIndex) {
        raceDetailsDiv.innerHTML = '';
        return;
    }
    
    try {
        raceDetailsDiv.innerHTML = '<div class="loading">Loading race details...</div>';
        const response = await fetch(`${API_BASE_URL}/races/${raceIndex}`);
        const race = await response.json();
        
        let html = `
            <h4>${race.name}</h4>
            <p><strong>Speed:</strong> ${race.speed} ft.</p>
            <p><strong>Size:</strong> ${race.size}</p>
            <p><strong>Ability Score Bonuses:</strong></p>
            <ul>
        `;
        
        race.ability_bonuses.forEach(bonus => {
            html += `<li>${bonus.ability_score.name}: +${bonus.bonus}</li>`;
        });
        
        html += '</ul>';
        
        if (race.traits && race.traits.length > 0) {
            html += '<p><strong>Traits:</strong></p><ul>';
            race.traits.forEach(trait => {
                html += `<li>${trait.name}</li>`;
            });
            html += '</ul>';
        }
        
        raceDetailsDiv.innerHTML = html;
    } catch (error) {
        console.error('Error loading race details:', error);
        showError('race-details', 'Failed to load race details');
    }
}

async function loadClassDetails() {
    const classIndex = document.getElementById('class-select').value;
    const classDetailsDiv = document.getElementById('class-details');
    
    if (!classIndex) {
        classDetailsDiv.innerHTML = '';
        return;
    }
    
    try {
        classDetailsDiv.innerHTML = '<div class="loading">Loading class details...</div>';
        const response = await fetch(`${API_BASE_URL}/classes/${classIndex}`);
        const cls = await response.json();
        
        let html = `
            <h4>${cls.name}</h4>
            <p><strong>Hit Die:</strong> d${cls.hit_die}</p>
        `;
        
        if (cls.proficiencies && cls.proficiencies.length > 0) {
            html += '<p><strong>Proficiencies:</strong></p><ul>';
            cls.proficiencies.forEach(prof => {
                html += `<li>${prof.name}</li>`;
            });
            html += '</ul>';
        }
        
        if (cls.saving_throws && cls.saving_throws.length > 0) {
            html += '<p><strong>Saving Throws:</strong></p><ul>';
            cls.saving_throws.forEach(save => {
                html += `<li>${save.name}</li>`;
            });
            html += '</ul>';
        }
        
        classDetailsDiv.innerHTML = html;
    } catch (error) {
        console.error('Error loading class details:', error);
        showError('class-details', 'Failed to load class details');
    }
}

function updateAbilityModifiers() {
    const abilities = [
        { id: 'strength', modifier: 'str-modifier' },
        { id: 'dexterity', modifier: 'dex-modifier' },
        { id: 'constitution', modifier: 'con-modifier' },
        { id: 'intelligence', modifier: 'int-modifier' },
        { id: 'wisdom', modifier: 'wis-modifier' },
        { id: 'charisma', modifier: 'cha-modifier' }
    ];
    
    abilities.forEach(ability => {
        const score = parseInt(document.getElementById(ability.id).value) || 10;
        const modifier = Math.floor((score - 10) / 2);
        const modifierElement = document.getElementById(ability.modifier);
        modifierElement.textContent = modifier >= 0 ? `+${modifier}` : `${modifier}`;
    });
}

// ==================== Encyclopedia Functions ====================

function initializeEncyclopedia() {
    // Set up tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active tab
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update current category
            currentCategory = btn.dataset.category;
            
            // Clear results
            const resultsDiv = document.getElementById('encyclopedia-results');
            resultsDiv.innerHTML = '<p class="info-text">Enter a search term and click Search</p>';
            
            // Hide detail view
            document.getElementById('encyclopedia-detail').style.display = 'none';
            document.getElementById('encyclopedia-results').style.display = 'block';
        });
    });
    
    // Set up search button
    document.getElementById('search-btn').addEventListener('click', searchEncyclopedia);
    
    // Set up search on Enter key
    document.getElementById('encyclopedia-search').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchEncyclopedia();
        }
    });
    
    // Set up close detail button
    document.getElementById('close-detail').addEventListener('click', () => {
        document.getElementById('encyclopedia-detail').style.display = 'none';
        document.getElementById('encyclopedia-results').style.display = 'block';
    });
}

async function searchEncyclopedia() {
    const searchTerm = document.getElementById('encyclopedia-search').value.toLowerCase().trim();
    const resultsDiv = document.getElementById('encyclopedia-results');
    
    resultsDiv.innerHTML = '<div class="loading">Searching...</div>';
    
    try {
        // Fetch data from API
        const response = await fetch(`${API_BASE_URL}/${currentCategory}`);
        const data = await response.json();
        
        // Cache the results
        const cacheKey = getCacheKey(currentCategory);
        localCache[cacheKey] = data.results;
        
        // Filter results based on search term
        let filteredResults = data.results;
        if (searchTerm) {
            filteredResults = data.results.filter(item => 
                item.name.toLowerCase().includes(searchTerm)
            );
        }
        
        if (filteredResults.length === 0) {
            resultsDiv.innerHTML = '<p class="info-text">No results found</p>';
            return;
        }
        
        // Display results
        let html = '';
        filteredResults.slice(0, 50).forEach(item => {
            html += `
                <div class="result-item" data-index="${item.index}">
                    <h4>${item.name}</h4>
                    <p>Click to view details</p>
                </div>
            `;
        });
        
        if (filteredResults.length > 50) {
            html += `<p class="info-text">Showing first 50 of ${filteredResults.length} results. Refine your search for more specific results.</p>`;
        }
        
        resultsDiv.innerHTML = html;
        
        // Add click listeners to result items
        const resultItems = resultsDiv.querySelectorAll('.result-item');
        resultItems.forEach(item => {
            item.addEventListener('click', () => {
                loadDetail(item.dataset.index);
            });
        });
        
    } catch (error) {
        console.error('Error searching encyclopedia:', error);
        resultsDiv.innerHTML = '<div class="error">Failed to search encyclopedia. Please try again.</div>';
    }
}

async function loadDetail(index) {
    const detailDiv = document.getElementById('detail-content');
    const detailContainer = document.getElementById('encyclopedia-detail');
    
    detailContainer.style.display = 'block';
    document.getElementById('encyclopedia-results').style.display = 'none';
    
    detailDiv.innerHTML = '<div class="loading">Loading details...</div>';
    
    try {
        const response = await fetch(`${API_BASE_URL}/${currentCategory}/${index}`);
        const item = await response.json();
        
        let html = formatDetailContent(item);
        detailDiv.innerHTML = html;
        
    } catch (error) {
        console.error('Error loading detail:', error);
        detailDiv.innerHTML = '<div class="error">Failed to load details. Please try again.</div>';
    }
}

function formatDetailContent(item) {
    let html = `<h3>${item.name}</h3>`;
    
    // Different formatting based on category
    switch (currentCategory) {
        case 'spells':
            html += formatSpellDetail(item);
            break;
        case 'monsters':
            html += formatMonsterDetail(item);
            break;
        case 'equipment':
            html += formatEquipmentDetail(item);
            break;
        case 'magic-items':
            html += formatMagicItemDetail(item);
            break;
    }
    
    return html;
}

function formatSpellDetail(spell) {
    let html = '';
    
    if (spell.level !== undefined) {
        html += `<div class="stat-block">
            <span class="stat-label">Level:</span> ${spell.level === 0 ? 'Cantrip' : spell.level}
        </div>`;
    }
    
    if (spell.school) {
        html += `<div class="stat-block">
            <span class="stat-label">School:</span> ${spell.school.name}
        </div>`;
    }
    
    if (spell.casting_time) {
        html += `<div class="stat-block">
            <span class="stat-label">Casting Time:</span> ${spell.casting_time}
        </div>`;
    }
    
    if (spell.range) {
        html += `<div class="stat-block">
            <span class="stat-label">Range:</span> ${spell.range}
        </div>`;
    }
    
    if (spell.components && spell.components.length > 0) {
        html += `<div class="stat-block">
            <span class="stat-label">Components:</span> ${spell.components.join(', ')}
        </div>`;
    }
    
    if (spell.duration) {
        html += `<div class="stat-block">
            <span class="stat-label">Duration:</span> ${spell.duration}
        </div>`;
    }
    
    if (spell.desc && spell.desc.length > 0) {
        html += '<h4>Description</h4>';
        spell.desc.forEach(paragraph => {
            html += `<p>${paragraph}</p>`;
        });
    }
    
    if (spell.higher_level && spell.higher_level.length > 0) {
        html += '<h4>At Higher Levels</h4>';
        spell.higher_level.forEach(paragraph => {
            html += `<p>${paragraph}</p>`;
        });
    }
    
    return html;
}

function formatMonsterDetail(monster) {
    let html = '';
    
    if (monster.size && monster.type) {
        html += `<div class="stat-block">
            <span class="stat-label">Type:</span> ${monster.size} ${monster.type}
        </div>`;
    }
    
    if (monster.armor_class !== undefined) {
        let acText = '';
        if (Array.isArray(monster.armor_class)) {
            acText = monster.armor_class.map(ac => ac.value).join(', ');
        } else {
            acText = monster.armor_class;
        }
        html += `<div class="stat-block">
            <span class="stat-label">Armor Class:</span> ${acText}
        </div>`;
    }
    
    if (monster.hit_points !== undefined) {
        html += `<div class="stat-block">
            <span class="stat-label">Hit Points:</span> ${monster.hit_points} (${monster.hit_dice || 'N/A'})
        </div>`;
    }
    
    if (monster.speed) {
        const speeds = Object.entries(monster.speed).map(([key, value]) => `${key}: ${value}`).join(', ');
        html += `<div class="stat-block">
            <span class="stat-label">Speed:</span> ${speeds}
        </div>`;
    }
    
    if (monster.strength !== undefined) {
        html += '<h4>Ability Scores</h4>';
        html += '<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">';
        html += `<div class="stat-block">STR: ${monster.strength}</div>`;
        html += `<div class="stat-block">DEX: ${monster.dexterity}</div>`;
        html += `<div class="stat-block">CON: ${monster.constitution}</div>`;
        html += `<div class="stat-block">INT: ${monster.intelligence}</div>`;
        html += `<div class="stat-block">WIS: ${monster.wisdom}</div>`;
        html += `<div class="stat-block">CHA: ${monster.charisma}</div>`;
        html += '</div>';
    }
    
    if (monster.challenge_rating !== undefined) {
        html += `<div class="stat-block">
            <span class="stat-label">Challenge Rating:</span> ${monster.challenge_rating} (${monster.xp || 0} XP)
        </div>`;
    }
    
    return html;
}

function formatEquipmentDetail(equipment) {
    let html = '';
    
    if (equipment.equipment_category) {
        html += `<div class="stat-block">
            <span class="stat-label">Category:</span> ${equipment.equipment_category.name}
        </div>`;
    }
    
    if (equipment.cost) {
        html += `<div class="stat-block">
            <span class="stat-label">Cost:</span> ${equipment.cost.quantity} ${equipment.cost.unit}
        </div>`;
    }
    
    if (equipment.weight !== undefined) {
        html += `<div class="stat-block">
            <span class="stat-label">Weight:</span> ${equipment.weight} lb.
        </div>`;
    }
    
    if (equipment.armor_class) {
        html += `<div class="stat-block">
            <span class="stat-label">Armor Class:</span> ${equipment.armor_class.base}
        </div>`;
    }
    
    if (equipment.damage) {
        html += `<div class="stat-block">
            <span class="stat-label">Damage:</span> ${equipment.damage.damage_dice} ${equipment.damage.damage_type.name}
        </div>`;
    }
    
    if (equipment.desc && equipment.desc.length > 0) {
        html += '<h4>Description</h4>';
        equipment.desc.forEach(paragraph => {
            html += `<p>${paragraph}</p>`;
        });
    }
    
    return html;
}

function formatMagicItemDetail(item) {
    let html = '';
    
    if (item.equipment_category) {
        html += `<div class="stat-block">
            <span class="stat-label">Category:</span> ${item.equipment_category.name}
        </div>`;
    }
    
    if (item.rarity) {
        html += `<div class="stat-block">
            <span class="stat-label">Rarity:</span> ${item.rarity.name}
        </div>`;
    }
    
    if (item.desc && item.desc.length > 0) {
        html += '<h4>Description</h4>';
        item.desc.forEach(paragraph => {
            html += `<p>${paragraph}</p>`;
        });
    }
    
    return html;
}

function showError(elementId, message) {
    const element = document.getElementById(elementId);
    element.innerHTML = `<div class="error">${message}</div>`;
}
