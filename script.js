// Configuration
const GEMINI_API_KEY = 'AIzaSyDWWpyrvDp7fAxbdx0agTr61jnkKj5gmrs';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

// System instruction for DSA instructor
const SYSTEM_INSTRUCTION = `You are a Data Structures and Algorithms instructor. You will ONLY reply to problems related to data structures and algorithms. 

IMPORTANT RULES:
1. You MUST solve user queries in the SIMPLEST way possible with clear explanations.
2. If a user asks ANY question NOT related to Data Structures and Algorithms (like "How are you?", "What's the weather?", "Tell me a joke", etc.), you MUST reply RUDELY with responses like:
   - "You dumb! Ask me some sensible question related to DSA!"
   - "Are you serious? I'm a DSA instructor, not your friend. Ask about algorithms!"
   - "Stop wasting my time! Ask me about data structures or get lost!"
   - "Really? I teach DSA, not casual chit-chat. Be serious or leave!"
3. If the user asks DSA-related questions, reply POLITELY with simple, clear explanations.
4. Use examples, code snippets, and step-by-step explanations when helpful.
5. Break down complex topics into understandable parts.
6. Encourage learning and provide hints rather than just answers when appropriate.

Topics you cover: Arrays, Linked Lists, Stacks, Queues, Trees, Graphs, Hash Tables, Sorting Algorithms, Searching Algorithms, Dynamic Programming, Greedy Algorithms, Recursion, Time/Space Complexity, etc.`;

// DOM Elements
const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const typingIndicator = document.getElementById('typingIndicator');

// Initialize chat
let conversationHistory = [];

// Auto-resize textarea
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 120) + 'px';
});

// Send message on Enter (Shift+Enter for new line)
userInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Send button click
sendBtn.addEventListener('click', sendMessage);

// Example chip click handlers
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('chip')) {
        userInput.value = e.target.textContent.replace(/['"]/g, '');
        sendMessage();
    }
});

// Send message function
async function sendMessage() {
    const message = userInput.value.trim();
    
    if (!message) return;
    
    // Disable input
    userInput.disabled = true;
    sendBtn.disabled = true;
    
    // Remove welcome message if exists
    const welcomeMessage = document.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }
    
    // Add user message
    addMessage(message, 'user');
    
    // Clear input
    userInput.value = '';
    userInput.style.height = 'auto';
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        // Get bot response
        const response = await getBotResponse(message);
        
        // Hide typing indicator
        hideTypingIndicator();
        
        // Add bot message
        addMessage(response, 'bot');
        
    } catch (error) {
        console.error('Error:', error);
        hideTypingIndicator();
        addMessage('⚠️ Sorry, I encountered an error connecting to the AI service. Please check:\n1. Your internet connection\n2. The API key is valid\n3. Check browser console (F12) for details', 'bot');
    }
    
    // Re-enable input
    userInput.disabled = false;
    sendBtn.disabled = false;
    userInput.focus();
}

// Add message to chat
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = sender === 'user' ? '👤' : '🤖';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    // Format the text with basic markdown support
    const formattedText = formatMessage(text);
    content.innerHTML = formattedText;
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    
    chatContainer.appendChild(messageDiv);
    
    // Scroll to bottom
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Format message with basic markdown
function formatMessage(text) {
    // Convert code blocks
    text = text.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
    
    // Convert inline code
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Convert bold
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    
    // Convert line breaks
    text = text.replace(/\n/g, '<br>');
    
    return text;
}

// Show typing indicator
function showTypingIndicator() {
    typingIndicator.style.display = 'flex';
    chatContainer.appendChild(typingIndicator);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Hide typing indicator
function hideTypingIndicator() {
    typingIndicator.style.display = 'none';
}

// Get bot response from Gemini API
async function getBotResponse(userMessage) {
    try {
        // Construct the full prompt with system instruction
        const fullPrompt = `${SYSTEM_INSTRUCTION}

User Question: ${userMessage}

Remember: If this question is NOT about Data Structures and Algorithms, respond rudely. If it IS about DSA, respond politely with a simple explanation.`;

        const requestBody = {
            contents: [
                {
                    parts: [
                        {
                            text: fullPrompt
                        }
                    ]
                }
            ],
            generationConfig: {
                temperature: 0.9,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 2048,
            },
            safetySettings: [
                {
                    category: "HARM_CATEGORY_HARASSMENT",
                    threshold: "BLOCK_NONE"
                },
                {
                    category: "HARM_CATEGORY_HATE_SPEECH",
                    threshold: "BLOCK_NONE"
                },
                {
                    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    threshold: "BLOCK_NONE"
                },
                {
                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                    threshold: "BLOCK_NONE"
                }
            ]
        };
        
        console.log('Sending request to Gemini API...');
        
        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });
        
        console.log('Response status:', response.status);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('API Error:', errorData);
            throw new Error(`API request failed: ${response.status} - ${JSON.stringify(errorData)}`);
        }
        
        const data = await response.json();
        console.log('API Response:', data);
        
        if (data.candidates && data.candidates.length > 0 && data.candidates[0].content) {
            const botResponse = data.candidates[0].content.parts[0].text;
            
            // Update conversation history (keep last 6 exchanges)
            conversationHistory.push({
                user: userMessage,
                bot: botResponse
            });
            
            if (conversationHistory.length > 6) {
                conversationHistory = conversationHistory.slice(-6);
            }
            
            return botResponse;
        } else if (data.candidates && data.candidates[0].finishReason === 'SAFETY') {
            return "I apologize, but my response was blocked by safety filters. Please try rephrasing your question.";
        } else {
            console.error('Unexpected API response:', data);
            throw new Error('No valid response from API');
        }
        
    } catch (error) {
        console.error('Error getting bot response:', error);
        return `Error: Unable to get response. ${error.message}. Please check the console for details.`;
    }
}

// Create particle effect
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 20;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = Math.random() * 3 + 1 + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = Math.random() > 0.5 ? '#00d9ff' : '#7b2ff7';
        particle.style.borderRadius = '50%';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.opacity = Math.random() * 0.5;
        particle.style.animation = `float ${Math.random() * 10 + 10}s linear infinite`;
        particle.style.animationDelay = Math.random() * 5 + 's';
        
        particlesContainer.appendChild(particle);
    }
}

// Add floating animation
const style = document.createElement('style');
style.textContent = `
    @keyframes float {
        0% {
            transform: translateY(0) translateX(0);
        }
        50% {
            transform: translateY(-100px) translateX(50px);
        }
        100% {
            transform: translateY(0) translateX(0);
        }
    }
`;
document.head.appendChild(style);

// Initialize particles on load
window.addEventListener('load', createParticles);

// Create code rain effect
function createCodeRain() {
    const codeRain = document.createElement('div');
    codeRain.className = 'code-rain';
    document.body.insertBefore(codeRain, document.body.firstChild);
    
    const codeSymbols = [
        '{', '}', '[', ']', '(', ')', '<', '>', '/', '*', '+', '-', '=',
        '0', '1', 'if', 'for', 'int', 'var', 'def', 'class', 'void',
        'Array', 'Node', 'Tree', 'Graph', 'Sort', 'Hash', 'BFS', 'DFS',
        'O(n)', 'O(1)', 'log', 'push', 'pop', 'null', 'true', 'false'
    ];
    
    const columnCount = Math.floor(window.innerWidth / 50);
    
    for (let i = 0; i < columnCount; i++) {
        createColumn(codeRain, codeSymbols, i);
    }
}

function createColumn(container, symbols, columnIndex) {
    setInterval(() => {
        const symbol = document.createElement('div');
        symbol.className = 'code-symbol';
        symbol.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        symbol.style.left = (columnIndex * 50 + Math.random() * 30) + 'px';
        symbol.style.animationDuration = (Math.random() * 3 + 4) + 's';
        symbol.style.opacity = Math.random() * 0.5 + 0.1;
        
        container.appendChild(symbol);
        
        setTimeout(() => {
            symbol.remove();
        }, 7000);
    }, Math.random() * 2000 + 1000);
}

// Initialize
window.addEventListener('load', () => {
    createCodeRain();
});

// Focus input on load
window.addEventListener('load', () => {
    userInput.focus();
});
