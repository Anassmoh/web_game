'use strict'; //disables sloppy mode

// Get all screens
const mainMenu = document.getElementById('mainMenu'); 
const playerScreen = document.getElementById('playerScreen');
const leaderboardScreen = document.getElementById('leaderboardScreen');
const exitScreen = document.getElementById('exitScreen');

// Show selected screen
function showScreen(screen) {

    mainMenu.classList.add('hidden');
    playerScreen.classList.add('hidden');
    leaderboardScreen.classList.add('hidden');
    exitScreen.classList.add('hidden');

    screen.classList.remove('hidden');
}

// PLAY GAME
document.getElementById('playButton').addEventListener('click', () => {
    showScreen(playerScreen);
});

// BACK TO MENU
document.getElementById('backButton').addEventListener('click', () => {
    showScreen(mainMenu);
});

// LEADERBOARD
document.getElementById('leaderboardButton').addEventListener('click', async() => {
    showScreen(leaderboardScreen);

    const response = await fetch('https://web-game-eo1l.onrender.com/leaderboard')

    if(!response.ok){
        console.log("Failed to load leaderboard");
        return;
    }

    const data = await response.json();
    console.log(data);//checking leaderboard in console

    const leaderboardContent = document.querySelector('.leaderboard-content')
    leaderboardContent.textContent = "";

    data.forEach((player, index) => {
        const wins = player[0];
        const name = player[1];

        const row = document.createElement('p');
        row.textContent = `${index + 1}.${name} - ${wins} Wins`;
        leaderboardContent.appendChild(row);
    });
});

// BACK FROM LEADERBOARD
document.getElementById('leaderboardBackButton').addEventListener('click', () => {
    showScreen(mainMenu);
});

// EXIT
document.getElementById('exitButton').addEventListener('click', () => {
    showScreen(exitScreen);
});

// RETURN TO MENU
document.getElementById('returnButton').addEventListener('click', () => {
    showScreen(mainMenu);
});

// START MATCH
document.getElementById('beginButton').addEventListener('click', async () => {
    const player1 = document.getElementById('player1Name').value.trim();
    const player2 = document.getElementById('player2Name').value.trim();

    // Save player names
    window.playerNames = {
        player1: player1 || 'Red',
        player2: player2 || 'Blue'
    };

    console.log('Players:', window.playerNames);

    // fetching Start API
    const response = await fetch('https://web-game-eo1l.onrender.com/start_game', 
        {method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name_1: window.playerNames.player1,
            name_2: window.playerNames.player2
        })
        });
        if (!response.ok){
            console.log("Failed to start the game");
            return;
        }
        const data = await response.json();
        
        console.log(data)


    // Start the game
    window.gameStarted = true;
    playerScreen.classList.add('hidden');
});
