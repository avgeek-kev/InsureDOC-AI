document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const fileInput = document.getElementById("file-input");
    const dropZone = document.getElementById("drop-zone");
    const selectedFileContainer = document.getElementById("selected-file-container");
    const selectedFileName = document.getElementById("selected-file-name");
    const clearFileBtn = document.getElementById("clear-file");
    const btnProcess = document.getElementById("btn-process");
    const errorBanner = document.getElementById("error-banner");
    const errorMessage = document.getElementById("error-message");
    const closeErrorBtn = document.getElementById("close-error");

    // Landing Page & Navigation Elements
    const landingFileInput = document.getElementById("landing-file-input");
    const landingDropZone = document.getElementById("landing-drop-zone");
    const navBrandHome = document.getElementById("nav-brand-home");
    const navLinkUpload = document.getElementById("nav-link-upload");
    const navLinkExtractor = document.getElementById("nav-link-extractor");
    const navLinkApiDocs = document.getElementById("nav-link-apidocs");
    const apiModal = document.getElementById("api-modal");
    const closeApiModalBtn = document.getElementById("close-api-modal");
    const btnModalClose = document.getElementById("btn-modal-close");
    const navBtnGetStarted = document.getElementById("nav-btn-getstarted");
    const heroBtnUpload = document.getElementById("hero-btn-upload");
    const heroBtnDashboard = document.getElementById("hero-btn-dashboard");

    // UI States
    const stateIdle = document.getElementById("state-idle");
    const stateLoading = document.getElementById("state-loading");
    const stateResults = document.getElementById("state-results");

    // Pipeline Steps
    const stepExtract = document.getElementById("step-extract");
    const stepSpacy = document.getElementById("step-spacy");
    const stepAi = document.getElementById("step-ai");

    // Results Elements
    const resultSummary = document.getElementById("result-summary");
    const resultPolicyType = document.getElementById("result-policy-type");
    const resultInsuredParty = document.getElementById("result-insured-party");
    const resultCoverage = document.getElementById("result-coverage");
    const resultPremium = document.getElementById("result-premium");
    const resultEffective = document.getElementById("result-effective");
    const resultExpiry = document.getElementById("result-expiry");
    const resultExclusions = document.getElementById("result-exclusions");
    const noExclusionsMsg = document.getElementById("no-exclusions-msg");


    // State variables
    let selectedFile = null;
    let activeSessionId = null;
    let activeRawText = "";

    // Close Error Banner
    closeErrorBtn.addEventListener("click", () => {
        errorBanner.classList.add("hidden");
    });

    function showError(message) {
        errorMessage.textContent = message;
        errorBanner.classList.remove("hidden");
        errorBanner.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function clearError() {
        errorBanner.classList.add("hidden");
    }

    // Page state navigation transitions
    function transitionToWorkspace() {
        const appLanding = document.getElementById("app-landing");
        const appWorkspace = document.getElementById("app-workspace");
        
        appLanding.classList.add("hidden");
        appWorkspace.classList.remove("hidden");
        
        navLinkUpload.classList.remove("active");
        navLinkExtractor.classList.add("active");
        if (navLinkApiDocs) navLinkApiDocs.classList.remove("active");
    }

    // Go back to landing page
    function transitionToLanding() {
        const appLanding = document.getElementById("app-landing");
        const appWorkspace = document.getElementById("app-workspace");
        
        appLanding.classList.remove("hidden");
        appWorkspace.classList.add("hidden");
        
        navLinkUpload.classList.add("active");
        navLinkExtractor.classList.remove("active");
        if (navLinkApiDocs) navLinkApiDocs.classList.remove("active");
        
        clearSelectedFile();
        clearError();
    }

    // Navigation events
    navBrandHome.addEventListener("click", (e) => {
        e.preventDefault();
        transitionToLanding();
    });
    navLinkUpload.addEventListener("click", (e) => {
        e.preventDefault();
        transitionToLanding();
    });
    navLinkExtractor.addEventListener("click", (e) => {
        e.preventDefault();
        if (selectedFile) {
            transitionToWorkspace();
        } else {
            showError("Please upload a policy document first to access the dashboard.");
        }
    });
    if (navLinkApiDocs && apiModal) {
        navLinkApiDocs.addEventListener("click", (e) => {
            e.preventDefault();
            apiModal.classList.remove("hidden");
        });
    }

    if (closeApiModalBtn && apiModal) {
        closeApiModalBtn.addEventListener("click", () => {
            apiModal.classList.add("hidden");
        });
    }

    if (btnModalClose && apiModal) {
        btnModalClose.addEventListener("click", () => {
            apiModal.classList.add("hidden");
        });
    }

    if (apiModal) {
        apiModal.addEventListener("click", (e) => {
            if (e.target === apiModal) {
                apiModal.classList.add("hidden");
            }
        });
    }
    
    // CTA Button events
    if (navBtnGetStarted) {
        navBtnGetStarted.addEventListener("click", () => {
            if (landingFileInput) landingFileInput.click();
        });
    }
    if (heroBtnUpload) {
        heroBtnUpload.addEventListener("click", () => {
            if (landingFileInput) landingFileInput.click();
        });
    }
    if (heroBtnDashboard) {
        heroBtnDashboard.addEventListener("click", () => {
            if (selectedFile) {
                transitionToWorkspace();
            } else {
                showError("Please upload a policy document first to view the dashboard.");
            }
        });
    }

    // File selection handling
    function handleFileSelection(file, autoStart = false) {
        if (!file) return;

        const validTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
        const fileExt = file.name.slice(((file.name.lastIndexOf(".") - 1) >>> 0) + 2).toLowerCase();
        
        const isPdf = file.type === "application/pdf" || fileExt === "pdf";
        const isImage = file.type.startsWith("image/") || ["png", "jpg", "jpeg"].includes(fileExt);

        if (!isPdf && !isImage) {
            showError("Invalid file type. Please select a PDF document or an image (PNG, JPG, JPEG).");
            clearSelectedFile();
            return;
        }

        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            showError("File is too large. Maximum size allowed is 10MB.");
            clearSelectedFile();
            return;
        }

        clearError();
        selectedFile = file;
        selectedFileName.textContent = file.name;
        selectedFileContainer.classList.remove("hidden");
        dropZone.classList.add("hidden");
        btnProcess.disabled = false;

        if (autoStart) {
            transitionToWorkspace();
            setTimeout(() => {
                btnProcess.click();
            }, 100);
        }
    }

    function clearSelectedFile() {
        selectedFile = null;
        fileInput.value = "";
        if (landingFileInput) landingFileInput.value = "";
        selectedFileContainer.classList.add("hidden");
        dropZone.classList.remove("hidden");
        btnProcess.disabled = true;
        
        // Reset chat session state
        activeSessionId = null;
        activeRawText = "";
        resetChatUI();
    }

    clearFileBtn.addEventListener("click", () => {
        clearSelectedFile();
        transitionToLanding();
    });

    // File Input events (Workspace)
    fileInput.addEventListener("change", (e) => {
        handleFileSelection(e.target.files[0], false);
    });

    // File Input events (Landing Page)
    landingFileInput.addEventListener("change", (e) => {
        handleFileSelection(e.target.files[0], true);
    });

    // Drag and Drop events (Workspace)
    ["dragenter", "dragover"].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.add("dragover");
        }, false);
    });

    ["dragleave", "drop"].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.remove("dragover");
        }, false);
    });

    dropZone.addEventListener("drop", (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFileSelection(files[0], false);
    });

    // Drag and Drop events (Landing Page)
    ["dragenter", "dragover"].forEach(eventName => {
        landingDropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            landingDropZone.classList.add("dragover");
        }, false);
    });

    ["dragleave", "drop"].forEach(eventName => {
        landingDropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            landingDropZone.classList.remove("dragover");
        }, false);
    });

    landingDropZone.addEventListener("drop", (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFileSelection(files[0], true);
    });

    // Pipeline Steps visual update
    let stepInterval = null;
    function startPipelineVisualization() {
        // Reset steps
        [stepExtract, stepSpacy, stepAi].forEach(el => {
            el.className = "step";
        });
        
        stepExtract.classList.add("active");
        
        let counter = 0;
        stepInterval = setInterval(() => {
            counter++;
            if (counter === 1) {
                stepExtract.classList.remove("active");
                stepExtract.classList.add("completed");
                stepSpacy.classList.add("active");
            } else if (counter === 2) {
                stepSpacy.classList.remove("active");
                stepSpacy.classList.add("completed");
                stepAi.classList.add("active");
            } else {
                clearInterval(stepInterval);
            }
        }, 1200);
    }

    function stopPipelineVisualization(success = true) {
        if (stepInterval) {
            clearInterval(stepInterval);
        }
        if (success) {
            [stepExtract, stepSpacy, stepAi].forEach(el => {
                el.className = "step completed";
            });
        }
    }

    // Process file pipeline call
    btnProcess.addEventListener("click", async () => {
        if (!selectedFile) return;

        // Reset chat session state for new document
        activeSessionId = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : generateUUID();
        activeRawText = "";
        resetChatUI();

        clearError();
        
        // Show Loading State
        stateIdle.classList.add("hidden");
        stateResults.classList.add("hidden");
        stateLoading.classList.remove("hidden");
        
        startPipelineVisualization();

        const formData = new FormData();
        formData.append("file", selectedFile);

        try {
            // 1. Local document text and entities extraction
            const response = await fetch("/api/extract", {
                method: "POST",
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Server returned an error processing the document.");
            }

            const extractResult = await response.json();
            const extractedText = extractResult.raw_text;

            // 2. Call n8n webhook with 30s timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000);

            let n8nResponse;
            try {
                n8nResponse = await fetch("https://avgeekosprey.app.n8n.cloud/webhook/insuredoc", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ 
                        text: extractedText,
                        documentText: extractedText 
                    }),
                    signal: controller.signal
                });
                clearTimeout(timeoutId);
            } catch (fetchError) {
                clearTimeout(timeoutId);
                throw new Error("Something went wrong talking to the extraction service, please try again");
            }

            if (!n8nResponse.ok) {
                let errorData;
                try {
                    errorData = await n8nResponse.json();
                } catch (_) {}
                throw new Error((errorData && errorData.error) || "Something went wrong talking to the extraction service, please try again");
            }

            const n8nData = await n8nResponse.json();
            
            if (n8nData && n8nData.success === true) {
                stopPipelineVisualization(true);
                
                // Wait brief moment for animations to catch up
                setTimeout(() => {
                    stateLoading.classList.add("hidden");
                    renderResults({
                        raw_text: extractResult.raw_text,
                        entities: extractResult.entities,
                        structured_data: n8nData.data
                    });
                    stateResults.classList.remove("hidden");
                }, 500);
            } else {
                const errMsg = (n8nData && n8nData.error) || "Something went wrong talking to the extraction service, please try again";
                throw new Error(errMsg);
            }

        } catch (error) {
            stopPipelineVisualization(false);
            stateLoading.classList.add("hidden");
            stateIdle.classList.remove("hidden");
            showError(error.message || "An unexpected error occurred during processing.");
        }
    });

    // Render results on UI
    function renderResults(data) {
        // Set active raw text for Chat feature
        activeRawText = data.raw_text || "";

        // AI Agent extraction results
        const structured = data.structured_data || {};

        // Summary with paragraph formatting and toggle
        const summaryText = structured.plain_language_summary || "";
        resultSummary.innerHTML = "";
        
        const btnToggleSummary = document.getElementById("btn-toggle-summary");
        const summaryContentWrapper = document.getElementById("summary-content-wrapper");
        
        if (summaryText) {
            const paragraphs = summaryText.split(/\n\n+/);
            paragraphs.forEach(pText => {
                const trimmed = pText.trim();
                if (trimmed) {
                    const p = document.createElement("p");
                    p.className = "summary-paragraph";
                    p.innerHTML = trimmed.replace(/\n/g, "<br>");
                    resultSummary.appendChild(p);
                }
            });
            
            const wordCount = summaryText.split(/\s+/).length;
            if (btnToggleSummary && summaryContentWrapper) {
                if (wordCount > 100 || paragraphs.length > 1) {
                    btnToggleSummary.style.display = "inline-block";
                    summaryContentWrapper.classList.remove("expanded");
                    btnToggleSummary.innerHTML = "READ FULL SUMMARY &darr;";
                } else {
                    btnToggleSummary.style.display = "none";
                    summaryContentWrapper.classList.add("expanded");
                }
            }
        } else {
            resultSummary.textContent = "N/A";
            if (btnToggleSummary) btnToggleSummary.style.display = "none";
        }
        
        // Structured specs
        resultPolicyType.textContent = structured.policy_type || "N/A";
        resultInsuredParty.textContent = structured.insured_party || "N/A";
        resultCoverage.textContent = structured.coverage_amount || "N/A";
        resultPremium.textContent = structured.premium || "N/A";
        resultEffective.textContent = structured.effective_date || "N/A";
        resultExpiry.textContent = structured.expiry_date || "N/A";

        // Exclusions
        resultExclusions.innerHTML = "";
        if (structured.key_exclusions && structured.key_exclusions.length > 0) {
            noExclusionsMsg.classList.add("hidden");
            structured.key_exclusions.forEach(excl => {
                const li = document.createElement("li");
                li.textContent = excl;
                resultExclusions.appendChild(li);
            });
        } else {
            noExclusionsMsg.classList.remove("hidden");
        }

        // Risk Factors
        const resultRisks = document.getElementById("result-risks");
        const noRisksMsg = document.getElementById("no-risks-msg");
        if (resultRisks && noRisksMsg) {
            resultRisks.innerHTML = "";
            if (structured.risk_factors && structured.risk_factors.length > 0) {
                noRisksMsg.classList.add("hidden");
                structured.risk_factors.forEach(risk => {
                    const li = document.createElement("li");
                    li.textContent = risk;
                    resultRisks.appendChild(li);
                });
            } else {
                noRisksMsg.classList.remove("hidden");
            }
        }
    }

    // Helper: UUID Generation
    function generateUUID() {
        var d = new Date().getTime();
        var d2 = ((typeof performance !== 'undefined') && performance.now && (performance.now()*1000)) || 0;
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            var r = Math.random() * 16;
            if(d > 0){
                r = (d + r)%16 | 0;
                d = Math.floor(d/16);
            } else {
                r = (d2 + r)%16 | 0;
                d2 = Math.floor(d2/16);
            }
            return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        });
    }

    // Helper: Reset Chat UI
    function resetChatUI() {
        const chatMessages = document.getElementById("chat-messages");
        if (chatMessages) {
            chatMessages.innerHTML = `
                <div class="chat-message system">
                    Welcome to InsureDoc AI Cognitive Chat. Ask any question about the uploaded document.
                </div>
            `;
        }
        const chatInputField = document.getElementById("chat-input-field");
        if (chatInputField) {
            chatInputField.value = "";
            chatInputField.disabled = false;
        }
        const chatSendBtn = document.getElementById("chat-send-btn");
        if (chatSendBtn) {
            chatSendBtn.disabled = false;
        }
    }

    // Helper: Add Chat Message Bubble
    function addChatMessage(sender, text) {
        const chatMessages = document.getElementById("chat-messages");
        if (!chatMessages) return;
        
        const typingIndicator = document.getElementById("chat-typing-indicator");
        if (typingIndicator) {
            typingIndicator.remove();
        }
        
        const messageEl = document.createElement("div");
        messageEl.className = `chat-message ${sender}`;
        messageEl.textContent = text;
        
        chatMessages.appendChild(messageEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    // Helper: Show Typing Indicator
    function showChatTypingIndicator() {
        const chatMessages = document.getElementById("chat-messages");
        if (!chatMessages) return;
        
        if (document.getElementById("chat-typing-indicator")) return;
        
        const indicatorEl = document.createElement("div");
        indicatorEl.id = "chat-typing-indicator";
        indicatorEl.className = "typing-indicator";
        
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement("span");
            dot.className = "typing-dot";
            indicatorEl.appendChild(dot);
        }
        
        chatMessages.appendChild(indicatorEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    // Helper: Remove Typing Indicator
    function removeChatTypingIndicator() {
        const typingIndicator = document.getElementById("chat-typing-indicator");
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    // Action: Send Chat Question
    async function sendChatQuestion() {
        const chatInputField = document.getElementById("chat-input-field");
        const chatSendBtn = document.getElementById("chat-send-btn");
        if (!chatInputField || !chatSendBtn) return;
        
        const question = chatInputField.value.trim();
        if (!question) return;
        
        addChatMessage("user", question);
        
        chatInputField.value = "";
        chatInputField.disabled = true;
        chatSendBtn.disabled = true;
        
        showChatTypingIndicator();
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);
        
        try {
            const response = await fetch("https://avgeekosprey.app.n8n.cloud/webhook/insuredoc-chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    documentText: activeRawText,
                    question: question,
                    sessionId: activeSessionId
                }),
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            removeChatTypingIndicator();
            
            if (!response.ok) {
                throw new Error("HTTP error");
            }
            
            const data = await response.json();
            if (data && data.success === true) {
                addChatMessage("assistant", data.answer);
            } else {
                const errMsg = (data && data.error) || "Sorry, I couldn't answer that — try again";
                addChatMessage("error", errMsg);
            }
        } catch (error) {
            clearTimeout(timeoutId);
            removeChatTypingIndicator();
            addChatMessage("error", "Sorry, I couldn't answer that — try again");
        } finally {
            chatInputField.disabled = false;
            chatSendBtn.disabled = false;
            chatInputField.focus();
        }
    }

    // Chat Event Listeners
    const chatInputField = document.getElementById("chat-input-field");
    const chatSendBtn = document.getElementById("chat-send-btn");
    if (chatSendBtn) {
        chatSendBtn.addEventListener("click", sendChatQuestion);
    }
    if (chatInputField) {
        chatInputField.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                sendChatQuestion();
            }
        });
    }

    // Toggle Summary Expand/Collapse Listener
    const btnToggleSummary = document.getElementById("btn-toggle-summary");
    const summaryContentWrapper = document.getElementById("summary-content-wrapper");
    if (btnToggleSummary && summaryContentWrapper) {
        btnToggleSummary.addEventListener("click", () => {
            if (summaryContentWrapper.classList.contains("expanded")) {
                summaryContentWrapper.classList.remove("expanded");
                btnToggleSummary.innerHTML = "READ FULL SUMMARY &darr;";
            } else {
                summaryContentWrapper.classList.add("expanded");
                btnToggleSummary.innerHTML = "SHOW LESS &uarr;";
            }
        });
    }
});
