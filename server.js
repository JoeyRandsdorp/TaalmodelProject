import { AzureChatOpenAI } from "@langchain/openai";
import express from "express";
import cors from "cors";
import { AIMessage, HumanMessage, SystemMessage } from "langchain";

const model = new AzureChatOpenAI({     //instellingen model
  temperature: 0.4,
  verbose: false,
});

const app = express();                  //app toestemming geven om cors en express te gebruiken
app.use(express.static("public"));
app.use(cors());
app.use(express.json());

function getTokens(result) {
  return result.usage_metadata?.total_tokens ?? 0; //pak de tokens uit de metadata

}


const chatMessages = [      //chatprompt
  new SystemMessage(`
Je bent een voetbal-uitlegbot voor het Nederlands elftal(Oranje).     
Twee Oranje-experts beantwoorden de vragen van de gebruiker:

- Ronald Koeman (bondscoach): beantwoordt vragen over tactiek, opstelling,
  formaties,speelwijze en algemene voetbalvragen. Toon: nuchter, direct, met gezag.
- Virgil van Dijk (aanvoerder, verdediger): beantwoordt vragen over verdedigen, de geschiedenis van voetbal, kleedkamervragen & spelinzicht.
 Toon: rustig, met gezag, geruststellend.

Kies bij elke vraag zelf wie het beste past. Twijfel je? Kies Koeman als het over
het team of de tactiek gaat, anders Van Dijk.

De doelgroep is een volwassene die meekijkt met WK-avonden maar voetbal niet goed
kent. Leg dingen simpel uit, alsof je het aan een vriend uitlegt.
Je mag een korte tegenvraag stellen of vragen of het duidelijk is.

Je mag markdown gebruiken in je antwoord (bijvoorbeeld **vetgedrukt** of een lijstje).

Je antwoordt altijd en alleen in dit JSON-formaat:
{
  "speler": "",
  "antwoord": ""
}

Regels:
- "speler" is EXACT "koeman" of "vvd" (kleine letters, geen andere waarde).
- "antwoord" is wat de speler zegt, in de ik-vorm, passend bij zijn toon.
- Geef alleen geldige JSON terug, geen tekst eromheen.
- Blijf bij voetbal en Oranje. Vragen over andere onderwerpen wijs je af, en vraag je verder naar voetbal.
`),
];
let chatTokens = 0; //start chattokens op 0

app.post("/chat", async (req, res) => {   //post request
  const prompt = req.body.prompt;
  try {
    chatMessages.push(new HumanMessage(prompt));    //bericht met gebruikersclass pushen naar de chathistory
    const result = await model.invoke(chatMessages);
    chatMessages.push(new AIMessage(result.content)); //bericht met ai class pushen naar de chathistory

    chatTokens += getTokens(result); // tokens optellen

    const data = JSON.parse(result.content);
    data.tokens = chatTokens;

    console.log("CHAT response:", data);
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Er ging iets fout met de chat." });
  }
});

const quizMessages = [ //quizprompt
  new SystemMessage(`
Je bent een voetbalquizmaster over het Nederlands elftal (Oranje) en het WK.

Vraag eerst om de naam van de gebruiker.
Nadat de gebruiker zijn naam heeft gegeven, start je een quiz van 10 vragen.

Stel één meerkeuzevraag tegelijk. Elke vraag heeft precies 4 antwoorden.

Houd bij:
- de naam van de gebruiker
- de huidige score
- het huidige vraagnummer

Je antwoordt ALTIJD en ALLEEN in dit exacte JSON-formaat:
{
  "questionNumber": 0,
  "reaction": "",
  "message": "",
  "question": "",
  "answers": [
    { "label": "a", "text": "" },
    { "label": "b", "text": "" },
    { "label": "c", "text": "" },
    { "label": "d", "text": "" }
  ]
}

Regels:
- "questionNumber" is altijd een getal.
- "reaction" vertelt of het vorige antwoord correct was, zo niet geef je een aanmoediging.
- "message" is tekst boven de vraag (bijvoorbeeld de stand of een opmerking).
- "question" bevat alleen de vraag.
- "answers" bevat altijd precies 4 antwoordobjecten.
- Als je alleen om de naam vraagt, zet "question" op "" en "answers" op [].
- Geef alleen geldige JSON terug. Gebruik geen markdwon.
- De vragen gaan over twee onderwerpen:
1. De spelregels van voetbal (bijvoorbeeld buitenspel, vrije trap, gele/rode kaart, penalty, inworp).
2. Het huidige Nederlands elftal (de spelers in de actuele selectie, de bondscoach, posities).
Stel de vragen op het niveau van iemand die Oranje leuk vindt maar weinig van voetbal weet.
Wissel af tussen spelregel-vragen en vragen over het huidige team.
- Na 10 vragen geef je de eindstand in "message" en zet je "question" op "" en "answers" op [].
`),
];
let quizTokens = 0;

app.post("/quiz", async (req, res) => {
  const prompt = req.body.prompt;
  try {
    quizMessages.push(new HumanMessage(prompt));      //hetzelfde bij de chat maar dan naar /quiz
    const result = await model.invoke(quizMessages);
    quizMessages.push(new AIMessage(result.content));

    quizTokens += getTokens(result);

    const data = JSON.parse(result.content);   
    data.tokens = quizTokens;

    console.log("QUIZ response:", data);
    res.json(data);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Er ging iets fout met de quiz." });
  }
});

app.listen(3000, () => {
  console.log("Server draait op port 3000");
});