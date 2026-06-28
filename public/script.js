const prompt = document.getElementById("prompt");
const stuurButton = document.getElementById("sturen");
const quizKnop = document.getElementById("quizKnop");
const chat = document.getElementById("chat");           //html kunnen verbinden
let mode = "chat";

const spelerFotos = {
  koeman: "images/koeman.png",
  vvd: "images/vvd.png",
};


/* eerste bericht */
function showWelcome() {
  if (mode === "chat") {
    addBubble("Hey, welkom bij Leren Ballen Met Oranje! Ik ben Ronald Koeman en ik sta klaar om je te helpen voetbal te begrijpen.", "ai");
  } else {
    addBubble("Welkom bij de voetbalquiz! Klaar om je kennis te testen? Typ je naam om te beginnen.", "ai");
  }
}

/* stuurbutton */
stuurButton.addEventListener("click", (event) => {
  event.preventDefault();
  usePrompt(prompt.value);            //prompt van inputbalk sturen naar server
});

async function usePrompt(text) {
  if (text === "") return;          //geen lege berichten versturen als user

  addBubble(text, "user");          //voeg een tekstbubble toe met de input van user
  prompt.value = "";
  stuurButton.disabled = true;       //voorkom spam door knop te disablen tijdens verwerking

  const url = getUrl();             //kiest de route en beslist daarmee of de input voor quiz of chat is, meestal nietnuttig voor de quiz als je puur antwoorden geeft met de knoppen maar wel als je een vraag hebt over de vraag of meer wil weten over het antwoordt.  

  try {                                           //de fetch
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: text }),
    });

    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);   //error ding
    }

    const result = await response.json();                       //alle info van de request beschikbaar gemaakt met een variable

    showResult(result);                                    

  } catch (error) {
    console.error(error.message);
    addBubble("Er ging iets fout. Draait de server?", "ai");
  } finally {
    stuurButton.disabled = false;                             //stuurknop weer beschikbaar maken om nog een bericht te sturen
  }
}

function getUrl() {                         //quiz of chat url geven
  if (mode === "quiz") {
    return "http://localhost:3000/quiz";
  } else {
    return "http://localhost:3000/chat";
  }
}

function showResult(result) {                   //quiz of chat antwoord teruggeven
  if (mode === "chat") {
    showChatAnswer(result);
  } else {
    showQuizQuestion(result);
  }
}

/*quiz*/
quizKnop.addEventListener("click", () => {                //quizknop clickable
  if (mode === "chat") {
    mode = "quiz";                                        //als mode chat is maak mode quiz
    quizKnop.textContent = "Stop quiz";                   //knop text updaten
    prompt.placeholder = "Typ je naam om de quiz te starten";   //inputbalk updaten
  } else {
    mode = "chat";                                //omgekeerde van hierboven
    quizKnop.textContent = "Start quiz";
    prompt.placeholder = "Stel je vraag";
  }
  showWelcome();                                  //eerste bericht triggeren na mode switch
});

function showChatAnswer(result) {
  addBubble(result.antwoord, "ai", true, result.speler);    //stuur tekstbubble met het antwoord dat je geklikt hebt
  addTokens(result.tokens);
}

function showQuizQuestion(result) {                                     //vraag bericht structureren en laten zien, gebruikt de response data om te structureren
  const tekst = `${result.reaction}
    ${result.message}
    ${result.question}`;


  addBubble(tekst, "ai");               //wordt toegevoegd als bericht van de ai, niet de user
  addTokens(result.tokens);

    if (result.answers) {
    disableAllAnswerButtons();                            //wanneer je antwoordt hebt gegeven disable de andere antwoorden en wanneer er een nieuwere vraag is aangemaakt.
    addAnswerButtons(result.answers);                   //antwoord knoppen worden gemaakt
  }
}

function addAnswerButtons(answers) {            //antwoordknoppen voor quiz maken
  const answerDiv = document.createElement("div");
  answerDiv.classList.add("answers");

  answers.forEach((answer) => {
    const button = document.createElement("button");         //html elementen maken en classes toevoegen etc, voor elke antwoordenknop
    button.classList.add("answerButton");
    button.textContent = `${answer.label}) ${answer.text}`;

    button.addEventListener("click", () => {  //eventlistener toevoegen die antwoord van de knop doorstuurt naar de server
      disableAllAnswerButtons();   //geen dubbelle antwoorden
      usePrompt(answer.text);
    });

    answerDiv.appendChild(button);
  });

  chat.appendChild(answerDiv);
  chat.scrollTop = chat.scrollHeight;
}

function disableAllAnswerButtons() {               
  document
    .querySelectorAll(".answerButton")
    .forEach((button) => (button.disabled = true));
}

/* chat code */

function addBubble(text, zender, markdown = false, speler = null) {  //bubble element aangemaakt
  const row = document.createElement("div");
  row.classList.add("bubbleRow", zender);

  if (speler && spelerFotos[speler]) {
    const spelerPlaatje = document.createElement("img");     //creeer de speler/coach die spreekt en plaats die in de de bubblerow naast de ai.bubble
    spelerPlaatje.classList.add("spelerPlaatje");
    spelerPlaatje.src = spelerFotos[speler];
    spelerPlaatje.alt = speler;
    row.appendChild(spelerPlaatje);
  }

  const bubble = document.createElement("div");
  bubble.classList.add("bubble", zender);

  if (markdown) {                                   //markdown toevoegen
    bubble.innerHTML = marked.parse(text);
  } else {
    bubble.textContent = text;
  }

  row.appendChild(bubble);                    //alles toevoegen
  chat.appendChild(row);
  chat.scrollTop = chat.scrollHeight;          //scroll
}

function addTokens(tokens) {                              //tokens toevoegen
  const label = document.createElement("div");
  label.classList.add("tokens");
  label.textContent = `tokens: ${tokens}`;
  chat.appendChild(label);
  chat.scrollTop = chat.scrollHeight;
}

showWelcome(); 