// URLs Base
const POKE_URL = 'https://pokeapi.co/api/v2/pokemon?limit=15';
const BERRY_URL = 'https://pokeapi.co/api/v2/berry?limit=15';

// LISTADO DE POKÉMON
//función asíncrona, no detendrá la ejecución del resto de tu código mientras espera una respuesta
async function fetchPokemonList() {
    backToList();
    const container = document.getElementById('main-container');
    container.innerHTML = '<div class="loader">Cargando Pokémon...</div>';
    
    try {
        const res = await fetch(POKE_URL);
        const data = await res.json();
        
        // Obtenemos detalles de cada uno 
        const pokemonDetails = await Promise.all(
            data.results.map(async (p) => {
                const detailRes = await fetch(p.url);
                return await detailRes.json();
            })
        );
        
        renderPokemon(pokemonDetails);
    } catch (error) {
        container.innerHTML = '<p>Error al conectar con la API</p>';
    }
}

function renderPokemon(list) {
    const container = document.getElementById('main-container');
    container.innerHTML = list.map(p => `
        <div class="card poke-card" onclick="showPokeDetail(${JSON.stringify(p).replace(/"/g, '&quot;')})">
            <img src="${p.sprites.front_default}" alt="${p.name}">
            <h3>${p.name.toUpperCase()}</h3>
            <span class="badge">${p.types[0].type.name}</span> <br><br>
            <span class="badge" style="background: #4caf50; color: white;">Ver Detalle</span>
        </div>
    `).join('');
}

// LISTADO DE BAYAS
async function fetchBerriesList() {
    backToList();
    const container = document.getElementById('main-container');
    container.innerHTML = '<div class="loader">Cargando Bayas...</div>';

    try {
        const res = await fetch(BERRY_URL);
        const data = await res.json();
        
        const berryDetails = await Promise.all(
            data.results.map(async (berry) => {
                const berryRes = await fetch(berry.url);
                const berryData = await berryRes.json();
                const itemRes = await fetch(berryData.item.url);
                const itemData = await itemRes.json();
                
                // Guarda todo el objeto para que el detalle tenga qué mostrar
                return { ...berryData, sprite: itemData.sprites.default };
            })
        );
        
        container.innerHTML = berryDetails.map(b => {
            // Convierte el objeto a string seguro para el onclick
            const bString = JSON.stringify(b).replace(/"/g, '&quot;');
            return `
                <div class="card berry-card" onclick="showBerryDetail(${bString})">
                    <img src="${b.sprite}" alt="${b.name}" style="width: 60px;">
                    <h3>${b.name.toUpperCase()}</h3>
                    <span class="badge" style="background: #4caf50; color: white;">Ver Detalle</span>
                </div>
            `;
        }).join('');
    } catch (error) {
        container.innerHTML = '<p>Error al cargar las bayas</p>';
    }
}


// DETALLES ESPECÍFICOS
//Bayas
function showBerryDetail(berry) {
    showView('details-view');
    document.getElementById('details-content').innerHTML = `
        <img src="${berry.sprite}" width="120">
        <h2>Baya: ${berry.name.toUpperCase()}</h2>
        <div class="stats">
            <p><strong>Firmeza:</strong> ${berry.firmness.name}</p>
            <p><strong>Tiempo de crecimiento:</strong> ${berry.growth_time}h</p>
            <p><strong>Tamaño:</strong> ${berry.size}mm</p>
            <p><strong>Poder natural:</strong> ${berry.natural_gift_power}</p>
            <p><strong>Sabor principal:</strong> ${berry.flavors[0].flavor.name}</p>
        </div>
    `;
}

//Pokemon
function showPokeDetail(p) {
    showView('details-view');
    document.getElementById('details-content').innerHTML = `
        <img src="${p.sprites.other['official-artwork'].front_default}" width="200">
        <h2>${p.name.toUpperCase()}</h2>
        <div class="stats">
            <p><strong>Altura:</strong> ${p.height/10} m</p>
            <p><strong>Peso:</strong> ${p.weight/10} kg</p>
            <p><strong>Habilidades:</strong> ${p.abilities.map(a => a.ability.name).join(', ')}</p>
        </div>
    `;
}

function showView(viewId) {
    document.getElementById('main-container').style.display = 'none';
    document.getElementById(viewId).style.display = 'block';
}

function backToList() {
    document.getElementById('details-view').style.display = 'none';
    document.getElementById('main-container').style.display = 'grid';
}

// Carga inicial
fetchPokemonList();