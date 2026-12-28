
// ======================================
// PAVANX AI - DAY 4
// PERSISTENT CHAT MANAGEMENT
// ======================================


// 1. Access HTML elements

const promptInput =
    document.getElementById("prompt");

const sendButton =
    document.getElementById("send-btn");

const messages =
    document.getElementById("messages");

const welcome =
    document.getElementById("welcome");

const conversation =
    document.getElementById("conversation");

const newChatButton =
    document.getElementById("new-chat");

const historyList =
    document.getElementById("history");

const storageStatus =
    document.getElementById("storage-status");

const suggestions =
    document.querySelectorAll(".suggestion");


// 2. Application state

const STORAGE_KEY = "pavanx_ai_chats";

let chats = [];

let activeChatId = null;

let isThinking = false;

let replyTimer = null;


// 3. Save conversations

function saveChats() {

    try {

        const data = {
            chats: chats,
            activeChatId: activeChatId
        };

        const jsonData = JSON.stringify(data);

        localStorage.setItem(
            STORAGE_KEY,
            jsonData
        );

        storageStatus.textContent =
            "Conversations saved on this device.";

    } catch (error) {

        storageStatus.textContent =
            "Unable to save conversations.";

        console.error("Storage error:", error);
    }
}


// 4. Load saved conversations

function loadChats() {

    try {

        const savedData =
            localStorage.getItem(STORAGE_KEY);

        if (savedData === null) {
            return;
        }

        const data = JSON.parse(savedData);

        if (!data || !Array.isArray(data.chats)) {
            throw new Error("Invalid chat data");
        }

        chats = data.chats.filter(function (chat) {

            return chat &&
                typeof chat.id === "string" &&
                typeof chat.title === "string" &&
                Array.isArray(chat.messages) &&
                chat.messages.every(function (msg) {

                    return msg &&
                        typeof msg.content === "string" &&
                        (
                            msg.role === "user" ||
                            msg.role === "assistant"
                        );
                });
        });

        activeChatId = chats.some(function (chat) {

            return chat.id === data.activeChatId;

        }) ? data.activeChatId : null;

        storageStatus.textContent =
            "Saved conversations loaded.";

    } catch (error) {

        chats = [];

        activeChatId = null;

        storageStatus.textContent =
            "Unable to load saved conversations.";

        console.error("Loading error:", error);
    }
}


// 5. Find the active conversation

function getActiveChat() {

    return chats.find(function (chat) {

        return chat.id === activeChatId;
    });
}


// 6. Create a new conversation

function createChat(firstMessage) {

    const chat = {
        id: crypto.randomUUID(),
        title: firstMessage.substring(0, 35),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: []
    };

    chats.unshift(chat);

    activeChatId = chat.id;

    saveChats();

    renderHistory();

    return chat;
}


// 7. Cancel pending simulated responses

function cancelReply() {

    clearTimeout(replyTimer);

    replyTimer = null;

    isThinking = false;

    sendButton.disabled = false;
}


// 8. Start a new chat

function newChat() {

    cancelReply();

    activeChatId = null;

    promptInput.value = "";

    renderMessages();

    renderHistory();

    saveChats();

    promptInput.focus();
}


// 9. Open an existing conversation

function openChat(chatId) {

    if (chatId === activeChatId) {
        return;
    }

    cancelReply();

    activeChatId = chatId;

    promptInput.value = "";

    renderMessages();

    renderHistory();

    saveChats();
}


// 10. Rename a conversation

function renameChat(chatId) {

    const chat = chats.find(function (item) {

        return item.id === chatId;
    });

    if (!chat) {
        return;
    }

    const newTitle = window.prompt(
        "Enter a new conversation title:",
        chat.title
    );

    if (newTitle === null) {
        return;
    }

    const cleanTitle = newTitle.trim();

    if (cleanTitle === "") {
        return;
    }

    chat.title = cleanTitle.substring(0, 80);

    saveChats();

    renderHistory();
}


// 11. Delete a conversation

function deleteChat(chatId) {

    const confirmed = window.confirm(
        "Delete this conversation permanently?"
    );

    if (!confirmed) {
        return;
    }

    if (activeChatId === chatId) {

        cancelReply();

        activeChatId = null;

        promptInput.value = "";
    }

    chats = chats.filter(function (chat) {

        return chat.id !== chatId;
    });

    saveChats();

    renderHistory();

    if (activeChatId === null) {
        renderMessages();
    }
}


// 12. Copy an AI response

async function copyResponse(text, button) {

    try {

        await navigator.clipboard.writeText(text);

        button.textContent = "Copied!";

        storageStatus.textContent =
            "Response copied to clipboard.";

        setTimeout(function () {

            button.textContent = "Copy response";

        }, 1500);

    } catch (error) {

        storageStatus.textContent =
            "Copy unavailable. Select the text manually.";

        console.error("Clipboard error:", error);
    }
}


// 13. Display a chat message

function addMessage(text, role, temporary = false) {

    const message =
        document.createElement("div");

    message.classList.add("message");

    if (role === "user") {

        message.classList.add("user-message");

    } else {

        message.classList.add("ai-message");

        const name =
            document.createElement("span");

        name.classList.add("message-name");

        name.textContent = "✦ PavanX AI";

        message.appendChild(name);
    }

    const content =
        document.createElement("span");

    content.textContent = text;

    message.appendChild(content);

    if (role === "assistant" && !temporary) {

        const copyButton =
            document.createElement("button");

        copyButton.type = "button";

        copyButton.classList.add("copy-btn");

        copyButton.textContent = "Copy response";

        copyButton.addEventListener(
            "click",
            function () {

                copyResponse(text, copyButton);
            }
        );

        message.appendChild(copyButton);
    }

    messages.appendChild(message);

    conversation.scrollTop =
        conversation.scrollHeight;

    return message;
}


// 14. Display saved messages

function renderMessages() {

    messages.replaceChildren();

    const chat = getActiveChat();

    if (!chat) {

        welcome.style.display = "";

        return;
    }

    welcome.style.display = "none";

    chat.messages.forEach(function (message) {

        addMessage(
            message.content,
            message.role
        );
    });

    conversation.scrollTop =
        conversation.scrollHeight;
}


// 15. Display chat history

function renderHistory() {

    historyList.replaceChildren();

    if (chats.length === 0) {

        const empty =
            document.createElement("p");

        empty.classList.add("history-item");

        empty.textContent =
            "No conversations yet";

        historyList.appendChild(empty);

        return;
    }

    chats.forEach(function (chat) {

        const item =
            document.createElement("div");

        item.classList.add("chat-item");

        if (chat.id === activeChatId) {

            item.classList.add("active");
        }

        // Conversation title

        const title =
            document.createElement("button");

        title.type = "button";

        title.classList.add("chat-title");

        title.textContent = chat.title;

        title.title = chat.title;

        title.addEventListener(
            "click",
            function () {

                openChat(chat.id);
            }
        );

        // Action controls

        const actions =
            document.createElement("div");

        actions.classList.add("chat-actions");

        // Rename button

        const renameButton =
            document.createElement("button");

        renameButton.type = "button";

        renameButton.classList.add("action-btn");

        renameButton.textContent = "Rename";

        renameButton.addEventListener(
            "click",
            function () {

                renameChat(chat.id);
            }
        );

        // Delete button

        const deleteButton =
            document.createElement("button");

        deleteButton.type = "button";

        deleteButton.classList.add(
            "action-btn",
            "delete-btn"
        );

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener(
            "click",
            function () {

                deleteChat(chat.id);
            }
        );

        // Combine HTML elements

        actions.appendChild(renameButton);

        actions.appendChild(deleteButton);

        item.appendChild(title);

        item.appendChild(actions);

        historyList.appendChild(item);
    });
}


// 16. Simulated AI knowledge

function getAIResponse(userMessage) {

    const text = userMessage.toLowerCase();

    if (text.includes("who developed you")) {

        return "I was developed by Pavan Kumar.";

    } else if (text.includes("who are you")) {

        return "I am PavanX AI, your personal assistant.";

    } else if (
        text.includes("hello") ||
        text === "hi"
    ) {

        return "Hello! How can I help you today?";

    } else if (text.includes("javascript")) {

        return "JavaScript is used to create interactive websites.";

    } else if (text.includes("html")) {

        return "HTML defines the structure of webpages.";

    } else if (text.includes("css")) {

        return "CSS controls website design and layout.";

    } else if (text.includes("python")) {

        return "Python is widely used in AI, automation and backend development.";

    } else if (text.includes("json")) {

        return "JSON stands for JavaScript Object Notation. It stores and exchanges structured data.";

    } else if (
        text.includes("storage") ||
        text.includes("memory")
    ) {

        return "Local Storage saves conversations on your device, even after refreshing the browser.";

    } else if (
        text.includes("network") ||
        text.includes("internet") ||
        text.includes("it issues")
    ) {

        return "Check network connectivity, IP configuration, default gateway and DNS settings.";

    } else if (text.includes("ideas")) {

        return "Project ideas:\n1. AI chatbot\n2. Asset management\n3. Finance tracker";

    } else if (text.includes("what is the time")) {

        const time = new Date().toLocaleTimeString(
            "en-IN",
            { timeZone: "Asia/Kolkata" }
        );

        return "The current time in India is " + time;

    } else if (
        text.includes("coding") ||
        text.includes("learn")
    ) {

        return "Study the fundamentals and practise through real projects.";

    } else if (text.includes("thank")) {

        return "You're welcome! Keep learning.";

    } else {

        return "I am currently a rule-based chatbot. A real AI model will be integrated later.";
    }
}


// 17. Send message

function sendMessage() {

    const userMessage =
        promptInput.value.trim();

    if (userMessage === "" || isThinking) {
        return;
    }

    let chat = getActiveChat();

    if (!chat) {

        chat = createChat(userMessage);
    }

    const targetChatId = chat.id;

    chat.messages.push({

        role: "user",

        content: userMessage,

        timestamp: new Date().toISOString()
    });

    chat.updatedAt = new Date().toISOString();

    promptInput.value = "";

    saveChats();

    renderMessages();

    isThinking = true;

    sendButton.disabled = true;

    const typingMessage = addMessage(
        "Thinking...",
        "assistant",
        true
    );

    typingMessage.classList.add("typing");

    replyTimer = setTimeout(function () {

        const targetChat = chats.find(
            function (item) {

                return item.id === targetChatId;
            }
        );

        if (
            targetChat &&
            activeChatId === targetChatId
        ) {

            const response =
                getAIResponse(userMessage);

            targetChat.messages.push({

                role: "assistant",

                content: response,

                timestamp: new Date().toISOString()
            });

            targetChat.updatedAt =
                new Date().toISOString();

            saveChats();

            renderMessages();
        }

        isThinking = false;

        sendButton.disabled = false;

        replyTimer = null;

        promptInput.focus();

    }, 800);
}


// 18. Button and keyboard events

sendButton.addEventListener(
    "click",
    sendMessage
);

newChatButton.addEventListener(
    "click",
    newChat
);

promptInput.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.isComposing
        ) {

            event.preventDefault();

            sendMessage();
        }
    }
);

suggestions.forEach(function (button) {

    button.addEventListener(
        "click",
        function () {

            promptInput.value =
                button.dataset.prompt;

            promptInput.focus();
        }
    );
});


// 19. Initialize the application

loadChats();

renderHistory();

renderMessages();

console.log(
    "PavanX AI Day 4 initialized successfully!"
);
