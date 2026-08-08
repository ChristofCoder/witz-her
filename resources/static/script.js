const button = document.getElementById('witzHerBtn');
const jokeBox = document.getElementById('jokeBox');

// Hilfsfunktion, um die Witze zu laden (entweder aus dem Speicher oder vom Server)
async function getWitze() {
    const lokaleWitze = localStorage.getItem('witze_daten');
    
    if (lokaleWitze) {
        // Wenn bereits Witze im Speicher sind, gib diese zurück
        return JSON.parse(lokaleWitze);
    } else {
        // Wenn nicht, fetch sie einmalig von der JSON-Datei
        try {
            const response = await fetch('witze.json');
            if (!response.ok) throw new Error('Fehler beim Laden der JSON');
            const data = await response.json();
            
            // Zur Sicherheit: Sicherstellen, dass "gelesen" überall existiert
            const initialisierteDaten = data.map(w => ({ ...w, gelesen: w.gelesen || false }));
            
            // Im LocalStorage für die Zukunft speichern
            localStorage.setItem('witze_daten', JSON.stringify(initialisierteDaten));
            //in console ausgeben
            console.log('Witze geladen und im LocalStorage gespeichert:', initialisierteDaten);
            return initialisierteDaten;
        } catch (error) {
            console.error(error);
            return null;
        }
    }
}

button.addEventListener('click', async () => {
    let data = await getWitze();
    
    if (!data) {
        jokeBox.innerHTML = `<p>Sorry, es gab ein Problem beim Laden der Witze.</p>`;
        return;
    }

    // 1. Verfügbare (ungelesene) Witze filtern
    let ungeleseneWitze = data.filter(w => !w.gelesen);
    
    // Wenn alle gelesen wurden, setzen wir alle zurück
    if (ungeleseneWitze.length === 0) {
        data.forEach(w => w.gelesen = false);
        ungeleseneWitze = data; // Jetzt sind wieder alle verfügbar
    }

    // 2. Zufälligen Witz auswählen
    const randomWitz = ungeleseneWitze[Math.floor(Math.random() * ungeleseneWitze.length)];
    
    // Witz als gelesen markieren (wir suchen ihn per Text im Original-Array)
    const originalWitz = data.find(w => w.joke === randomWitz.joke);
    if (originalWitz) {
        originalWitz.gelesen = true;
    }

    // 3. Den aktualisierten Zustand im LocalStorage speichern!
    localStorage.setItem('witze_daten', JSON.stringify(data));

    // 4. HTML & TTS (wie gehabt)
    jokeBox.innerHTML = `<p>${randomWitz.joke}</p>`;
    
    const ttsButton = document.createElement('button');
    ttsButton.id = 'ttsButton';

    ttsButton.textContent = '🔊 Vorlesen';
    jokeBox.appendChild(ttsButton);

    ttsButton.addEventListener('click', () => {
        const jokeText = jokeBox.querySelector('p').textContent;

        const utterance = new SpeechSynthesisUtterance(jokeText);
        utterance.lang = 'de-DE';
        
        const voices = speechSynthesis.getVoices();
        console.log('Verfügbare Stimmen:', voices);
        const germanVoice = voices.find(voice => voice.name === 'Eddy (Deutsch (Deutschland))')
        if (germanVoice) utterance.voice = germanVoice;
        
        utterance.rate = 1.0;
        utterance.pitch = 1.5;
        
        speechSynthesis.cancel(); 
        speechSynthesis.speak(utterance);
    });
});