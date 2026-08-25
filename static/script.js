// ========================================
// ELEMENTS
// ========================================

const inputText =
    document.getElementById("inputText");

const outputText =
    document.getElementById("outputText");

const sourceLanguage =
    document.getElementById("sourceLanguage");

const targetLanguage =
    document.getElementById("targetLanguage");

const translateBtn =
    document.getElementById("translateBtn");

const clearBtn =
    document.getElementById("clearBtn");

const copyBtn =
    document.getElementById("copyBtn");

const swapBtn =
    document.getElementById("swapBtn");

const micBtn =
    document.getElementById("micBtn");

const speakerBtn =
    document.getElementById("speakerBtn");

const charCount =
    document.getElementById("charCount");

const translationStatus =
    document.getElementById("translationStatus");

const detectedLanguage =
    document.getElementById("detectedLanguage");

const historyList =
    document.getElementById("historyList");

const clearHistoryBtn =
    document.getElementById("clearHistoryBtn");

const downloadDocumentBtn =
    document.getElementById(
        "downloadDocumentBtn"
    );
// ========================================
// DOCUMENT TRANSLATION ELEMENTS
// ========================================

const documentInput =
    document.getElementById("documentInput");

const selectedFile =
    document.getElementById("selectedFile");

const documentUpload =
    document.getElementById("documentUpload");

const translateDocumentBtn =
    document.getElementById("translateDocumentBtn");

const documentResult =
    document.getElementById("documentResult");

const documentFileName =
    document.getElementById("documentFileName");

const documentDetectedLanguage =
    document.getElementById(
        "documentDetectedLanguage"
    );

const documentTargetLanguage =
    document.getElementById(
        "documentTargetLanguage"
    );

const documentTranslation =
    document.getElementById(
        "documentTranslation"
    );

const copyDocumentBtn =
    document.getElementById(
        "copyDocumentBtn"
    );


// ========================================
// LANGUAGE NAMES
// ========================================

const languageNames = {

    auto: "Auto",

    en: "English",

    hi: "Hindi",

    fr: "French",

    es: "Spanish",

    de: "German",

    it: "Italian",

    pt: "Portuguese",

    ru: "Russian",

    ja: "Japanese",

    ko: "Korean",

    "zh-cn": "Chinese",

    ar: "Arabic",

    nl: "Dutch"

};


// ========================================
// SPEECH LANGUAGES
// ========================================

const speechLanguages = {

    en: "en-US",

    hi: "hi-IN",

    fr: "fr-FR",

    es: "es-ES",

    de: "de-DE",

    it: "it-IT",

    pt: "pt-BR",

    ru: "ru-RU",

    ja: "ja-JP",

    ko: "ko-KR",

    "zh-cn": "zh-CN",

    ar: "ar-SA",

    nl: "nl-NL"

};


// ========================================
// TRANSLATION HISTORY
// ========================================

let translationHistory =
    JSON.parse(
        localStorage.getItem(
            "lingonovaHistory"
        )
    ) || [];


// ========================================
// DISPLAY HISTORY
// ========================================

function displayHistory() {

    historyList.innerHTML = "";


    if (
        translationHistory.length === 0
    ) {

        historyList.innerHTML = `

            <div class="empty-history">

                <div class="empty-history-icon">
                    🕘
                </div>

                <p>
                    No translations yet
                </p>

                <span>
                    Your recent translations will appear here.
                </span>

            </div>

        `;

        return;
    }


    translationHistory.forEach(
        (item, index) => {

            const historyItem =
                document.createElement(
                    "div"
                );


            historyItem.className =
                "history-item";


            historyItem.innerHTML = `

                <div class="history-content">

                    <div class="history-languages">

                        <span>
                            ${escapeHtml(item.source)}
                        </span>

                        <span class="history-arrow">
                            →
                        </span>

                        <span>
                            ${escapeHtml(item.target)}
                        </span>

                    </div>


                    <p class="history-input">
                        ${escapeHtml(item.input)}
                    </p>


                    <p class="history-output">
                        ${escapeHtml(item.output)}
                    </p>


                    <span class="history-time">
                        ${escapeHtml(item.time)}
                    </span>

                </div>


                <div class="history-actions">

                    <button
                        class="history-copy"
                        data-index="${index}"
                        title="Copy"
                    >
                        📋
                    </button>


                    <button
                        class="history-use"
                        data-index="${index}"
                        title="Use translation"
                    >
                        ↩
                    </button>

                </div>

            `;


            historyList.appendChild(
                historyItem
            );

        }
    );

}


// ========================================
// ESCAPE HTML
// ========================================

function escapeHtml(text) {

    const div =
        document.createElement("div");

    div.textContent =
        text;

    return div.innerHTML;

}


// ========================================
// SAVE HISTORY
// ========================================

function saveHistory(
    input,
    output,
    source,
    target
) {

    const now =
        new Date();


    const time =
        now.toLocaleString(
            [],
            {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit"
            }
        );


    const historyItem = {

        input: input,

        output: output,

        source:
            languageNames[source] ||
            source,

        target:
            languageNames[target] ||
            target,

        time: time

    };


    translationHistory.unshift(
        historyItem
    );


    translationHistory =
        translationHistory.slice(
            0,
            10
        );


    localStorage.setItem(
        "lingonovaHistory",
        JSON.stringify(
            translationHistory
        )
    );


    displayHistory();

}


// ========================================
// HISTORY COPY
// ========================================

historyList.addEventListener(
    "click",
    async (event) => {

        const button =
            event.target.closest(
                ".history-copy"
            );


        if (!button) {
            return;
        }


        const index =
            Number(
                button.dataset.index
            );


        const item =
            translationHistory[index];


        if (!item) {
            return;
        }


        try {

            await navigator.clipboard.writeText(
                item.output
            );


            button.textContent =
                "✓";


            setTimeout(
                () => {

                    button.textContent =
                        "📋";

                },
                1200
            );


        } catch (error) {

            console.error(
                "Copy failed:",
                error
            );

        }

    }
);


// ========================================
// USE HISTORY TRANSLATION
// ========================================

historyList.addEventListener(
    "click",
    (event) => {

        const button =
            event.target.closest(
                ".history-use"
            );


        if (!button) {
            return;
        }


        const index =
            Number(
                button.dataset.index
            );


        const item =
            translationHistory[index];


        if (!item) {
            return;
        }


        inputText.value =
            item.input;


        outputText.textContent =
            item.output;


        outputText.classList.add(
            "active"
        );


        charCount.textContent =
            `${item.input.length} / 5000`;


        translationStatus.textContent =
            "Loaded from history";

    }
);


// ========================================
// CLEAR HISTORY
// ========================================

clearHistoryBtn.addEventListener(
    "click",
    () => {

        if (
            translationHistory.length === 0
        ) {

            return;
        }


        const confirmed =
            confirm(
                "Clear all translation history?"
            );


        if (!confirmed) {
            return;
        }


        translationHistory = [];


        localStorage.removeItem(
            "lingonovaHistory"
        );


        displayHistory();

    }
);


// ========================================
// CHARACTER COUNTER
// ========================================

inputText.addEventListener(
    "input",
    () => {

        const count =
            inputText.value.length;


        charCount.textContent =
            `${count} / 5000`;


        if (
            sourceLanguage.value ===
            "auto"
        ) {

            detectedLanguage.textContent =
                "Language: Auto";

        }

    }
);


// ========================================
// SOURCE LANGUAGE CHANGE
// ========================================

sourceLanguage.addEventListener(
    "change",
    () => {

        if (
            sourceLanguage.value ===
            "auto"
        ) {

            detectedLanguage.textContent =
                "Language: Auto";

        } else {

            detectedLanguage.textContent =
                `Language: ${
                    languageNames[
                        sourceLanguage.value
                    ]
                }`;

        }

    }
);


// ========================================
// CLEAR INPUT
// ========================================

clearBtn.addEventListener(
    "click",
    () => {

        inputText.value = "";


        outputText.textContent =
            "Your translation will appear here...";


        outputText.classList.remove(
            "active"
        );


        translationStatus.textContent =
            "Ready to translate";


        detectedLanguage.textContent =
            "Language: Auto";


        charCount.textContent =
            "0 / 5000";

    }
);


// ========================================
// COPY TRANSLATION
// ========================================

copyBtn.addEventListener(
    "click",
    async () => {

        const text =
            outputText.textContent.trim();


        if (
            !text ||
            text ===
            "Your translation will appear here..."
        ) {

            return;
        }


        try {

            await navigator.clipboard.writeText(
                text
            );


            copyBtn.textContent =
                "Copied!";


            setTimeout(
                () => {

                    copyBtn.textContent =
                        "Copy";

                },
                1500
            );


        } catch (error) {

            console.error(
                "Copy failed:",
                error
            );

        }

    }
);


// ========================================
// SWAP LANGUAGES
// ========================================

swapBtn.addEventListener(
    "click",
    () => {

        if (
            sourceLanguage.value ===
            "auto"
        ) {

            alert(
                "Please select a source language before swapping."
            );

            return;
        }


        const oldSource =
            sourceLanguage.value;


        const oldTarget =
            targetLanguage.value;


        sourceLanguage.value =
            oldTarget;


        targetLanguage.value =
            oldSource;


        const translatedText =
            outputText.textContent;


        if (
            translatedText &&
            translatedText !==
            "Your translation will appear here..."
        ) {

            inputText.value =
                translatedText;


            outputText.textContent =
                "Your translation will appear here...";


            outputText.classList.remove(
                "active"
            );


            charCount.textContent =
                `${inputText.value.length} / 5000`;

        }


        detectedLanguage.textContent =
            `Language: ${
                languageNames[
                    sourceLanguage.value
                ]
            }`;

    }
);


// ========================================
// VOICE INPUT
// ========================================

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;


let recognition = null;

let isListening = false;


if (SpeechRecognition) {

    recognition =
        new SpeechRecognition();


    recognition.continuous =
        false;


    recognition.interimResults =
        false;


    recognition.maxAlternatives =
        1;


    micBtn.addEventListener(
        "click",
        () => {

            if (isListening) {

                recognition.stop();

                return;
            }


            let selectedLanguage =
                sourceLanguage.value;


            if (
                selectedLanguage ===
                "auto"
            ) {

                selectedLanguage =
                    "en";

            }


            recognition.lang =
                speechLanguages[
                    selectedLanguage
                ] || "en-US";


            try {

                recognition.start();


                isListening = true;


                micBtn.classList.add(
                    "listening"
                );


                micBtn.textContent =
                    "🔴";


                translationStatus.textContent =
                    "Listening...";

            } catch (error) {

                console.error(
                    "Microphone error:",
                    error
                );

            }

        }
    );


    recognition.addEventListener(
        "result",
        (event) => {

            const transcript =
                event.results[0][0]
                    .transcript;


            inputText.value =
                transcript;


            charCount.textContent =
                `${transcript.length} / 5000`;


            translationStatus.textContent =
                "Voice input captured";


            if (
                sourceLanguage.value ===
                "auto"
            ) {

                detectedLanguage.textContent =
                    "Language: Detecting...";

            }

        }
    );


    recognition.addEventListener(
        "end",
        () => {

            isListening = false;


            micBtn.classList.remove(
                "listening"
            );


            micBtn.textContent =
                "🎙️";


            if (
                inputText.value.trim()
            ) {

                translationStatus.textContent =
                    "Voice input ready";

            } else {

                translationStatus.textContent =
                    "Ready to translate";

            }

        }
    );


    recognition.addEventListener(
        "error",
        (event) => {

            console.error(
                "Speech recognition error:",
                event.error
            );


            isListening = false;


            micBtn.classList.remove(
                "listening"
            );


            micBtn.textContent =
                "🎙️";


            if (
                event.error ===
                "not-allowed"
            ) {

                translationStatus.textContent =
                    "Microphone permission denied";


                alert(
                    "Please allow microphone permission in your browser."
                );

            } else {

                translationStatus.textContent =
                    "Voice input failed";

            }

        }
    );


} else {

    micBtn.addEventListener(
        "click",
        () => {

            alert(
                "Voice input is not supported in this browser."
            );

        }
    );

}


// ========================================
// TEXT TO SPEECH
// ========================================

speakerBtn.addEventListener(
    "click",
    () => {

        const text =
            outputText.textContent.trim();


        if (
            !text ||
            text ===
            "Your translation will appear here..."
        ) {

            return;
        }


        if (
            !("speechSynthesis" in window)
        ) {

            alert(
                "Text-to-speech is not supported in this browser."
            );

            return;
        }


        window.speechSynthesis.cancel();


        const speech =
            new SpeechSynthesisUtterance(
                text
            );


        speech.lang =
            speechLanguages[
                targetLanguage.value
            ] || "en-US";


        speech.rate =
            0.95;


        speech.pitch =
            1;


        window.speechSynthesis.speak(
            speech
        );

    }
);


// ========================================
// TEXT TRANSLATION
// ========================================

translateBtn.addEventListener(
    "click",
    async () => {

        const text =
            inputText.value.trim();


        if (!text) {

            alert(
                "Please enter some text to translate."
            );

            return;
        }


        if (
            sourceLanguage.value !==
            "auto" &&
            sourceLanguage.value ===
            targetLanguage.value
        ) {

            outputText.textContent =
                text;


            outputText.classList.add(
                "active"
            );


            translationStatus.textContent =
                "Same language";


            detectedLanguage.textContent =
                `Detected: ${
                    languageNames[
                        sourceLanguage.value
                    ]
                }`;


            return;
        }


        translateBtn.classList.add(
            "loading"
        );


        translateBtn
            .querySelector(
                "span:first-child"
            )
            .textContent =
            "Translating...";


        translationStatus.textContent =
            "Processing...";


        try {

            const response =
                await fetch(
                    "/translate",
                    {

                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({

                                text:
                                    text,

                                source:
                                    sourceLanguage.value,

                                target:
                                    targetLanguage.value

                            })

                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.error ||
                    "Translation failed"
                );

            }


            outputText.textContent =
                data.translation;


            outputText.classList.add(
                "active"
            );


            translationStatus.textContent =
                "Translation complete";


            if (
                data.detected_language
            ) {

                detectedLanguage.textContent =
                    `Detected: ${
                        data.detected_language
                    }`;

            }


            saveHistory(
                text,
                data.translation,
                data.detected_code ||
                    sourceLanguage.value,
                targetLanguage.value
            );


        } catch (error) {

            console.error(
                "Translation error:",
                error
            );


            outputText.textContent =
                error.message ||
                "Unable to translate right now.";


            outputText.classList.remove(
                "active"
            );


            translationStatus.textContent =
                "Translation failed";

        } finally {

            translateBtn.classList.remove(
                "loading"
            );


            translateBtn
                .querySelector(
                    "span:first-child"
                )
                .textContent =
                "Translate";

        }

    }
);


// ========================================
// DOCUMENT FILE SELECTION
// ========================================

if (documentInput) {

    documentInput.addEventListener(
        "change",
        () => {

            const file =
                documentInput.files[0];


            if (!file) {

                selectedFile.textContent =
                    "No file selected";

                translateDocumentBtn.disabled =
                    true;

                documentUpload.classList.remove(
                    "file-selected"
                );

                return;
            }


            const allowedTypes = [
                ".txt",
                ".pdf",
                ".docx"
            ];


            const fileName =
                file.name.toLowerCase();


            const isAllowed =
                allowedTypes.some(
                    (extension) =>
                        fileName.endsWith(
                            extension
                        )
                );


            if (!isAllowed) {

                alert(
                    "Please select a TXT, PDF or DOCX file."
                );


                documentInput.value = "";


                selectedFile.textContent =
                    "No file selected";


                translateDocumentBtn.disabled =
                    true;


                return;
            }


            selectedFile.innerHTML = `

                <span class="file-name">
                    ${escapeHtml(file.name)}
                </span>

                <span class="file-size">
                    (${formatFileSize(file.size)})
                </span>

            `;


            translateDocumentBtn.disabled =
                false;


            documentUpload.classList.add(
                "file-selected"
            );


            documentResult.classList.remove(
                "show"
            );

        }
    );

}


// ========================================
// FORMAT FILE SIZE
// ========================================

function formatFileSize(bytes) {

    if (bytes === 0) {
        return "0 Bytes";
    }


    const units = [
        "Bytes",
        "KB",
        "MB",
        "GB"
    ];


    const index =
        Math.floor(
            Math.log(bytes) /
            Math.log(1024)
        );


    return (
        parseFloat(
            (
                bytes /
                Math.pow(
                    1024,
                    index
                )
            ).toFixed(2)
        ) +
        " " +
        units[index]
    );

}


// ========================================
// DOCUMENT TRANSLATION
// ========================================

if (translateDocumentBtn) {

    translateDocumentBtn.addEventListener(
        "click",
        async () => {

            const file =
                documentInput.files[0];


            if (!file) {

                alert(
                    "Please select a document first."
                );

                return;
            }


            if (
                sourceLanguage.value !==
                "auto" &&
                sourceLanguage.value ===
                targetLanguage.value
            ) {

                alert(
                    "Source and target languages cannot be the same."
                );

                return;
            }


            translateDocumentBtn.disabled =
                true;


            const buttonText =
                translateDocumentBtn.querySelector(
                    "span:first-child"
                );


            buttonText.textContent =
                "Translating Document...";


            documentResult.classList.remove(
                "show"
            );


            documentTranslation.textContent =
                "Processing your document...";


            try {

                const formData =
                    new FormData();


                formData.append(
                    "file",
                    file
                );


                formData.append(
                    "source",
                    sourceLanguage.value
                );


                formData.append(
                    "target",
                    targetLanguage.value
                );


                const response =
                    await fetch(
                        "/translate-document",
                        {

                            method: "POST",

                            body: formData

                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.error ||
                        "Document translation failed."
                    );

                }


                documentFileName.textContent =
                    file.name;


                documentDetectedLanguage.textContent =
                    `Detected: ${
                        data.detected_language ||
                        languageNames[
                            sourceLanguage.value
                        ] ||
                        "Auto"
                    }`;


                documentTargetLanguage.textContent =
                    `Target: ${
                        data.target_language ||
                        languageNames[
                            targetLanguage.value
                        ] ||
                        targetLanguage.value
                    }`;


                documentTranslation.textContent =
                    data.translation ||
                    "No translation was returned.";


                documentResult.classList.add(
                    "show"
                );


            } catch (error) {

                console.error(
                    "Document translation error:",
                    error
                );


                documentTranslation.textContent =
                    error.message ||
                    "Unable to translate the document.";


                documentFileName.textContent =
                    file.name;


                documentResult.classList.add(
                    "show"
                );

            } finally {

                translateDocumentBtn.disabled =
                    false;


                buttonText.textContent =
                    "Translate Document";

            }

        }
    );

}


// ========================================
// COPY DOCUMENT TRANSLATION
// ========================================

if (copyDocumentBtn) {

    copyDocumentBtn.addEventListener(
        "click",
        async () => {

            const text =
                documentTranslation.textContent.trim();


            if (
                !text ||
                text ===
                "Processing your document..."
            ) {

                return;
            }


            try {

                await navigator.clipboard.writeText(
                    text
                );


                copyDocumentBtn.textContent =
                    "Copied!";


                setTimeout(
                    () => {

                        copyDocumentBtn.textContent =
                            "Copy";

                    },
                    1500
                );


            } catch (error) {

                console.error(
                    "Document copy failed:",
                    error
                );

            }

        }
    );

}
// ========================================
// DOWNLOAD DOCUMENT TRANSLATION
// ========================================

if (downloadDocumentBtn) {

    downloadDocumentBtn.addEventListener(
        "click",
        () => {

            const text =
                documentTranslation.textContent.trim();

            if (
                !text ||
                text ===
                "Processing your document..."
            ) {
                return;
            }

            const fileName =
                documentFileName.textContent
                    .trim();

            const baseName =
                fileName
                    .replace(/\.[^/.]+$/, "");

            const blob =
                new Blob(
                    [text],
                    {
                        type:
                            "text/plain;charset=utf-8"
                    }
                );

            const url =
                URL.createObjectURL(blob);

            const link =
                document.createElement("a");

            link.href = url;

            link.download =
                `${baseName}_translated.txt`;

            document.body.appendChild(link);

            link.click();

            document.body.removeChild(link);

            URL.revokeObjectURL(url);
        }
    );

}

// ========================================
// INITIALIZE
// ========================================

displayHistory();