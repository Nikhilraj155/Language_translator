// AuraTranslate - AI Translator JavaScript

const sourceText = document.getElementById('sourceText');
const translatedText = document.getElementById('translatedText');
const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');
const translateBtn = document.getElementById('translateBtn');
const swapBtn = document.getElementById('swapBtn');
const clearBtn = document.getElementById('clearBtn');
// const detectBtn = document.getElementById('detectBtn');
const copySourceBtn = document.getElementById('copySourceBtn');
const copyTranslatedBtn = document.getElementById('copyTranslatedBtn');
const charCount = document.getElementById('charCount');
const tokenInfo = document.getElementById('tokenInfo');
const modelBadge = document.getElementById('modelBadge');
const statusMessage = document.getElementById('statusMessage');
const autoTranslate = document.getElementById('autoTranslate');
const toast = document.getElementById('toast');
const themeToggle = document.getElementById('themeToggle');
const voiceBtn = document.getElementById('voiceBtn');
const speakBtn = document.getElementById('speakBtn');
const historyBtn = document.getElementById('historyBtn');
const historyPanel = document.getElementById('historyPanel');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

let autoTranslateTimer = null;
const MAX_CHARS = 5000;
let recognition = null;
let isRecording = false;
let currentTranslatedText = '';

// Initialize theme
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// Theme toggle (pill style — CSS handles animation)
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    const label = newTheme === 'dark' ? '🌙 Dark mode' : '☀️ Light mode';
    showToast(label);
});

// Initialize theme on load
initTheme();

// Voice Input (Speech-to-Text)
function initSpeechRecognition() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        voiceBtn.style.display = 'none';
        return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        isRecording = true;
        voiceBtn.classList.add('recording');
        voiceBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="6" y="2" width="12" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18"/>
            </svg>
            <span>Listening...</span>`;
        showStatus('Listening... Speak now', 'success');
    };

    recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }

        if (finalTranscript) {
            sourceText.value = sourceText.value ? sourceText.value + ' ' + finalTranscript : finalTranscript;
            sourceText.dispatchEvent(new Event('input'));
        } else if (interimTranscript) {
            showStatus('Hearing: ' + interimTranscript, '');
        }
    };

    recognition.onerror = (event) => {
        isRecording = false;
        voiceBtn.classList.remove('recording');
        voiceBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>
            </svg>
            <span>Speak</span>`;

        if (event.error !== 'no-speech') {
            showStatus('Voice error: ' + event.error, 'error');
        } else {
            statusMessage.textContent = '';
        }
    };

    recognition.onend = () => {
        isRecording = false;
        voiceBtn.classList.remove('recording');
        voiceBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>
            </svg>
            <span>Speak</span>`;

        if (statusMessage.textContent === 'Listening... Speak now') {
            statusMessage.textContent = '';
        }
    };
}

voiceBtn.addEventListener('click', () => {
    if (!recognition) {
        initSpeechRecognition();
    }

    if (isRecording) {
        recognition.stop();
    } else {
        try {
            recognition.start();
        } catch (e) {
            // Already started
        }
    }
});

// Text-to-Speech
speakBtn.addEventListener('click', () => {
    const text = translatedText.innerText;
    if (!text || translatedText.querySelector('.placeholder-text')) {
        showStatus('No translation to speak', 'error');
        return;
    }

    if (!('speechSynthesis' in window)) {
        showStatus('Text-to-speech not supported', 'error');
        return;
    }

    // Cancel any ongoing speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    // Map language names to language codes
    const langCodeMap = {
        'Spanish': 'es-ES', 'French': 'fr-FR', 'German': 'de-DE',
        'Japanese': 'ja-JP', 'Chinese (Simplified)': 'zh-CN',
        'Chinese (Traditional)': 'zh-TW', 'Korean': 'ko-KR',
        'Italian': 'it-IT', 'Portuguese': 'pt-PT', 'Russian': 'ru-RU',
        'Arabic': 'ar-SA', 'Hindi': 'hi-IN', 'Dutch': 'nl-NL',
        'Swedish': 'sv-SE', 'Polish': 'pl-PL', 'Turkish': 'tr-TR',
        'Vietnamese': 'vi-VN', 'Thai': 'th-TH', 'Indonesian': 'id-ID',
        'Greek': 'el-GR', 'Hebrew': 'he-IL', 'Czech': 'cs-CZ',
        'Romanian': 'ro-RO', 'Hungarian': 'hu-HU', 'Ukrainian': 'uk-UA'
    };

    const targetLanguage = targetLang.value;
    utterance.lang = langCodeMap[targetLanguage] || 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onstart = () => {
        speakBtn.classList.add('recording');
        speakBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
            </svg>
            <span>Speaking...</span>`;
    };

    utterance.onend = () => {
        speakBtn.classList.remove('recording');
        speakBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>
            </svg>
            <span>Speak</span>`;
    };

    speechSynthesis.speak(utterance);
});

// Translation History
function loadHistory() {
    const history = JSON.parse(localStorage.getItem('translationHistory') || '[]');
    return history;
}

function saveHistory(item) {
    const history = loadHistory();
    history.unshift(item);
    // Keep only last 50 items
    if (history.length > 50) {
        history.pop();
    }
    localStorage.setItem('translationHistory', JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const history = loadHistory();

    if (history.length === 0) {
        historyList.innerHTML = '<div class="history-empty">No translation history yet</div>';
        return;
    }

    historyList.innerHTML = history.map((item, index) => `
        <div class="history-item" data-index="${index}">
            <span class="original">${escapeHtml(item.original)}</span>
            <span class="translated">${escapeHtml(item.translated)}</span>
            <span class="meta">${item.source} → ${item.target} • ${item.time}</span>
        </div>
    `).join('');

    // Add click handlers
    historyList.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            const historyItem = history[index];
            sourceText.value = historyItem.original;
            sourceLang.value = historyItem.source;
            targetLang.value = historyItem.target;
            translatedText.textContent = historyItem.translated;
            sourceText.dispatchEvent(new Event('input'));
            historyPanel.classList.remove('show');
            showToast('Translation loaded');
        });
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

historyBtn.addEventListener('click', () => {
    renderHistory();
    historyPanel.classList.toggle('show');
});

clearHistoryBtn.addEventListener('click', () => {
    localStorage.removeItem('translationHistory');
    renderHistory();
    showToast('History cleared');
});

// Character counter
sourceText.addEventListener('input', () => {
    const len = sourceText.value.length;
    charCount.textContent = `${len.toLocaleString()} / ${MAX_CHARS.toLocaleString()} characters`;

    const percentage = len / MAX_CHARS;
    if (percentage > 0.9) {
        charCount.style.color = 'var(--error)';
    } else if (percentage > 0.7) {
        charCount.style.color = 'var(--warning)';
    } else {
        charCount.style.color = 'var(--text-muted)';
    }

    if (len > MAX_CHARS) {
        sourceText.value = sourceText.value.slice(0, MAX_CHARS);
    }

    if (autoTranslate.checked && len > 0) {
        clearTimeout(autoTranslateTimer);
        autoTranslateTimer = setTimeout(translate, 1500);
    }
});

// Translate button
translateBtn.addEventListener('click', translate);

// Keyboard shortcut
sourceText.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        translate();
    }
});

// Swap languages
swapBtn.addEventListener('click', () => {
    const sourceVal = sourceLang.value;
    const targetVal = targetLang.value;
    const currentTranslation = translatedText.innerText;

    if (sourceVal === 'Auto Detect') {
        showStatus('Cannot swap when source is Auto Detect', 'error');
        return;
    }

    swapBtn.style.transform = 'rotate(180deg)';
    setTimeout(() => {
        swapBtn.style.transform = '';
    }, 300);

    sourceLang.value = targetVal;
    targetLang.value = sourceVal;

    if (currentTranslation && !translatedText.querySelector('.placeholder-text')) {
        sourceText.value = currentTranslation;
        translatedText.innerHTML = '<div class="placeholder-text">Translation will appear here...</div>';
        charCount.textContent = `${sourceText.value.length.toLocaleString()} / ${MAX_CHARS.toLocaleString()} characters`;
        tokenInfo.textContent = '';
        modelBadge.style.display = 'none';
    }
});

// Clear all
clearBtn.addEventListener('click', () => {
    sourceText.value = '';
    charCount.textContent = `0 / ${MAX_CHARS.toLocaleString()} characters`;
    charCount.style.color = 'var(--text-muted)';
    translatedText.innerHTML = '<div class="placeholder-text">Translation will appear here...</div>';
    tokenInfo.textContent = '';
    modelBadge.style.display = 'none';
    statusMessage.textContent = '';
    statusMessage.className = 'status-message';
    sourceText.focus();
    currentTranslatedText = '';
});

/*
detectBtn.addEventListener('click', async () => {
    const text = sourceText.value.trim();
    if (!text) {
        showStatus('Please enter some text first', 'error');
        return;
    }

    detectBtn.disabled = true;
    detectBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spinner" style="width:14px;height:14px;">
            <circle cx="12" cy="12" r="10" stroke-width="2" stroke-dasharray="32" stroke-dashoffset="12"/>
        </svg>
        Detecting...`;

    try {
        const res = await fetch('/detect', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        
        const data = await res.json();
        
        if (data.error) {
            showStatus(data.error, 'error');
        } else if (data.detected_language) {
            showStatus(`Detected: ${data.detected_language}`, 'success');
            
            for (let opt of sourceLang.options) {
                if (opt.value.toLowerCase() === data.detected_language.toLowerCase()) {
                    sourceLang.value = opt.value;
                    break;
                }
            }
        }
    } catch (e) {
        showStatus('Detection failed. Please try again.', 'error');
    } finally {
        detectBtn.disabled = false;
        detectBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            Detect`;
    }
});
*/

// Copy buttons
copySourceBtn.addEventListener('click', () => {
    if (sourceText.value) {
        navigator.clipboard.writeText(sourceText.value).then(() => {
            showToast('Source text copied!');
        }).catch(() => {
            showStatus('Failed to copy', 'error');
        });
    }
});

copyTranslatedBtn.addEventListener('click', () => {
    const txt = translatedText.innerText;
    if (txt && !translatedText.querySelector('.placeholder-text')) {
        navigator.clipboard.writeText(txt).then(() => {
            showToast('Translation copied!');
        }).catch(() => {
            showStatus('Failed to copy', 'error');
        });
    }
});

// Quick language pairs
document.querySelectorAll('.pair-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const from = btn.dataset.from;
        const to = btn.dataset.to;
        sourceLang.value = from;
        targetLang.value = to;

        if (sourceText.value.trim()) {
            translate();
        } else {
            sourceText.focus();
        }
    });
});

// Main translate function
async function translate() {
    const text = sourceText.value.trim();
    if (!text) {
        showStatus('Please enter text to translate', 'error');
        return;
    }

    setLoading(true);
    statusMessage.textContent = '';
    statusMessage.className = 'status-message';

    try {
        const res = await fetch('/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text,
                source_lang: sourceLang.value,
                target_lang: targetLang.value
            })
        });

        const data = await res.json();

        if (data.error) {
            showStatus(data.error, 'error');
            translatedText.innerHTML = '<div class="placeholder-text">Translation failed. Please try again.</div>';
        } else {
            const translated = data.translated_text;
            currentTranslatedText = translated;
            translatedText.textContent = translated;

            if (data.model) {
                modelBadge.textContent = data.model;
                modelBadge.style.display = 'inline-block';
            }

            if (data.usage) {
                const totalTokens = data.usage.prompt_tokens + data.usage.completion_tokens;
                tokenInfo.textContent = `${totalTokens.toLocaleString()} tokens used`;
            }

            showStatus('Translation complete', 'success');

            // Save to history
            const now = new Date();
            const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            saveHistory({
                original: text,
                translated: translated,
                source: sourceLang.value,
                target: targetLang.value,
                time: timeStr
            });

            setTimeout(() => {
                statusMessage.textContent = '';
                statusMessage.className = 'status-message';
            }, 3000);
        }
    } catch (e) {
        showStatus('Network error. Please check your connection.', 'error');
    } finally {
        setLoading(false);
    }
}

// Loading state
function setLoading(loading) {
    const btnText = translateBtn.querySelector('.btn-text');
    const btnLoader = translateBtn.querySelector('.btn-loader');

    translateBtn.disabled = loading;
    translateBtn.classList.toggle('loading', loading);

    if (loading) {
        btnText.style.display = 'none';
        btnLoader.style.display = 'flex';
    } else {
        btnText.style.display = 'flex';
        btnLoader.style.display = 'none';
    }
}

// Show status
function showStatus(msg, type = '') {
    statusMessage.textContent = msg;
    statusMessage.className = `status-message ${type}`;
}

// Show toast
function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// Close history panel when clicking outside
document.addEventListener('click', (e) => {
    if (!historyPanel.contains(e.target) && e.target !== historyBtn && !historyBtn.contains(e.target)) {
        historyPanel.classList.remove('show');
    }
});

// Initialize
sourceText.focus();
renderHistory();
