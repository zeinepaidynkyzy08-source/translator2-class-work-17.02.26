const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const resultDiv = document.getElementById('result');
const fontSelect = document.getElementById('font-family');
const darkModeToggle = document.getElementById('dark-mode');

fontSelect.addEventListener('change', () => {
    document.body.className = fontSelect.value === 'serif' ? 'serif-font' : 'sans-serif-font';
});

darkModeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark');
});

async function getWordData(word) {
    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        if (!response.ok) throw new Error('Word not found');
        const data = await response.json();
        renderResult(data[0]);
    } catch (err) {
        resultDiv.innerHTML = `<p style="text-align:center; margin-top:50px;">😕 Word not found, try another.</p>`;
    }
}

function renderResult(data) {
    // 1. Берем данные из объекта по одному (без сложных скобок)
    var word = data.word;
    var phonetic = data.phonetic;
    var meanings = data.meanings;
    var sourceUrls = data.sourceUrls;

    // 2. Создаем переменную, куда будем складывать кусочки HTML для определений
    var meaningsHtml = "";

    // 3. Используем обычный цикл 'for', чтобы пройтись по всем значениям (meanings)
    for (var i = 0; i < meanings.length; i++) {
        var m = meanings[i]; // Текущее значение

        // Добавляем заголовок (часть речи) и слово Meaning
        meaningsHtml = meaningsHtml + '<div class="part-of-speech">' + m.partOfSpeech + '</div>';
        meaningsHtml = meaningsHtml + '<p class="meaning-title">Meaning</p>';
        meaningsHtml = meaningsHtml + '<ul>';

        // 4. Еще один цикл, чтобы выписать все определения (definitions)
        for (var j = 0; j < m.definitions.length; j++) {
            var d = m.definitions[j];
            meaningsHtml = meaningsHtml + '<li>' + d.definition + '</li>';
        }
        meaningsHtml = meaningsHtml + '</ul>';

        // 5. Проверяем синонимы через обычный 'if'
        if (m.synonyms.length > 0) {
            // Берем первые три синонима и просто соединяем их
            var synonymsText = m.synonyms.slice(0, 3).join(', ');
            meaningsHtml = meaningsHtml + '<p class="synonyms">Synonyms <span>' + synonymsText + '</span></p>';
        }
    }

    // 6. Собираем финальный результат и вставляем на страницу
    // Если фонетики нет, запишем пустую строку ""
    var displayPhonetic = phonetic;
    if (!phonetic) {
        displayPhonetic = "";
    }

    resultDiv.innerHTML = `
        <div class="word-header">
            <div>
                <h1>${word}</h1>
                <p class="phonetic">${displayPhonetic}</p>
            </div>
            <button class="play-btn" onclick="playSound('${word}')">
                <div class="play-icon"></div>
            </button>
        </div>
        ${meaningsHtml}
        <hr style="margin: 40px 0 20px; border: 0; border-top: 1px solid #e9e9e9;">
        <p style="font-size: 14px; color: #757575;">Source: 
            <a href="${sourceUrls[0]}" target="_blank" style="color: #2d2d2d;">${sourceUrls[0]}</a>
        </p>
    `;
}

function playSound(text){
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
}

searchBtn.addEventListener('click', () => getWordData(searchInput.value));
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getWordData(searchInput.value);
});