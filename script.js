const button = document.getElementById('witzHerBtn');
const jokeBox = document.getElementById('jokeBox');

let witze = [];

// Einmal beim Laden der Seite ausführen
async function ladeWitze() {
    try {
        const response = await fetch('witze.json', {
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error('Fehler beim Laden der JSON-Datei');
        }

        // Aktuelle Daten aus witze.json laden
        witze = await response.json();

        // Alle Witze beim Seitenstart in localStorage speichern
        // Dabei wird der bisherige localStorage-Inhalt überschrieben.
        localStorage.setItem('witze_daten', JSON.stringify(witze));

        console.log('Witze aktualisiert:', witze);

    } catch (error) {
        console.error('Witze konnten nicht geladen werden:', error);

        // Falls die JSON-Datei nicht geladen werden kann:
        // lokale Daten als Ersatz nutzen
        const lokaleWitze = localStorage.getItem('witze_daten');

        if (lokaleWitze) {
            witze = JSON.parse(lokaleWitze);
        }
    }
}

// Direkt beim Öffnen / Neuladen der Seite aufrufen
ladeWitze();

button.addEventListener('click', () => {
    if (witze.length === 0) {
        jokeBox.innerHTML = `<p>Sorry, die Witze konnten nicht geladen werden.</p>`;
        return;
    }

    // Ungelesene Witze ermitteln
    let ungeleseneWitze = witze.filter(witz => !witz.gelesen);

    // Wenn alle gelesen sind, alle wieder freigeben
    if (ungeleseneWitze.length === 0) {
        witze.forEach(witz => {
            witz.gelesen = false;
        });

        ungeleseneWitze = witze;
    }

    // Zufälligen Witz wählen
    const randomWitz = ungeleseneWitze[
        Math.floor(Math.random() * ungeleseneWitze.length)
    ];

    // Als gelesen markieren
    randomWitz.gelesen = true;

    // Aktualisierte Daten speichern
    localStorage.setItem('witze_daten', JSON.stringify(witze));

    // Witz anzeigen
    jokeBox.innerHTML = `<p>${randomWitz.joke}</p>`;

    // Vorlese-Button erstellen
    const ttsButton = document.createElement('button');
    ttsButton.id = 'ttsButton';
    ttsButton.textContent = '🔊 Vorlesen';

    jokeBox.appendChild(ttsButton);

    ttsButton.addEventListener('click', () => {
        const utterance = new SpeechSynthesisUtterance(randomWitz.joke);

        utterance.lang = 'de-DE';
        utterance.rate = 1.0;
        utterance.pitch = 1.5;

        speechSynthesis.cancel();
        speechSynthesis.speak(utterance);
    });
});