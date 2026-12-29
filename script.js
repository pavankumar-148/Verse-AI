

// 1. HTML ELEMENTS

const promptInput = document.getElementById("prompt");
const sendButton = document.getElementById("send-btn");
const stopButton = document.getElementById("stop-btn");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const conversation = document.getElementById("conversation");
const newChatButton = document.getElementById("new-chat");
const historyList = document.getElementById("history");
const storageStatus = document.getElementById("storage-status");
const searchInput = document.getElementById("search-chat");
const themeButton = document.getElementById("theme-btn");
const exportButton = document.getElementById("export-btn");
const importButton = document.getElementById("import-btn");
const importFile = document.getElementById("import-file");
const menuButton = document.getElementById("menu-btn");
const sidebar = document.querySelector(".sidebar");
const suggestions = document.querySelectorAll(".suggestion");


// 2. APPLICATION STATE

const STORAGE_KEY = "Verse_ai_chats";
const THEME_KEY = "Verse_ai_theme";

let chats = [];
let activeChatId = null;
let isThinking = false;
let replyTimer = null;


// 3. STATUS MESSAGE

function showStatus(text) {

    storageStatus.textContent = text;
}


// 4. VALIDATE SAVED CHAT DATA

function isValidChat(chat) {

    return (
        chat &&
        typeof chat.id === "string" &&
        typeof chat.title === "string" &&
        Array.isArray(chat.messages) &&
        chat.messages.every(function (message) {

            return (
                message &&
                typeof message.content === "string" &&
                (
                    message.role === "user" ||
                    message.role === "assistant"
                )
            );
        })
    );
}


// 5. SAVE CONVERSATIONS

function saveChats() {

    try {

        const data = {
            chats: chats,
            activeChatId: activeChatId
        };

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(data)
        );

        showStatus("Conversations saved locally.");

        return true;

    } catch (error) {

        showStatus("Unable to save conversations.");

        console.error(error);

        return false;
    }
}


// 6. LOAD CONVERSATIONS

function loadChats() {

    try {

        const savedData =
            localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            return;
        }

        const data = JSON.parse(savedData);

        if (!data || !Array.isArray(data.chats)) {

            throw new Error("Invalid saved data");
        }

        chats = data.chats.filter(isValidChat);

        const seenIds = new Set();

        chats = chats.filter(function (chat) {

            if (seenIds.has(chat.id)) {
                return false;
            }

            seenIds.add(chat.id);

            return true;
        });

        activeChatId = chats.some(function (chat) {

            return chat.id === data.activeChatId;

        }) ? data.activeChatId : null;

        showStatus("Saved conversations loaded.");

    } catch (error) {

        chats = [];

        activeChatId = null;

        showStatus("Unable to load saved conversations.");

        console.error(error);
    }
}


// 7. GET ACTIVE CHAT

function getActiveChat() {

    return chats.find(function (chat) {

        return chat.id === activeChatId;
    });
}


// 8. GENERATE UNIQUE ID

function generateId() {

    if (typeof crypto.randomUUID === "function") {

        return crypto.randomUUID();
    }

    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);
}


// 9. CREATE NEW CONVERSATION

function createChat(firstMessage) {

    const chat = {

        id: generateId(),

        title: firstMessage.substring(0, 35),

        createdAt: new Date().toISOString(),

        updatedAt: new Date().toISOString(),

        messages: []
    };

    chats.unshift(chat);

    activeChatId = chat.id;

    searchInput.value = "";

    return chat;
}


// 10. CLOSE MOBILE SIDEBAR

function closeSidebar() {

    sidebar.classList.remove("open");

    menuButton.setAttribute(
        "aria-expanded",
        "false"
    );
}


// 11. STOP RESPONSE

function stopResponse(notify = false) {

    clearTimeout(replyTimer);

    replyTimer = null;

    isThinking = false;

    sendButton.disabled = false;

    stopButton.hidden = true;

    document.querySelectorAll(".typing")
        .forEach(function (element) {

            element.remove();
        });

    if (notify) {

        showStatus("Response stopped.");

        renderMessages();
    }
}


// 12. NEW CHAT

function newChat() {

    stopResponse();

    activeChatId = null;

    promptInput.value = "";

    searchInput.value = "";

    resizeInput();

    renderHistory();

    renderMessages();

    saveChats();

    closeSidebar();

    promptInput.focus();
}


// 13. OPEN EXISTING CHAT

function openChat(chatId) {

    if (chatId === activeChatId) {

        closeSidebar();

        return;
    }

    stopResponse();

    activeChatId = chatId;

    promptInput.value = "";

    resizeInput();

    renderHistory();

    renderMessages();

    saveChats();

    closeSidebar();
}


// 14. RENAME CHAT

function renameChat(chatId) {

    const chat = chats.find(function (item) {

        return item.id === chatId;
    });

    if (!chat) {
        return;
    }

    const title = window.prompt(
        "Enter a new conversation name:",
        chat.title
    );

    if (title === null || !title.trim()) {
        return;
    }

    chat.title = title.trim().substring(0, 80);

    saveChats();

    renderHistory();
}


// 15. DELETE CHAT

function deleteChat(chatId) {

    const confirmed = window.confirm(
        "Delete this conversation permanently?"
    );

    if (!confirmed) {
        return;
    }

    if (activeChatId === chatId) {

        stopResponse();

        activeChatId = null;

        promptInput.value = "";

        resizeInput();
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


// 16. CREATE REUSABLE BUTTON

function createButton(text, className, action) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = text;

    button.className = className;

    button.addEventListener("click", action);

    return button;
}


// 17. RENDER CHAT HISTORY

function renderHistory() {

    historyList.replaceChildren();

    const searchText =
        searchInput.value.trim().toLowerCase();

    const filteredChats = chats.filter(function (chat) {

        return chat.title
            .toLowerCase()
            .includes(searchText);
    });

    if (filteredChats.length === 0) {

        const empty = document.createElement("p");

        empty.className = "history-item";

        empty.textContent = searchText
            ? "No matching conversations"
            : "No conversations yet";

        historyList.appendChild(empty);

        return;
    }

    filteredChats.forEach(function (chat) {

        const item = document.createElement("div");

        item.className = "chat-item";

        if (chat.id === activeChatId) {

            item.classList.add("active");
        }

        const title = createButton(
            chat.title,
            "chat-title",
            function () {

                openChat(chat.id);
            }
        );

        title.title = chat.title;

        const actions = document.createElement("div");

        actions.className = "chat-actions";

        const renameButton = createButton(
            "Rename",
            "action-btn",
            function () {

                renameChat(chat.id);
            }
        );

        const deleteButton = createButton(
            "Delete",
            "action-btn delete-btn",
            function () {

                deleteChat(chat.id);
            }
        );

        actions.append(renameButton, deleteButton);

        item.append(title, actions);

        historyList.appendChild(item);
    });
}


// 18. COPY RESPONSE OR CODE

async function copyResponse(text, button) {

    try {

        await navigator.clipboard.writeText(text);

        const originalText = button.textContent;

        button.textContent = "Copied!";

        button.disabled = true;

        showStatus("Copied to clipboard.");

        setTimeout(function () {

            button.textContent = originalText;

            button.disabled = false;

        }, 1500);

    } catch (error) {

        showStatus(
            "Clipboard unavailable. Copy the text manually."
        );

        console.error(error);
    }
}


// 19. INLINE MARKDOWN FORMATTING

function renderInline(text, container) {

    const pattern =
        /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;

    const parts = text.split(pattern);

    parts.forEach(function (part) {

        let element;

        if (
            part.startsWith("**") &&
            part.endsWith("**") &&
            part.length > 4
        ) {

            element = document.createElement("strong");

            element.textContent = part.slice(2, -2);

        } else if (
            part.startsWith("*") &&
            part.endsWith("*") &&
            part.length > 2
        ) {

            element = document.createElement("em");

            element.textContent = part.slice(1, -1);

        } else if (
            part.startsWith("`") &&
            part.endsWith("`") &&
            part.length > 2
        ) {

            element = document.createElement("code");

            element.textContent = part.slice(1, -1);

        } else {

            element = document.createTextNode(part);
        }

        container.appendChild(element);
    });
}


// 20. CREATE CODE BLOCK

function createCodeBlock(language, sourceCode) {

    const wrapper = document.createElement("div");

    wrapper.className = "code-block";

    const header = document.createElement("div");

    header.className = "code-header";

    const label = document.createElement("span");

    label.textContent = language || "Plain text";

    const copyButton = createButton(
        "Copy code",
        "",
        function () {

            copyResponse(sourceCode, copyButton);
        }
    );

    const pre = document.createElement("pre");

    const code = document.createElement("code");

    code.textContent = sourceCode;

    header.append(label, copyButton);

    pre.appendChild(code);

    wrapper.append(header, pre);

    return wrapper;
}


// 21. MARKDOWN RENDERER

function renderMarkdown(text) {

    const container = document.createElement("div");

    container.className = "markdown-content";

    const lines = text.split(/\r?\n/);

    let inCodeBlock = false;

    let language = "";

    let codeLines = [];

    let currentList = null;

    lines.forEach(function (line) {

        const fence = line.match(/^```([\w-]*)\s*$/);

        if (fence) {

            currentList = null;

            if (!inCodeBlock) {

                inCodeBlock = true;

                language = fence[1];

                codeLines = [];

            } else if (fence[1] === "") {

                container.appendChild(
                    createCodeBlock(
                        language,
                        codeLines.join("\n")
                    )
                );

                inCodeBlock = false;

            } else {

                codeLines.push(line);
            }

            return;
        }

        if (inCodeBlock) {

            codeLines.push(line);

            return;
        }

        if (/^-\s+/.test(line)) {

            if (!currentList) {

                currentList = document.createElement("ul");

                container.appendChild(currentList);
            }

            const item = document.createElement("li");

            renderInline(
                line.replace(/^-\s+/, ""),
                item
            );

            currentList.appendChild(item);

            return;
        }

        currentList = null;

        const heading = line.match(/^(#{1,3})\s+(.+)$/);

        if (heading) {

            const level = heading[1].length + 1;

            const element = document.createElement(
                "h" + level
            );

            renderInline(heading[2], element);

            container.appendChild(element);

            return;
        }

        const paragraph = document.createElement("p");

        renderInline(line || "\u00a0", paragraph);

        container.appendChild(paragraph);
    });

    if (inCodeBlock) {

        container.appendChild(
            createCodeBlock(
                language,
                codeLines.join("\n")
            )
        );
    }

    return container;
}


// 22. EDIT USER MESSAGE

function editMessage(index, messageElement) {

    const chat = getActiveChat();

    if (!chat || !chat.messages[index]) {
        return;
    }

    if (chat.messages[index].role !== "user") {
        return;
    }

    stopResponse();

    messageElement.replaceChildren();

    const editor = document.createElement("textarea");

    editor.className = "edit-input";

    editor.setAttribute("aria-label", "Edit message");

    editor.value = chat.messages[index].content;

    const actions = document.createElement("div");

    actions.className = "message-actions";

    const saveButton = createButton(
        "Save & send",
        "",
        function () {

            const newText = editor.value.trim();

            if (!newText) {
                return;
            }

            if (activeChatId !== chat.id) {
                return;
            }

            if (index < chat.messages.length - 1) {

                const confirmed = window.confirm(
                    "Editing will replace all later messages. Continue?"
                );

                if (!confirmed) {
                    return;
                }
            }

            chat.messages[index].content = newText;

            chat.messages[index].timestamp =
                new Date().toISOString();

            chat.messages =
                chat.messages.slice(0, index + 1);

            chat.updatedAt =
                new Date().toISOString();

            saveChats();

            generateResponse();
        }
    );

    const cancelButton = createButton(
        "Cancel",
        "",
        renderMessages
    );

    actions.append(saveButton, cancelButton);

    messageElement.append(editor, actions);

    editor.focus();
}


// 23. REGENERATE LAST RESPONSE

function regenerateResponse() {

    const chat = getActiveChat();

    if (!chat || isThinking) {
        return;
    }

    const lastMessage =
        chat.messages[chat.messages.length - 1];

    if (!lastMessage) {
        return;
    }

    if (lastMessage.role === "assistant") {

        const previousMessage =
            chat.messages[chat.messages.length - 2];

        if (!previousMessage ||
            previousMessage.role !== "user") {

            return;
        }

        chat.messages.pop();
    }

    saveChats();

    generateResponse();
}


// 24. DISPLAY INDIVIDUAL MESSAGE

function addMessage(message, index, isLast) {

    const element = document.createElement("div");

    element.className = "message";

    if (message.role === "user") {

        element.classList.add("user-message");

        const content = document.createElement("div");

        content.textContent = message.content;

        element.appendChild(content);

    } else {

        element.classList.add("ai-message");

        const name = document.createElement("span");

        name.className = "message-name";

        name.textContent = "✦ Verse AI";

        element.appendChild(name);

        element.appendChild(
            renderMarkdown(message.content)
        );
    }

    const actions = document.createElement("div");

    actions.className = "message-actions";

    if (message.role === "user") {

        const editButton = createButton(
            "Edit",
            "",
            function () {

                editMessage(index, element);
            }
        );

        actions.appendChild(editButton);

        if (isLast && !isThinking) {

            const retryButton = createButton(
                "Retry response",
                "",
                regenerateResponse
            );

            actions.appendChild(retryButton);
        }

    } else {

        const copyButton = createButton(
            "Copy response",
            "",
            function () {

                copyResponse(
                    message.content,
                    copyButton
                );
            }
        );

        actions.appendChild(copyButton);

        if (isLast) {

            const regenerateButton = createButton(
                "Regenerate",
                "",
                regenerateResponse
            );

            actions.appendChild(regenerateButton);
        }
    }

    element.appendChild(actions);

    messages.appendChild(element);
}


// 25. RENDER ALL MESSAGES

function renderMessages() {

    messages.replaceChildren();

    const chat = getActiveChat();

    if (!chat || chat.messages.length === 0) {

        welcome.hidden = false;

        return;
    }

    welcome.hidden = true;

    chat.messages.forEach(function (message, index) {

        addMessage(
            message,
            index,
            index === chat.messages.length - 1
        );
    });

    if (isThinking) {

        const typing = document.createElement("div");

        typing.className = "message ai-message typing";

        typing.textContent = "✦ Thinking...";

        messages.appendChild(typing);
    }

    conversation.scrollTop =
        conversation.scrollHeight;
}


// 26. SIMULATED AI KNOWLEDGE

function getAIResponse(userMessage) {

    const text = userMessage.toLowerCase();

    if (text.includes("who developed you")) {

        return "I was developed by **Pavan Kumar**.";

    } else if (text.includes("who are you")) {

        return "I am **Verse AI**, your personal AI assistant.";

    } else if (
        text.includes("hello") ||
        text === "hi"
    ) {

        return "Hello! How can I help you today?";

    } else if (text.includes("python")) {

        return [
            "## Python Programming",
            "",
            "**Python** is used for AI, automation and backend development.",
            "",
            "### Example",
            "",
            "```python",
            'name = "Verse"',
            'print("Hello, " + name)',
            "```",
            "",
            "- Easy to learn",
            "- Useful for AI",
            "- Powerful for automation"
        ].join("\n");

    } else if (
        text.includes("javascript") ||
        text.includes("code")
    ) {

        return [
            "## JavaScript Example",
            "",
            "**JavaScript** makes websites interactive.",
            "",
            "```javascript",
            'const name = "Verse";',
            'console.log("Hello, " + name);',
            "```",
            "",
            "Use `console.log()` to display output."
        ].join("\n");

    } else if (text.includes("html")) {

        return [
            "## HTML",
            "",
            "HTML defines the structure of a webpage.",
            "",
            "```html",
            "<h1>Verse AI</h1>",
            "<p>Your personal assistant</p>",
            "```"
        ].join("\n");

    } else if (text.includes("css")) {

        return [
            "## CSS",
            "",
            "CSS controls website appearance.",
            "",
            "```css",
            "body {",
            "    background: black;",
            "    color: white;",
            "}",
            "```"
        ].join("\n");

    } else if (
        text.includes("network") ||
        text.includes("internet") ||
        text.includes("it issues")
    ) {

        return [
            "## Network Troubleshooting",
            "",
            "- Check network connectivity.",
            "- Verify IP configuration.",
            "- Test the default gateway.",
            "- Verify DNS resolution.",
            "- Document your findings.",
            "",
            "```text",
            "ipconfig /all",
            "ping 127.0.0.1",
            "nslookup example.com",
            "```"
        ].join("\n");

    } else if (
        text.includes("storage") ||
        text.includes("memory")
    ) {

        return [
            "## Local Storage",
            "",
            "Local Storage saves data in your browser.",
            "",
            "```javascript",
            'localStorage.setItem("name", "Verse");',
            'const name = localStorage.getItem("name");',
            "```"
        ].join("\n");

    } else if (text.includes("json")) {

        return [
            "## JSON",
            "",
            "JSON stands for **JavaScript Object Notation**.",
            "",
            "```json",
            '{ "name": "Pavan", "skill": "JavaScript" }',
            "```"
        ].join("\n");

    } else if (text.includes("ideas")) {

        return [
            "## Project Ideas",
            "",
            "- Personal AI assistant",
            "- IT asset management system",
            "- Expense tracker",
            "- Resume builder",
            "- Portfolio website"
        ].join("\n");

    } else if (text.includes("what is the time")) {

        const time = new Date().toLocaleTimeString(
            "en-IN",
            { timeZone: "Asia/Kolkata" }
        );

        return "The current time in India is **" + time + "**.";

    } else if (
        text.includes("learn") ||
        text.includes("coding")
    ) {

        return [
            "## Learning Roadmap",
            "",
            "- Learn HTML.",
            "- Learn CSS.",
            "- Learn JavaScript.",
            "- Learn Python.",
            "- Build real projects.",
            "- Study AI development."
        ].join("\n");

    } else if (text.includes("thank")) {

        return "You're welcome! Keep learning.";

    } else {

        return "I am currently a **rule-based chatbot**. " +
            "A real AI language model will be connected " +
            "in a future version.";
    }
}


// 27. GENERATE AI RESPONSE

function generateResponse() {

    stopResponse();

    const chat = getActiveChat();

    if (!chat || chat.messages.length === 0) {
        return;
    }

    const lastMessage =
        chat.messages[chat.messages.length - 1];

    if (lastMessage.role !== "user") {
        return;
    }

    const targetChatId = chat.id;

    const userMessage = lastMessage.content;

    isThinking = true;

    sendButton.disabled = true;

    stopButton.hidden = false;

    renderMessages();

    replyTimer = setTimeout(function () {

        const targetChat = chats.find(function (item) {

            return item.id === targetChatId;
        });

        if (
            targetChat &&
            activeChatId === targetChatId
        ) {

            const response = getAIResponse(userMessage);

            targetChat.messages.push({

                role: "assistant",

                content: response,

                timestamp: new Date().toISOString()
            });

            targetChat.updatedAt =
                new Date().toISOString();

            saveChats();
        }

        replyTimer = null;

        isThinking = false;

        sendButton.disabled = false;

        stopButton.hidden = true;

        renderMessages();

        promptInput.focus();

    }, 1200);
}


// 28. SEND USER MESSAGE

function sendMessage() {

    const userMessage = promptInput.value.trim();

    if (!userMessage || isThinking) {
        return;
    }

    let chat = getActiveChat();

    if (!chat) {

        chat = createChat(userMessage);
    }

    chat.messages.push({

        role: "user",

        content: userMessage,

        timestamp: new Date().toISOString()
    });

    chat.updatedAt = new Date().toISOString();

    promptInput.value = "";

    resizeInput();

    saveChats();

    renderHistory();

    generateResponse();
}


// 29. APPLY THEME

function applyTheme(theme) {

    const isLight = theme === "light";

    document.body.classList.toggle(
        "light-theme",
        isLight
    );

    themeButton.textContent =
        isLight ? "Dark mode" : "Light mode";
}


// 30. LOAD SAVED THEME

function loadTheme() {

    try {

        const theme =
            localStorage.getItem(THEME_KEY);

        applyTheme(
            theme === "light" ? "light" : "dark"
        );

    } catch (error) {

        applyTheme("dark");
    }
}


// 31. SWITCH THEME

function toggleTheme() {

    const isLight =
        document.body.classList.contains("light-theme");

    const theme = isLight ? "dark" : "light";

    applyTheme(theme);

    try {

        localStorage.setItem(THEME_KEY, theme);

    } catch (error) {

        showStatus("Unable to save theme preference.");
    }
}


// 32. EXPORT CONVERSATIONS

function exportChats() {

    const data = {

        version: 1,

        exportedAt: new Date().toISOString(),

        chats: chats,

        activeChatId: activeChatId
    };

    const json = JSON.stringify(data, null, 2);

    const blob = new Blob(
        [json],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "verse-ai-backup-" +
        new Date().toISOString().slice(0, 10) +
        ".json";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(function () {

        URL.revokeObjectURL(url);

    }, 1000);

    showStatus("Chat backup download requested.");
}


// 33. IMPORT CONVERSATIONS

async function importChats(event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    try {

        if (file.size > 2 * 1024 * 1024) {

            throw new Error(
                "Backup file must be smaller than 2 MB."
            );
        }

        const text = await file.text();

        const data = JSON.parse(text);

        if (
            !data ||
            !Array.isArray(data.chats) ||
            !data.chats.every(isValidChat)
        ) {

            throw new Error("Invalid chat backup.");
        }

        const importedChats = data.chats.map(
            function (chat) {

                return {

                    id: generateId(),

                    title: chat.title.substring(0, 80),

                    createdAt:
                        typeof chat.createdAt === "string"
                            ? chat.createdAt
                            : new Date().toISOString(),

                    updatedAt: new Date().toISOString(),

                    messages: chat.messages.map(
                        function (message) {

                            return {

                                role: message.role,

                                content: message.content,

                                timestamp:
                                    typeof message.timestamp === "string"
                                        ? message.timestamp
                                        : new Date().toISOString()
                            };
                        }
                    )
                };
            }
        );

        const confirmed = window.confirm(
            "Import " + importedChats.length +
            " conversations? Existing chats will be kept."
        );

        if (!confirmed) {
            return;
        }

        stopResponse();

        chats = importedChats.concat(chats);

        searchInput.value = "";

        const saved = saveChats();

        renderHistory();

        renderMessages();

        showStatus(
            saved
                ? "Conversations imported successfully."
                : "Imported for this session, but local saving failed."
        );

    } catch (error) {

        showStatus(
            "Import failed: " + error.message
        );

        console.error(error);

    } finally {

        importFile.value = "";
    }
}


// 34. AUTOMATIC TEXTAREA RESIZING

function resizeInput() {

    promptInput.style.height = "auto";

    promptInput.style.height =
        Math.min(promptInput.scrollHeight, 140) +
        "px";
}


// 35. BUTTON EVENTS

sendButton.addEventListener(
    "click",
    sendMessage
);

newChatButton.addEventListener(
    "click",
    newChat
);

stopButton.addEventListener(
    "click",
    function () {

        stopResponse(true);
    }
);

themeButton.addEventListener(
    "click",
    toggleTheme
);

searchInput.addEventListener(
    "input",
    renderHistory
);

exportButton.addEventListener(
    "click",
    exportChats
);

importButton.addEventListener(
    "click",
    function () {

        importFile.click();
    }
);

importFile.addEventListener(
    "change",
    importChats
);


// 36. MOBILE MENU EVENTS

menuButton.addEventListener(
    "click",
    function () {

        const isOpen =
            sidebar.classList.toggle("open");

        menuButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    }
);

document.addEventListener(
    "click",
    function (event) {

        if (
            window.innerWidth <= 768 &&
            !sidebar.contains(event.target) &&
            !menuButton.contains(event.target)
        ) {

            closeSidebar();
        }
    }
);

document.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Escape") {

            closeSidebar();
        }
    }
);


// 37. KEYBOARD EVENTS

promptInput.addEventListener(
    "input",
    resizeInput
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


// 38. SUGGESTION BUTTONS

suggestions.forEach(function (button) {

    button.addEventListener(
        "click",
        function () {

            promptInput.value = button.dataset.prompt;

            resizeInput();

            promptInput.focus();
        }
    );
});


// 39. INITIALIZE APPLICATION

loadTheme();

loadChats();

renderHistory();

renderMessages();

resizeInput();

console.log(
    "Verse AI Day 5 initialized successfully!"
);