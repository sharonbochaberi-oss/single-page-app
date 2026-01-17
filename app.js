const form = document.getElementById('myForm');
const input = document.getElementById('textInput');
const resultDiv = document.getElementById('result');
const favoritesList = document.getElementById('favoritesList');

form.addEventListener('submit', e => {
    e.preventDefault();
    fetchWordData(input.value.trim());
});

//fetch word data from API
function fetchWordData(word) {
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Word not found');
            }
            return response.json();
        })
        .then(data => {
            displayWord(data[0]);
        })
        .catch(error => {
            resultDiv.innerHTML = `<p>Error fetching definition. Please try again.</p>`;
        });
}

// get favorites from local storage
function getfavorites() {
    return JSON.parse(localStorage.getItem('favorites')) || [];
}

// save favorite word to local storage
function savefavorite(worddata) {
    const favorites = getfavorites (); 
    const exists = favorites.find(fav => fav.word === worddata.word);
    if (exists) {
        alert('Word already in favorites');
        return;
    }

    favorites.push({ 
        word : worddata.word,
        meanings : worddata.meanings
    });

    localStorage.setItem('favorites', JSON.stringify(favorites));
    alert('Word added to favorites');

    displayFavorites();
}

// display word data dynamically
function displayWord(data) {
    resultDiv.innerHTML = '';

    const audioSrc = data.phonetics.find(phonetic => phonetic.audio)?.audio;
        const audioHTML = audioSrc 
          ? 
          `<audio controls src="${audioSrc}">
         Your browser does not support the audio element.
         </audio>` 
         : '<p>No audio available</p>';

    const meaningsHTML = data.meanings.map(meaning => {
        const definitionsHTML = meaning.definitions.map(def => {
            const example = def.example
             ? `<br><em>Example: ${def.example}</em>` 
             : '';

            const synonyms = def.synonyms?.length 
            ? `<br><strong>Synonyms:</strong> ${def.synonyms.join(', ')}` 
            : '';

            const antonyms = def.antonyms?.length 
            ? `<br><strong>Antonyms:</strong> ${def.antonyms.join(', ')}` 
            : '';
            
            return `<li>${def.definition}${example}${synonyms}${antonyms}</li>`;
        }).join('');

        return `
        <h4>${meaning.partOfSpeech}</h4>
        <ol>${definitionsHTML}</ol>`
        ;
    }).join('');

    resultDiv.innerHTML = `
    <h3>${data.word}</h3>
    ${audioHTML}
    <button id="savefavoritebtn">Add to Favorites</button>
    ${meaningsHTML}`
    ;

    document.getElementById('savefavoritebtn')
    .addEventListener ('click', () => {savefavorite(data);
    });
}

// display favorites list
function displayFavorites() {
    const favorites = getfavorites();
    favoritesList.innerHTML = '';
    
    if (favorites.length === 0) {
        favoritesList.innerHTML = '<li>No favorites yet</li>';
        return;
    }
    
    favorites.forEach(fav => {
        const li = document.createElement('li');
        li.innerHTML = `
            <strong>${fav.word}</strong>
            <button class="delete-btn" onclick="deleteFavorite('${fav.word}')">Delete</button>
        `;
        favoritesList.appendChild(li);
    });
}

// delete favorite word
function deleteFavorite(word) {
    let favorites = getfavorites();
    favorites = favorites.filter(fav => fav.word !== word);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    displayFavorites();
}

// display favorites on page load
document.addEventListener('DOMContentLoaded', displayFavorites);