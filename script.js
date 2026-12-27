// 1. Access HTML elements

const promptInput = document.getElementById("prompt");

const sendButton = document.getElementById("send-btn");

const messages = document.getElementById("messages");

const welcome = document.getElementById("welcome");

const conversation =
    document.getElementById("conversation");

const newChatButton =
    document.getElementById("new-chat");

const historyItem =
    document.getElementById("history");

const suggestions =
    document.querySelectorAll(".suggestion");


// 2. Application state

let isThinking = false;

let replyTimer = null;

let messageCount = 0;


// 3. Function to display messages

function addMessage(text, role) {

    const message = document.createElement("div");

    message.classList.add("message");

    if (role === "user") {

        message.classList.add("user-message");

    } else {

        message.classList.add("ai-message");

        const name = document.createElement("span");

        name.classList.add("message-name");

        name.textContent = "✦ PavanX AI";

        message.appendChild(name);
    }

    const content = document.createElement("span");

    content.textContent = text;

    message.appendChild(content);

    messages.appendChild(message);

    conversation.scrollTop =
        conversation.scrollHeight;

    return message;
}


// 4. Simulated AI response function

function getAIResponse(userMessage) {

    const text = userMessage.toLowerCase();

    if (text.includes("who are you")) {

        return "I am PavanX AI, your personal AI assistant.";

    } else if (
        text.includes("hello") ||
        text === "hi"
    ) {

        return "Hello! How can I help you today?";

    } else if (text.includes("javascript")) {

        return "JavaScript is a programming language used to make websites interactive.";

    } else if (text.includes("html")) {

        return "HTML stands for HyperText Markup Language. It defines the structure of webpages.";

    } else if (text.includes("css")) {

        return "CSS stands for Cascading Style Sheets. It controls website appearance and layout.";

    } else if (text.includes("coding")) {

        return "Start learning HTML, CSS and JavaScript. Practise daily and build small projects.";

    } else if (
        text.includes("network") ||
        text.includes("internet") ||
        text.includes("it issues")
    ) {

        return "Basic troubleshooting steps:\n1. Check your connection.\n2. Verify IP configuration.\n3. Test the default gateway.\n4. Check DNS connectivity.";

    } else if (text.includes("learn")) {

        return "Choose a skill, study the fundamentals and practise with real projects.";

    } else if (text.includes("ideas")) {

        return "Project ideas:\n1. AI chatbot\n2. Expense tracker\n3. IT asset management\n4. Portfolio website";

    } else if (text.includes("thank")) {

        return "You're welcome! Keep learning and practising.";

    } else {

        return "I am currently a rule-based chatbot. A real AI model will be connected in a future version.";
    }
}


// 5. Send message function

function sendMessage() {

    const userMessage = promptInput.value.trim();

    if (userMessage === "" || isThinking) {

        return;
    }

    welcome.style.display = "none";

    addMessage(userMessage, "user");

    messageCount++;

    if (messageCount === 1) {

        historyItem.textContent =
            userMessage.substring(0, 30);
    }

    promptInput.value = "";

    isThinking = true;

    sendButton.disabled = true;

    const typingMessage =
        addMessage("Thinking...", "ai");

    typingMessage.classList.add("typing");

    replyTimer = setTimeout(function () {

        typingMessage.remove();

        const response =
            getAIResponse(userMessage);

        addMessage(response, "ai");

        isThinking = false;

        sendButton.disabled = false;

        replyTimer = null;

        promptInput.focus();

    }, 800);
}


// 6. Send button click event

sendButton.addEventListener("click", sendMessage);


// 7. Enter key functionality

promptInput.addEventListener("keydown", function (event) {

    if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
    ) {

        event.preventDefault();

        sendMessage();
    }
});


// 8. Suggestion button functionality

suggestions.forEach(function (button) {

    button.addEventListener("click", function () {

        promptInput.value = button.dataset.prompt;

        promptInput.focus();
    });
});


// 9. New Chat functionality

newChatButton.addEventListener("click", function () {

    clearTimeout(replyTimer);

    replyTimer = null;

    messages.replaceChildren();

    welcome.style.display = "";

    promptInput.value = "";

    historyItem.textContent = "No conversations yet";

    messageCount = 0;

    isThinking = false;

    sendButton.disabled = false;

    promptInput.focus();
});


// 10. Development console message

console.log("PavanX AI initialized successfully!");
