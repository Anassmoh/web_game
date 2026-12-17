Game idea and objective

GTS: Puck It    https://gts-puck-it.onrender.com

Grand Theft Saucer: Puck It is a two-player arcade ice hockey game for the web browser. Two players share one keyboard and drive saucers on an icy rink, trying to hit the puck.

Try to score more goals than your opponent before the 3-minute timer reaches zero. The player with the most goals wins, and equal scores end in a draw.

The story is about two alien criminals with a long history of stealing saucers are sentenced to community service, cleaning satellite debris out of space. They get a chance to flee and take it. They fly off without knowing where they are going and crash-land in Finland during the hockey season. Now they are fugitives playing ice hockey to pass the time.

----------------------------------------------------
Main features and functionality

Ice physics: the saucers keep sliding after the keys are released, and steering still works while sliding.
Collisions: saucers and the puck bounce off the rink walls and the goal nets, and off each other. The puck is lighter than a saucer, so a hit sends it flying.
3D look: an 8-direction sprite sheet for each saucer, and a wall image drawn last so the walls cover the cars.
Goals and scoreboard: a digital-style scoreboard with a 3-minute match clock. After a goal, the saucers and the puck return to their starting places.
Menu screens: main menu, player names, Most Wanted (leaderboard), and an exit screen.
Server-side scoring: goals are sent to a Flask server, which keeps the score and decides the winner when the time runs out.
Most Wanted leaderboard: finished matches are stored and ranked by wins.
Match end: a banner shows the winner (or "MATCH DRAW"), and the page returns to the menu after 5 seconds.

----------------------------------------------------
Technologies used

Frontend: 	HTML, CSS, JavaScript (classes, async/await, fetch)
Backend: Python, Flask, Flask-CORS
Data storage: JSON files (scores.json, leaderboard.json)
Graphics: HTML Canvas 2D API, PNG and SVG images, sprite sheets

-----------------------------------------------------
Team members:

Anass:
- Designed the JavaScript structure of the game and organized the code into classes.
- Implemented the Controller class to read the keyboard input of both players.
- Implemented the Car class: driving, steering, and drawing the car.
- Implemented the Game class that connects all the other classes.
- Built the animation loop (animate) that updates and redraws the game every frame.
- Implemented the car sprites and linked them to the driving direction.
- Integrated teammates' code into the game by associating the added classes with the Game class.
- Fixed and improved the game logic.
- Optimized the code.
- Wrote comments in the JavaScript code to document it.
- Published the game on Render.
- Wrote the README file.

Sameer:
- Designed and implemented the main menu interface using HTML and CSS.
- Created the HTML Canvas element for the game.
- Created the player name input interface for Player 1 and Player 2.
- Implemented menu navigation and Play Game functionality.
- Worked on displaying player names in the game.
- Improved the menu layout, styling, and overall user interface.
- Tested and fixed issues related to the menu and player selection.
- Merged frontend changes with the team's main branch.

Tonmoy: Mainly worked on the JavaScript on the rink and score-board, made some of te game assets. Defineed the pitch to play on like borders goalpost among other things. Also made the score-board and timer.

Tashif: Developed the Puck class, implemented puck movement, applied physics, collision detection and puck-to-rink collision handling. Developed the Python Flask backend, including the Score class, player management, real-time score updates, winner determination and leaderboard functionality using JSON file storage. Made APIs for different roles. Integrated the JavaScript frontend with the Python backend using the Fetch API, handled match initialization and result processing, and contributed to game logic, testing, debugging, bug fixing and BackEnd mcode documentation.

-----------------------------------------------------
Instructions for running the application

Render link : https://gts-puck-it.onrender.com

Access the link above, choose 'play game' from the main menu, type both your names and start the match.
Both you and your friend next to you, will use the keyboard, the one sitting on the left used WASD and the one on the right uses arrow keys, top for gas, bottom for brake/reverse right and left as a steering wheel.
The floor is very slippery so the saucers go easily out of control, once the game starts you have 3 minutes to score as much goals as you can by hitting the puck into your opponent net. 
The winner is however scores the most when the the timer hits 0. The more you win the more you climp into the mst wanted list (leaderboard). 
No more rock paper scisor, puck it instead!