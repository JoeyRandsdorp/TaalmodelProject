# Leren Ballen Met Oranje

Een applicatie met een taalmodel dat voetbal uitlegt aan mensen die meekijken met WK-avonden maar het spel zelf niet goed kennen. In plaats van oninterressante, onverbonden en saaie uitleg over voetbal via google kan je met deze applicatie voetbal leren van Ronald Koeman, die tactiek en opstellingen uitlegd en Virgil van Dijk over de verdediging en het spelinzicht verteld. Bij elk antwoord zie je de foto van wie er spreekt. Daarnaast zit er een quiz in over de spelregels en het huidige Nederlands elftal om je kennis te testen.

## Wat de app doet

- Je stelt een voetbalvraag en het model kiest zelf wie het beste past om te antwoorden, Koeman of Van Dijk.
- Bij elk antwoord verschijnt de foto van de speler of coach die spreekt.
- Markdown uit het model (zoals **v etgedrukt** of een lijstje) wordt netjes getoond.
- De server houdt een chat history bij en onder elk berichtje zie je hoeveel tokens er gebruikt zijn.
- Met de quizknop start je een quiz van 10 meerkeuzevragen. Je typt eerst je naam en beantwoordt de vragen daarna met de knoppen.
- De stuurknop is inactief terwijl een bericht verwerkt wordt, zodat je niet kan spammen.

## Vereisten

- Node.js
- Een `.env` bestand in de hoofdmap met de volgende keys:

  - AZURE_OPENAI_API_VERSION
  - AZURE_OPENAI_API_INSTANCE_NAME
  - AZURE_OPENAI_API_KEY
  - AZURE_OPENAI_API_DEPLOYMENT_NAME

## Installatie

1. Clone deze repository en ga naar de projectmap.
2. Installeer de dependencies met: npm install
3. Maak het `.env` bestand aan met je eigen keys.

De frontend (`index.html`, `script.js`, `style.css` en de map `images`) moet in de map `public` staan, want de server serveert die map met `express.static("public")`.

## De app starten

Start de server met: node --env-file=.env --watch server.js

Open daarna http://localhost:3000 in je browser. Typ je vraag in de balk en klik op Stuur, of klik op Start quiz om de quiz te spelen.
