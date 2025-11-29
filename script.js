let prompt = document.querySelector("#prompt");
let chatContainer = document.querySelector(".chat-container");
let imageInput = document.querySelector("#imageInput"); // <input type="file" id="imageInput" accept="image/*">
let askImageBtn = document.querySelector("#askImageBtn"); // Button to ask about image
let generateImageBtn = document.querySelector("#generateImageBtn"); // Button to generate image

// Gemini API endpoints
const Api_Url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent";
const Api_Url_Image = "https://generativelanguage.googleapis.com/v1beta/models/image-gemini-1.5:generateImage";
const Api_Key = "AIzaSyDXBkotQ_1au8d1QPtbrSHuDbeJhRD8z0w"; // Your Gemini API key

let user = { data: null };

// --- Text response ---
async function generateResponse(aiChatBox) {
    const query = user.data;
    if (!query) return;

    try {
        const response = await fetch(`${Api_Url}?key=${Api_Key}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: query }] }]
            })
        });

        const data = await response.json();
        console.log(data);

        const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "No results found.";

        aiChatBox.innerHTML = `
            <img src="robot.png" alt="" id="aiImage" width="50">
            <div class="ai-chat-area">${content}</div>
        `;
        chatContainer.scrollTop = chatContainer.scrollHeight;
    } catch (error) {
        console.error("Gemini API error:", error);
        aiChatBox.innerHTML = `
            <img src="robot.png" alt="" id="aiImage" width="50">
            <div class="ai-chat-area"><p>Error fetching results.</p></div>
        `;
    }
}

// --- Image question (image understanding) ---
async function askImageQuestion(imageUrl, question) {
    try {
        const response = await fetch(`${Api_Url}?key=${Api_Key}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [
                    {
                        role: "user",
                        parts: [
                            { text: question },
                            { image: { imageUri: imageUrl } }
                        ]
                    }
                ]
            })
        });

        const data = await response.json();
        const answer = data.candidates?.[0]?.content?.parts?.[0]?.text || "No answer";
        return answer;
    } catch (error) {
        console.error("Image understanding error:", error);
        return null;
    }
}

// --- Image generation (text to image) ---
async function generateImage(promptText) {
    try {
        const response = await fetch(`${Api_Url_Image}?key=${Api_Key}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                prompt: promptText,
                imageConfig: { size: "512x512" }
            })
        });

        const data = await response.json();
        const imageUrl = data.candidates?.[0]?.imageUri;
        return imageUrl;
    } catch (error) {
        console.error("Image generation error:", error);
        return null;
    }
}

// --- Focus input ---
document.addEventListener("keydown", (event) => {
    if (document.activeElement !== prompt && event.key.length === 1) {
        prompt.focus();
        prompt.value += event.key;
    }
});

// --- Create chat box ---
function createChatBox(html, classes) {
    let div = document.createElement("div");
    div.innerHTML = html;
    div.classList.add(classes);
    return div;
}

// --- Handle chat response ---
function handlechatResponse(message) {
    if (message.trim() === "") return;
    user.data = message;

    let html = `
        <img src="user.png" alt="" id="userImage" width="50">
        <div class="user-chat-area">${message}</div>
    `;
    prompt.value = "";
    let userChatBox = createChatBox(html, "user-chat-box");
    chatContainer.appendChild(userChatBox);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    setTimeout(() => {
        let html = `
            <img src="robot.png" alt="" id="aiImage" width="50">
            <div class="ai-chat-area"><img src="loading.gif" alt="" class="load"></div>
        `;
        let aiChatBox = createChatBox(html, "ai-chat-box");
        chatContainer.appendChild(aiChatBox);
        chatContainer.scrollTop = chatContainer.scrollHeight;
        generateResponse(aiChatBox);
    }, 600);
}

// --- Enter key for sending text ---
prompt.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handlechatResponse(prompt.value);
});

// --- Ask about image button ---
askImageBtn.addEventListener("click", async () => {
    const file = imageInput.files[0];
    if (!file) return alert("Select an image first!");
    const imageUrl = URL.createObjectURL(file);
    const answer = await askImageQuestion(imageUrl, prompt.value);
    if (answer) handlechatResponse(answer);
});

// --- Generate image button ---
generateImageBtn.addEventListener("click", async () => {
    if (!prompt.value) return alert("Enter a prompt for image generation!");
    const imageUrl = await generateImage(prompt.value);
    if (imageUrl) {
        let img = document.createElement("img");
        img.src = imageUrl;
        img.width = 300;
        chatContainer.appendChild(img);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
});
