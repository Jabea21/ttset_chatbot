document.addEventListener("DOMContentLoaded", function () {

    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== "") {
            const cookies = document.cookie.split(";");
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + "=")) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    const chatForm = document.getElementById("chatForm");
    const userInput = document.getElementById("userMessage");
    const chatBox = document.getElementById("chatMessages");

    if (chatForm) {
        chatForm.addEventListener("submit", function (e) {
            e.preventDefault();
            sendMessage();
        });
    }

    // Suggested questions click handlers
    const suggestionBtns = document.querySelectorAll(".suggestion-btn");
    suggestionBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
            const text = btn.textContent.trim();
            if (userInput) {
                userInput.value = text;
            }
            sendMessage();
        });
    });

    function sendMessage() {
        if (!userInput || !chatBox) return;
        const message = userInput.value.trim();
        if (!message) return;

        chatBox.innerHTML += `<div class="message user-message"><strong>You:</strong> ${message}</div>`;
        userInput.value = "";
        chatBox.scrollTop = chatBox.scrollHeight;

        fetch("/api/chat/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCookie("csrftoken")
            },
            body: JSON.stringify({ message: message })
        })
            .then(response => response.json())
            .then(data => {
                const botResponse = data.reply || data.response || "Sorry, I didn't get that.";
                chatBox.innerHTML += `<div class="message bot-message"><strong>Bot:</strong> ${botResponse}</div>`;
                chatBox.scrollTop = chatBox.scrollHeight;
            })
            .catch(error => {
                chatBox.innerHTML += `<div class="message bot-message"><strong>Bot:</strong> Sorry, something went wrong.</div>`;
                chatBox.scrollTop = chatBox.scrollHeight;
            });
    }
});
