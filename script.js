// Global variables
let selectedMood = '';
let userInput = '';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeMoodButtons();
    initializeScrollEffects();
});

// Mood button functionality
function initializeMoodButtons() {
    const moodButtons = document.querySelectorAll('.mood-btn');
    
    moodButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            moodButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Store selected mood
            selectedMood = this.dataset.mood;
            
            // Auto-fill textarea with mood if empty
            const textarea = document.getElementById('mood-text');
            if (!textarea.value.trim()) {
                textarea.value = `I'm feeling ${selectedMood} today. `;
                textarea.focus();
                textarea.setSelectionRange(textarea.value.length, textarea.value.length);
            }
        });
    });
}

// Start check-in function
function startCheckIn() {
    document.getElementById('check-in').scrollIntoView({
        behavior: 'smooth'
    });
    
    // Focus on textarea
    setTimeout(() => {
        document.getElementById('mood-text').focus();
    }, 1000);
}

// Analyze mood function
async function analyzeMood() {
    userInput = document.getElementById("mood-text").value.trim(); // ✅ FIX: update global

    if (!userInput) {
        alert("Please share how you're feeling.");
        return;
    }

    const analyzeButton = document.querySelector(".analyze-button");
    analyzeButton.innerHTML = "Analyzing...";
    analyzeButton.disabled = true;

    try {
        const response = await fetch("http://127.0.0.1:5000/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: userInput })
        });

        const data = await response.json();

        document.getElementById("mood-analysis").innerHTML = `
            <div class="mood-analysis-result">
                <h4>AI Analysis</h4>
                <p>${data.reply || data.error || "No response from AI"}</p>
            </div>
        `;

        document.getElementById("ai-response").style.display = "block";

        // ✅ SHOW PEER SUPPORT
        showPeerSupport();

        // ✅ SPEAK
        speakText(data.reply || data.error || "No response from AI");

        // ✅ SCROLL
        document.getElementById("ai-response").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.error(error);
        alert("Error connecting to AI");
    }

    analyzeButton.innerHTML = "Analyze My Mood";
    analyzeButton.disabled = false;
}


        

 
function startVoice() {
    if (!('webkitSpeechRecognition' in window)) {
        alert("Speech recognition not supported. Please use Google Chrome.");
        return;
    }

    const recognition = new webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.start();

    recognition.onstart = function () {
        document.getElementById("voice-btn").innerHTML =
            '<i class="fas fa-microphone"></i> Listening...';
    };

    recognition.onresult = function (event) {
        const transcript = event.results[0][0].transcript;
        document.getElementById("mood-text").value = transcript;
        document.getElementById("voice-btn").innerHTML =
            '<i class="fas fa-microphone"></i> Speak Instead';
    };

    recognition.onerror = function () {
        document.getElementById("voice-btn").innerHTML =
            '<i class="fas fa-microphone"></i> Speak Instead';
        alert("Voice recognition error.");
    };
}


function speakText(text) {
    window.speechSynthesis.cancel(); // Stop any previous speech

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}



// Display AI response
function displayAIResponse() {
    const responseSection = document.getElementById('ai-response').style.display = 'block';
    showPeerSupport();
    const analysisDiv = document.getElementById('mood-analysis');
    const suggestionsDiv = document.getElementById('coping-suggestions');
    
    // Simple mood analysis based on input
    const analysis = generateMoodAnalysis();
    const suggestions = generateCopingSuggestions();
    
    analysisDiv.innerHTML = `
        <div class="mood-analysis-result">
            <h4>Mood Analysis</h4>
            <p>${analysis}</p>
        </div>
    `;
    
    suggestionsDiv.innerHTML = `
        <div class="coping-suggestions-list">
            <h4>Personalized Coping Strategies</h4>
            <ul>
                ${suggestions.map(suggestion => `<li>${suggestion}</li>`).join('')}
            </ul>
        </div>
    `;
    
    responseSection.style.display = 'block';
    responseSection.classList.add('fade-in');
    
    // Scroll to response
    setTimeout(() => {
        responseSection.scrollIntoView({
            behavior: 'smooth'
        });
    }, 300);
}

// Generate mood analysis
function generateMoodAnalysis() {
    const input = userInput.toLowerCase();

    if (
    input.includes("suicide") ||
    input.includes("kill myself") ||
    input.includes("end my life")
) {
    return "I'm really concerned about what you're sharing. You are not alone, and help is available. Please consider reaching out to a crisis helpline immediately.";
}

    if (selectedMood === 'happy' || input.includes('happy') || input.includes('good') || input.includes('great')) {
        return "I'm detecting positive emotions in your response! It's wonderful that you're feeling good. Maintaining this positive state can help boost your overall well-being.";
    } else if (selectedMood === 'sad' || input.includes('sad') || input.includes('down') || input.includes('depressed')) {
        return "I sense that you're going through a difficult time. These feelings are valid and it's important to acknowledge them. Remember that sadness is temporary and seeking support is a sign of strength.";
    } else if (selectedMood === 'anxious' || input.includes('anxious') || input.includes('nervous') || input.includes('worried')) {
        return "I can detect signs of anxiety in your message. Anxiety can feel overwhelming, but there are effective techniques to help manage these feelings and regain a sense of calm.";
    } else if (selectedMood === 'stressed' || input.includes('stress') || input.includes('overwhelmed') || input.includes('pressure')) {
        return "It appears you're experiencing significant stress. This is common among students, and recognizing it is the first step toward managing it effectively.";
    } else if (selectedMood === 'excited' || input.includes('excited') || input.includes('amazing') || input.includes('thrilled')) {
        return "Your excitement is contagious! It's great to feel enthusiastic. Channeling this positive energy can help you achieve your goals and inspire others around you.";
    } else if (selectedMood === 'confused' || input.includes('confused') || input.includes('lost') || input.includes('unclear')) {
        return "Feeling confused is completely normal, especially when facing new challenges. Clarity often comes through exploration and seeking different perspectives.";
    } else {
        return "Thank you for sharing your feelings with me. I can sense that you're experiencing complex emotions right now, which is completely normal. Your emotional awareness is an important step toward well-being.";
    }
}

// Generate coping suggestions
function generateCopingSuggestions() {
    const input = userInput.toLowerCase();
    let suggestions = [];
    
    if (selectedMood === 'happy' || input.includes('happy') || input.includes('good')) {
        suggestions = [
            "Practice gratitude by writing down three things you're thankful for today",
            "Share your positive energy with friends or family",
            "Engage in activities that bring you joy and fulfillment",
            "Use this positive moment to set goals for the future"
        ];
    } else if (selectedMood === 'sad' || input.includes('sad') || input.includes('down')) {
        suggestions = [
            "Try gentle physical activity like a short walk or stretching",
            "Listen to music that resonates with your feelings",
            "Reach out to a trusted friend or family member",
            "Practice self-compassion - treat yourself with kindness",
            "Consider journaling to process your emotions"
        ];
    } else if (selectedMood === 'anxious' || input.includes('anxious') || input.includes('nervous')) {
        suggestions = [
            "Practice deep breathing: inhale for 4 counts, hold for 4, exhale for 6",
            "Try progressive muscle relaxation",
            "Ground yourself using the 5-4-3-2-1 technique (5 things you see, 4 you hear, etc.)",
            "Limit caffeine and focus on staying hydrated",
            "Break large tasks into smaller, manageable steps"
        ];
    } else if (selectedMood === 'stressed' || input.includes('stress') || input.includes('overwhelmed')) {
        suggestions = [
            "Create a priority list and tackle one task at a time",
            "Take regular breaks using the Pomodoro technique",
            "Practice mindfulness meditation for 5-10 minutes",
            "Get adequate sleep - aim for 7-9 hours",
            "Talk to someone about what's causing your stress"
        ];
    } else if (selectedMood === 'excited' || input.includes('excited')) {
        suggestions = [
            "Channel your energy into productive activities",
            "Share your excitement with supportive people",
            "Set realistic goals to maintain momentum",
            "Document this positive experience for future reference"
        ];
    } else {
        suggestions = [
            "Take a few moments to breathe deeply and center yourself",
            "Try writing about your feelings in a journal",
            "Engage in a calming activity like reading or gentle music",
            "Consider talking to someone you trust about how you're feeling",
            "Practice mindfulness by focusing on the present moment"
        ];
    }
    
    return suggestions;
}

// Show peer support options
function showPeerSupport() {
    const supportSection = document.getElementById('peer-support');
    
    setTimeout(() => {
        supportSection.style.display = 'block';
        supportSection.classList.add('fade-in');
    }, 1000);
}

// Initialize scroll effects
function initializeScrollEffects() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);
    
    // Observe sections for animation
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        observer.observe(section);
    });
}

// Support button functionality
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('support-btn')) {
        const buttonText = e.target.textContent;
        
        if (buttonText === 'Join Group Chat') {
            showGroupChatModal();
        } else if (buttonText === 'Find Peer') {
            showPeerMatchModal();
        } else if (buttonText === 'View Resources') {
            showResourcesModal();
        }
    }
});

// Modal functions (simplified for demo)
function showGroupChatModal() {
    alert('Connecting you to a supportive group chat with students experiencing similar feelings...\n\n(This would open a secure, anonymous chat interface)');
}

function showPeerMatchModal() {
    alert('Finding a peer supporter who understands what you\'re going through...\n\n(This would initiate a 1-on-1 anonymous matching process)');
}

function showResourcesModal() {
    alert('Campus Resources:\n\n• Student Counseling Center: (555) 123-4567\n• Crisis Text Line: Text HOME to 741741\n• Campus Health Center: Building ganga A, Room 1501\n• Online Therapy Options: Available 24/7\n\n(This would show a comprehensive list of resources)');
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Add some interactive hover effects
document.querySelectorAll('.feature, .step, .support-card').forEach(element => {
    element.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-5px)';
    });
    
    element.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
});
function saveMoodHistory() {
    const moodData = {
        mood: selectedMood || "custom",
        text: userInput,
        date: new Date().toLocaleString()
    };

    let history = JSON.parse(localStorage.getItem("moodHistory")) || [];
    history.push(moodData);

    localStorage.setItem("moodHistory", JSON.stringify(history));
}
function stopVoice() {
    window.speechSynthesis.cancel();
}

console.log("%cFeelSync AI Engine Initialized 🚀", 
"color: purple; font-size: 16px; font-weight: bold;");
