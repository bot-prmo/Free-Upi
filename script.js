// YOUR NEW FIREBASE CONFIG IS HERE
const firebaseConfig = {
    apiKey: "AIzaSyDmgH3_WaucK9Y-G1yosbRB0IkcN0juXys",
    authDomain: "webfu-812e3.firebaseapp.com",
    databaseURL: "https://webfu-812e3-default-rtdb.firebaseio.com",
    projectId: "webfu-812e3",
    storageBucket: "webfu-812e3.firebasestorage.app",
    messagingSenderId: "889165590560"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();

const scratchScreen = document.getElementById('scratch-screen');
const joinScreen = document.getElementById('join-screen');
const scratchCard = document.getElementById('scratch-card');
const prizeAmountText = document.getElementById('prize-amount');
const claimInitialBtn = document.getElementById('claim-initial-prize');
const finalPrizeDisplay = document.getElementById('final-prize-display');
const channelListContainer = document.getElementById('channel-list');
const claimFinalBtn = document.getElementById('claim-final-prize');
const claimButtonAmount = document.getElementById('claim-button-amount');
const popupOverlay = document.getElementById('popup-overlay');
const popupPrizeAmount = document.getElementById('popup-prize-amount');
const upiForm = document.getElementById('upi-form');

let prizeAmount = 0;
let channels = {};
let channelsJoined = 0;
let totalChannels = 0;
let finalRedirectLink = "https://google.com"; // Default link if not set in admin

function generatePrize() {
    prizeAmount = Math.floor(Math.random() * (500 - 50 + 1)) + 50;
}

function displayChannels() {
    channelListContainer.innerHTML = '';
    totalChannels = channels ? Object.keys(channels).length : 0;

    if (totalChannels === 0) {
        channelListContainer.innerHTML = '<p style="grid-column: 1 / -1;">No tasks available.</p>';
        claimFinalBtn.disabled = false; // Enable claim button if no tasks
        return;
    }
    
    for (const key in channels) {
        const channel = channels[key];
        const button = document.createElement('button');
        button.className = 'channel-button';
        button.textContent = channel.name;
        button.dataset.url = channel.url;
        button.addEventListener('click', handleChannelClick);
        channelListContainer.appendChild(button);
    }
}

function handleChannelClick(event) {
    const button = event.target;
    if (button.classList.contains('joined')) return;

    window.open(button.dataset.url, '_blank');
    
    button.classList.add('joined');
    button.innerHTML = `&#10003; Joined`;
    channelsJoined++;

    if (totalChannels > 0 && channelsJoined === totalChannels) {
        claimFinalBtn.disabled = false;
    }
}

function showScreen(screenToShow) {
    document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
    screenToShow.classList.add('active');
}

scratchCard.addEventListener('click', () => {
    prizeAmountText.textContent = `₹${prizeAmount}`;
    prizeAmountText.classList.add('revealed');
});

claimInitialBtn.addEventListener('click', () => {
    if (prizeAmountText.classList.contains('revealed')) {
        showScreen(joinScreen);
        finalPrizeDisplay.textContent = `₹${prizeAmount}`;
        claimButtonAmount.textContent = `₹${prizeAmount}`;
        popupPrizeAmount.textContent = `₹${prizeAmount}`;
    } else {
        alert("Please tap the card to reveal your prize first!");
    }
});

claimFinalBtn.addEventListener('click', () => {
    popupOverlay.classList.add('active');
});

upiForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const upiId = document.getElementById('upi-id').value;
    if (upiId) {
        alert(`Thank you! Your request for ₹${prizeAmount} has been submitted. You will be redirected now.`);
        window.location.href = finalRedirectLink;
    }
});

async function initializeApp() {
    generatePrize();
    try {
        const channelsSnapshot = await database.ref('channels').once('value');
        if (channelsSnapshot.exists()) {
            channels = channelsSnapshot.val();
        }

        const finalLinkSnapshot = await database.ref('finalLink').once('value');
        if (finalLinkSnapshot.exists() && finalLinkSnapshot.val().url) {
            finalRedirectLink = finalLinkSnapshot.val().url;
        }
        
        displayChannels();
    } catch (error) {
        console.error("Could not connect to database.", error);
        channelListContainer.innerHTML = '<p style="grid-column: 1 / -1;">Error loading tasks.</p>';
    }
}

initializeApp();