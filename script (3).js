/* =========================================
   NEXAAI — SCRIPT.JS
========================================= */


/* =========================================
   STATE
========================================= */

let username = "";
let connectionCode = "";
let codeSeconds = 300;
let timerInterval = null;


/* =========================================
   ELEMENTS
========================================= */

const loginScreen =
    document.getElementById("loginScreen");

const connectScreen =
    document.getElementById("connectScreen");

const dashboard =
    document.getElementById("dashboard");

const usernameInput =
    document.getElementById("username");

const loginButton =
    document.getElementById("loginButton");

const loginError =
    document.getElementById("loginError");

const connectionCodeElement =
    document.getElementById("connectionCode");

const timerElement =
    document.getElementById("timer");

const connectionStatus =
    document.getElementById("connectionStatus");

const toast =
    document.getElementById("toast");

const logoutModal =
    document.getElementById("logoutModal");


/* =========================================
   TOAST
========================================= */

function showToast(message) {

    if (!toast) return;

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(
        showToast.timeout
    );

    showToast.timeout =
        setTimeout(() => {

            toast.classList.remove(
                "show"
            );

        }, 3000);
}


/* =========================================
   ERROR
========================================= */

function showError(message) {

    loginError.textContent = message;

    loginError.classList.remove(
        "shake"
    );

    void loginError.offsetWidth;

    loginError.classList.add(
        "shake"
    );
}


/* =========================================
   ROBLOX USERNAME FORMAT
========================================= */

function validRobloxUsername(name) {

    if (!name) {
        return false;
    }

    if (name.length < 3) {
        return false;
    }

    if (name.length > 20) {
        return false;
    }

    return /^[A-Za-z0-9_]+$/.test(name);
}


/* =========================================
   LOGIN
========================================= */

async function login() {

    loginError.textContent = "";

    const value =
        usernameInput.value.trim();


    if (!value) {

        showError(
            "Please enter your Roblox username."
        );

        return;
    }


    if (!validRobloxUsername(value)) {

        showError(
            "Invalid Roblox username format."
        );

        return;
    }


    /*
       IMPORTANT:

       This frontend-only version cannot
       contact Roblox securely.

       To verify whether the account
       REALLY EXISTS, your backend must
       expose something like:

       POST /api/check-username

       and return:

       {
           "success": true,
           "user": {
               "id": 123,
               "name": "Username"
           }
       }

       Without that backend, claiming that
       every username is real would be fake.
    */


    loginButton.disabled = true;

    loginButton.textContent =
        "Checking...";


    try {

        /*
           If your backend exists, this will
           automatically use it.

           If it doesn't exist, the fallback
           frontend mode is used.
        */

        const response =
            await fetch(
                "/api/check-username",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            username: value
                        })
                }
            );


        if (!response.ok) {

            const data =
                await response
                    .json()
                    .catch(() => ({}));

            throw new Error(
                data.error ||
                "This Roblox username does not exist."
            );
        }


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.error ||
                "This Roblox username does not exist."
            );
        }


        username =
            data.user.name;


    } catch (error) {

        /*
           If there is no backend,
           don't pretend the username
           was verified.

           This message tells you exactly
           why login cannot be completed.
        */

        showError(
            "Roblox verification is unavailable. Connect the website to your backend first."
        );

        loginButton.disabled = false;

        loginButton.textContent =
            "Continue";

        return;
    }


    localStorage.setItem(
        "nexa_username",
        username
    );


    createConnectionCode();

    loginScreen.classList.add(
        "hidden"
    );

    connectScreen.classList.remove(
        "hidden"
    );


    loginButton.disabled = false;

    loginButton.textContent =
        "Continue";
}


/* =========================================
   LOGIN EVENTS
========================================= */

if (loginButton) {

    loginButton.addEventListener(
        "click",
        login
    );
}

if (usernameInput) {

    usernameInput.addEventListener(
        "keydown",
        event => {

            if (event.key === "Enter") {
                login();
            }

        }
    );
}


/* =========================================
   CONNECTION CODE
========================================= */

function generateConnectionCode() {

    const chars =
        "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    let code = "";

    for (let i = 0; i < 6; i++) {

        code +=
            chars[
                Math.floor(
                    Math.random() *
                    chars.length
                )
            ];
    }

    return code;
}


function createConnectionCode() {

    connectionCode =
        generateConnectionCode();

    codeSeconds = 300;


    if (connectionCodeElement) {

        connectionCodeElement.textContent =
            connectionCode;

    }


    const smallCode =
        document.getElementById(
            "smallCode"
        );

    if (smallCode) {

        smallCode.textContent =
            connectionCode;

    }


    const studioUsername =
        document.getElementById(
            "studioUsername"
        );

    if (studioUsername) {

        studioUsername.textContent =
            "Roblox user: " +
            username;

    }


    clearInterval(
        timerInterval
    );

    timerInterval =
        setInterval(
            updateTimer,
            1000
        );


    updateTimer();


    if (connectionStatus) {

        connectionStatus.textContent =
            "Waiting for Studio connection...";

    }
}


/* =========================================
   TIMER
========================================= */

function updateTimer() {

    if (codeSeconds <= 0) {

        clearInterval(
            timerInterval
        );

        if (timerElement) {

            timerElement.textContent =
                "Code expired.";

        }

        if (connectionStatus) {

            connectionStatus.textContent =
                "Generate a new code.";

        }

        return;
    }


    const minutes =
        Math.floor(
            codeSeconds / 60
        );

    const seconds =
        codeSeconds % 60;


    if (timerElement) {

        timerElement.textContent =
            "Expires in " +
            minutes +
            ":" +
            String(seconds).padStart(
                2,
                "0"
            );

    }


    codeSeconds--;
}


/* =========================================
   NEW CODE
========================================= */

const newCodeButton =
    document.getElementById(
        "newCodeButton"
    );

if (newCodeButton) {

    newCodeButton.addEventListener(
        "click",
        () => {

            createConnectionCode();

            showToast(
                "New connection code generated."
            );

        }
    );
}


/* =========================================
   CONTINUE TO DASHBOARD
========================================= */

const continueButton =
    document.getElementById(
        "continueButton"
    );

if (continueButton) {

    continueButton.addEventListener(
        "click",
        () => {

            connectScreen.classList.add(
                "hidden"
            );

            dashboard.classList.remove(
                "hidden"
            );


            const welcome =
                document.getElementById(
                    "welcomeText"
                );

            if (welcome) {

                welcome.textContent =
                    "Welcome, " +
                    username +
                    ". Your workspace is ready.";

            }

        }
    );
}


/* =========================================
   NAVIGATION
========================================= */

const navButtons =
    document.querySelectorAll(
        ".nav-button"
    );

navButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            navButtons.forEach(
                item => {

                    item.classList.remove(
                        "active"
                    );

                }
            );


            button.classList.add(
                "active"
            );


            document
                .querySelectorAll(".page")
                .forEach(page => {

                    page.classList.add(
                        "hidden"
                    );

                });


            const page =
                document.getElementById(
                    button.dataset.page
                );


            if (page) {

                page.classList.remove(
                    "hidden"
                );

            }

        }
    );

});


/* =========================================
   AI BUILDER
========================================= */

const builderInput =
    document.getElementById(
        "builderInput"
    );

const aiResult =
    document.getElementById(
        "aiResult"
    );

const generateButton =
    document.getElementById(
        "generateButton"
    );

const clearButton =
    document.getElementById(
        "clearButton"
    );


function escapeHTML(text) {

    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


if (generateButton) {

    generateButton.addEventListener(
        "click",
        () => {

            const prompt =
                builderInput.value.trim();


            if (!prompt) {

                showToast(
                    "Describe what you want to build first."
                );

                return;
            }


            aiResult.classList.remove(
                "hidden"
            );


            aiResult.innerHTML =
                "<strong>NexaAI project plan</strong>" +
                "<br><br>" +
                "Your request:<br>" +
                "<span style='color:#a78bfa'>" +
                escapeHTML(prompt) +
                "</span>" +
                "<br><br>" +
                "This is the frontend builder. " +
                "Connect an AI API to turn this " +
                "request into real generated Roblox code.";


            showToast(
                "Project idea generated."
            );

        }
    );
}


if (clearButton) {

    clearButton.addEventListener(
        "click",
        () => {

            builderInput.value = "";

            aiResult.classList.add(
                "hidden"
            );

            aiResult.innerHTML = "";

        }
    );
}


/* =========================================
   LOGOUT
========================================= */

const logoutButton =
    document.getElementById(
        "logoutButton"
    );

const cancelLogout =
    document.getElementById(
        "cancelLogout"
    );

const confirmLogout =
    document.getElementById(
        "confirmLogout"
    );


if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        () => {

            logoutModal.classList.remove(
                "hidden"
            );

        }
    );
}


if (cancelLogout) {

    cancelLogout.addEventListener(
        "click",
        () => {

            logoutModal.classList.add(
                "hidden"
            );

        }
    );
}


if (confirmLogout) {

    confirmLogout.addEventListener(
        "click",
        () => {

            localStorage.removeItem(
                "nexa_username"
            );

            clearInterval(
                timerInterval
            );

            username = "";

            connectionCode = "";

            logoutModal.classList.add(
                "hidden"
            );

            dashboard.classList.add(
                "hidden"
            );

            connectScreen.classList.add(
                "hidden"
            );

            loginScreen.classList.remove(
                "hidden"
            );

            usernameInput.value = "";

            loginError.textContent = "";

            showToast(
                "You have been logged out."
            );

        }
    );
}


/* =========================================
   ESCAPE TO CLOSE MODAL
========================================= */

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Escape" &&
            logoutModal &&
            !logoutModal.classList.contains(
                "hidden"
            )
        ) {

            logoutModal.classList.add(
                "hidden"
            );

        }

    }
);


/* =========================================
   RESTORE SESSION
========================================= */

const savedUsername =
    localStorage.getItem(
        "nexa_username"
    );

if (savedUsername) {

    username = savedUsername;

}