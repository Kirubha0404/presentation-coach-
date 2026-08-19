let recognition;

let isRecording = false;

let startTime;

let timerInterval;

let finalTranscript = "";


// Filler words

const fillerWords = [
    "um",
    "uh",
    "like",
    "basically",
    "actually",
    "literally",
    "you know",
    "so",
    "well",
    "okay"
];


// Check browser support

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;


if (!SpeechRecognition) {

    alert(
        "Speech recognition is not supported in this browser. Please use Google Chrome."
    );

} else {

    recognition = new SpeechRecognition();

    recognition.continuous = true;

    recognition.interimResults = true;

    recognition.lang = "en-US";


    recognition.onresult = function(event) {

        let interimTranscript = "";

        for (
            let i = event.resultIndex;
            i < event.results.length;
            i++
        ) {

            const transcript =
                event.results[i][0].transcript;

            if (event.results[i].isFinal) {

                finalTranscript += transcript + " ";

            } else {

                interimTranscript += transcript;

            }

        }


        document.getElementById("transcript").innerText =
            finalTranscript + interimTranscript;

    };


    recognition.onerror = function(event) {

        console.log(
            "Speech recognition error:",
            event.error
        );

    };


    recognition.onend = function() {

        if (isRecording) {

            try {

                recognition.start();

            } catch (error) {

                console.log(error);

            }

        }

    };
}


// Start presentation

function startPresentation() {

    const topic =
        document.getElementById("topic").value.trim();


    if (!topic) {

        alert(
            "Please enter your presentation topic first."
        );

        return;

    }


    finalTranscript = "";

    isRecording = true;

    startTime = Date.now();


    document.getElementById("transcript").innerText =
        "Listening...";


    document.getElementById("status").innerText =
        "🔴 Recording your presentation...";


    document.getElementById("startBtn").disabled =
        true;

    document.getElementById("stopBtn").disabled =
        false;


    startTimer();


    try {

        recognition.start();

    } catch (error) {

        console.log(error);

    }

}


// Stop presentation

function stopPresentation() {

    isRecording = false;


    clearInterval(timerInterval);


    try {

        recognition.stop();

    } catch (error) {

        console.log(error);

    }


    document.getElementById("status").innerText =
        "✅ Presentation completed";


    document.getElementById("startBtn").disabled =
        false;

    document.getElementById("stopBtn").disabled =
        true;


    analyzePresentation();

}


// Timer

function startTimer() {

    clearInterval(timerInterval);


    timerInterval = setInterval(() => {

        const elapsed =
            Math.floor(
                (Date.now() - startTime) / 1000
            );


        const minutes =
            Math.floor(elapsed / 60);

        const seconds =
            elapsed % 60;


        document.getElementById("timer").innerText =
            `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    }, 1000);

}


// Analyze presentation

function analyzePresentation() {

    const text =
        finalTranscript.trim();


    if (!text) {

        alert(
            "No speech was detected. Please try again."
        );

        return;

    }


    // Words

    const words =
        getWords(text);


    const wordCount =
        words.length;


    // Duration

    const durationSeconds =
        Math.max(
            1,
            Math.floor(
                (Date.now() - startTime) / 1000
            )
        );


    // WPM

    const minutes =
        durationSeconds / 60;


    const wpm =
        Math.round(
            wordCount / minutes
        );


    // Filler analysis

    const fillerResults =
        detectFillerWords(text);


    const fillerCount =
        fillerResults.total;


    // Score

    const score =
        calculateScore(
            wpm,
            fillerCount,
            wordCount
        );


    // Display

    document.getElementById("duration").innerText =
        formatDuration(durationSeconds);


    document.getElementById("wordCount").innerText =
        wordCount;


    document.getElementById("wpm").innerText =
        `${wpm} WPM`;


    document.getElementById("fillerCount").innerText =
        fillerCount;


    document.getElementById("score").innerText =
        `${score} / 100`;


    showFillerDetails(
        fillerResults
    );


    generateFeedback(
        wpm,
        fillerCount,
        wordCount,
        score
    );

}


// Get words

function getWords(text) {

    return text
        .toLowerCase()
        .replace(/[.,!?;:]/g, "")
        .split(/\s+/)
        .filter(word => word.length > 0);

}


// Detect filler words

function detectFillerWords(text) {

    const lowerText =
        text.toLowerCase();


    const result = {};

    let total = 0;


    fillerWords.forEach(word => {

        const regex =
            new RegExp(
                `\\b${escapeRegex(word)}\\b`,
                "gi"
            );


        const matches =
            lowerText.match(regex);


        const count =
            matches ? matches.length : 0;


        result[word] = count;

        total += count;

    });


    result.total = total;


    return result;

}


// Escape regex

function escapeRegex(text) {

    return text.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );

}


// Calculate score

function calculateScore(
    wpm,
    fillerCount,
    wordCount
) {

    let score = 100;


    // Speaking speed

    if (wpm < 80) {

        score -= 15;

    } else if (wpm < 100) {

        score -= 5;

    } else if (wpm <= 160) {

        score += 0;

    } else if (wpm <= 180) {

        score -= 8;

    } else {

        score -= 15;

    }


    // Filler words

    if (fillerCount === 0) {

        score += 0;

    } else if (fillerCount <= 5) {

        score -= 3;

    } else if (fillerCount <= 10) {

        score -= 7;

    } else if (fillerCount <= 20) {

        score -= 12;

    } else {

        score -= 20;

    }


    // Very short presentation

    if (wordCount < 30) {

        score -= 10;

    }


    return Math.max(
        0,
        Math.min(100, score)
    );

}


// Show filler details

function showFillerDetails(result) {

    const container =
        document.getElementById(
            "fillerDetails"
        );


    let html = "";


    fillerWords.forEach(word => {

        const count =
            result[word];


        if (count > 0) {

            html += `
                <span class="filler">
                    ${word}: ${count}
                </span>
            `;

        }

    });


    if (!html) {

        html =
            "🎉 Excellent! No common filler words were detected.";

    }


    container.innerHTML = html;

}


// Generate feedback

function generateFeedback(
    wpm,
    fillerCount,
    wordCount,
    score
) {

    const feedback =
        document.getElementById(
            "feedback"
        );


    let messages = [];


    // Speed

    if (wpm < 80) {

        messages.push(
            "🐢 Your speaking speed is quite slow. Try speaking a little faster."
        );

    } else if (wpm < 100) {

        messages.push(
            "💡 Your speaking speed is slightly slow. Try increasing your pace."
        );

    } else if (wpm <= 160) {

        messages.push(
            "✅ Your speaking speed is in a good range."
        );

    } else if (wpm <= 180) {

        messages.push(
            "⚠️ You are speaking quite fast. Consider slowing down."
        );

    } else {

        messages.push(
            "🔴 Your speaking speed is very fast. Add pauses between important ideas."
        );

    }


    // Filler words

    if (fillerCount === 0) {

        messages.push(
            "🎉 Excellent! You avoided the common filler words we checked."
        );

    } else if (fillerCount <= 5) {

        messages.push(
            "👍 You used only a few filler words. Keep practicing."
        );

    } else {

        messages.push(
            "⚠️ Try reducing filler words such as 'um', 'uh', 'like', and 'basically'."
        );

    }


    // Word count

    if (wordCount < 50) {

        messages.push(
            "💡 Your presentation was very short. Try giving more explanation and examples."
        );

    } else {

        messages.push(
            "✅ You provided a reasonable amount of spoken content."
        );

    }


    // Score

    if (score >= 90) {

        messages.push(
            "🏆 Excellent presentation performance!"
        );

    } else if (score >= 75) {

        messages.push(
            "🌟 Good presentation. A little more practice can make it excellent."
        );

    } else if (score >= 60) {

        messages.push(
            "📈 Good start. Focus on your speaking pace and filler words."
        );

    } else {

        messages.push(
            "💪 Keep practicing. Try shorter sentences, clearer pauses, and slower delivery."
        );

    }


    feedback.innerHTML =
        messages
            .map(
                message =>
                    `<div class="feedback-item">${message}</div>`
            )
            .join("");

}


// Format duration

function formatDuration(seconds) {

    const minutes =
        Math.floor(seconds / 60);


    const remainingSeconds =
        seconds % 60;


    return `${minutes}m ${remainingSeconds}s`;

}
