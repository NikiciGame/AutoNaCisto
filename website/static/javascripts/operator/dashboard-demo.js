const botPanel = document.querySelector(".bot-chat-panel");
const botMessages = document.querySelector(".bot-chat-messages");
const botClose = document.querySelector(".bot-chat-close");
const botActionBar = document.querySelector(".bot-chat-actions");
const demoStart = document.querySelector("[data-demo-start]");

let activeRun = 0;

const openingMessages = [
  {
    sender: "customer",
    text: "Dobrý den, koupil jsem ojeté SUV. Interiér smrdí po psovi, jsou tam chlupy a fleky na zadních sedačkách. Ideálně tento týden v okolí Prahy 5. Rozpočet kolem 3 000 Kč."
  },
  {
    sender: "agent",
    text: "Shrnutí poptávky: SUV, Praha 5, tento týden, pes, zápach, chlupy a fleky. Doporučená služba: čištění interiéru + tepování + ozon. Rozpočet: 2 500-4 000 Kč."
  },
  {
    sender: "agent",
    text: "Návrh odpovědi: Dobrý den, podle popisu doporučujeme čištění interiéru, tepování sedaček a ozon. Máme volno ve středu 16:00 nebo v pátek 10:00. Orientační cena je 2 900-3 600 Kč podle stavu interiéru."
  }
];

const stepMessages = {
  "send-reply": [
    {
      sender: "company",
      text: "Dobrý den, podle popisu doporučujeme čištění interiéru, tepování sedaček a ozon. Máme volno ve středu 16:00 nebo v pátek 10:00. Orientační cena je 2 900-3 600 Kč podle stavu interiéru."
    },
    {
      sender: "customer",
      text: "Děkuji, pátek 10:00 by mi vyhovoval."
    }
  ],
  confirm: [
    {
      sender: "company",
      text: "Potvrzuji pátek 10:00. Finální cenu upřesníme podle stavu interiéru před začátkem práce."
    },
    {
      sender: "agent",
      text: "Poptávka připravena k ověření: pátek 10:00 · interiér + tepování + ozon · orientačně 2 900-3 600 Kč."
    }
  ]
};

function delay(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function getSenderLabel(sender) {
  const labels = {
    customer: "Zákazník",
    company: "Vy",
    agent: "AutoNaČisto"
  };

  return labels[sender] || "AutoNaČisto";
}

function scrollMessagesToBottom() {
  if (botMessages) {
    botMessages.scrollTop = botMessages.scrollHeight;
  }
}

function createMessage(sender, text) {
  const message = document.createElement("div");
  message.className = `bot-message is-${sender}`;

  const label = document.createElement("small");
  label.textContent = getSenderLabel(sender);

  const body = document.createElement("span");
  body.textContent = text;

  message.append(label, body);
  return message;
}

function createThinkingIndicator() {
  const indicator = document.createElement("div");
  indicator.className = "bot-message is-agent bot-message--thinking";
  indicator.innerHTML = "<small>AutoNaČisto píše</small><span></span><span></span><span></span>";

  return indicator;
}

async function appendMessage(message, token) {
  if (message.sender === "agent") {
    const thinking = createThinkingIndicator();
    botMessages.appendChild(thinking);
    scrollMessagesToBottom();
    await delay(620);

    if (token !== activeRun) {
      return;
    }

    thinking.remove();
  } else {
    await delay(260);
  }

  if (token !== activeRun) {
    return;
  }

  botMessages.appendChild(createMessage(message.sender, message.text));
  scrollMessagesToBottom();
}

async function runMessages(messages, reset = false) {
  activeRun += 1;
  const token = activeRun;

  if (reset) {
    botMessages.innerHTML = "";
  }

  for (const message of messages) {
    await appendMessage(message, token);

    if (token !== activeRun) {
      return;
    }
  }
}

function openDemo() {
  if (!botPanel || !botMessages) {
    return;
  }

  botPanel.classList.add("is-open");
  runMessages(openingMessages, true);
}

function setStepButtons() {
  if (!botActionBar) {
    return;
  }

  botActionBar.querySelectorAll("[data-demo-step]").forEach((button) => {
    button.addEventListener("click", () => {
      runMessages(stepMessages[button.dataset.demoStep] || [], false);
    });
  });
}

if (demoStart) {
  demoStart.addEventListener("click", openDemo);
}

if (botClose && botPanel) {
  botClose.addEventListener("click", () => {
    botPanel.classList.remove("is-open");
  });
}

setStepButtons();
