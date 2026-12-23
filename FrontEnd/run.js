'use strict';

const canvas = document.getElementById('canvas1');  // Selects the canvas 1024X576
const ctx = canvas.getContext('2d');  // Calls the built-in 2D method to draw.. 
canvas.width = 1024;
canvas.height = 576;

window.gameStarted = false; //Proprety added to window object, main menu displayed if false.

const frames = 8;  // 8 frames of the car 45x8=360 degrees, sprite file size is 2896X280
const frames_w = 362; // Its width, Each frame is 362X280 
const frames_h = 280; //its Height
const rink = 'images/rink.png'; // The rink surface
const arena = 'images/arena.svg'; // The dashers bordering the rink as an overlay. 
const scoreboard = 'images/Scoreboard.svg'; // The scoreboard image
const digital_font = new FontFace('Digital', 'url(Fonts/DSEG7Classic-Bold.ttf)'); // Digital watch like font for the scoreboard
digital_font.load().then(font => document.fonts.add(font)).catch(() => console.error('Could not load the digital font'));

function loadImage(src) { // Verifies that image resources are fetched, and returns the object img
    const img = new Image(); //Built-in web API that creates an image object
    img.ready = false;  //proprety added to this object
    img.onload = () => { img.ready = true; }; // Event handler 'load', changed proprety to true
    img.onerror = () => console.error('Could not load image:', src); //Print in console if unable to fetch. 
    img.src = src;
    return img; //This function is a good practice often used to fetch img B in case img A is 404
} // it will not effect the game though.

const arrows = {  // Set of keys to identify the right car in the Car class (ToLowerCase)
    left: 'arrowleft',
    right: 'arrowright',
    gas: 'arrowup',
    reverse: 'arrowdown'
};

const wasd = {  // Set of keys to identify the left car in the Car class (ToLowerCase)
    left: 'a',
    right: 'd',
    gas: 'w',
    reverse: 's'
};

class Controller {    // Adds the name the value of pressed key in the key object
    constructor(game) {
        this.game = game; // Takes the Class Game as parametre, (assosiation)
        this.game.key = {}; // So values are stored in Game class.

        window.addEventListener('keydown', e => {  // Adds the name of the event, pressed key
            this.game.key[e.key.toLowerCase()] = true;  // And gives it value "true"
        });

        window.addEventListener('keyup', e => {  // finds the name of the event, released key
            this.game.key[e.key.toLowerCase()] = false; // And changes its value to "false"
        });
        console.log(this.game.key)
    }
}

class Car {   //  Class for both cars, keys parametre is the identifier whether right or left
    constructor(game, x, y, sprite, angle, keys) { //Take Game class, position (x,y), sprite, angle and keys object.
        this.game = game;  // In assosiation with Game class.
        this.x = x; //Horizontal axis
        this.y = y; //Vertical axis
        this.angle = angle; // Angle [0-2PI]

        this.respawn_x = x; // Constant respawn horizontal position
        this.respawn_y = y; // Constant respawn vertical position
        this.respawn_angle = angle; // Constant respawn angle

        this.keys = keys; //Key object identifies which car is concerned wasd object or arraw object
        this.vx = 0; // horizontal speed unit is (pixel per frame)
        this.vy = 0; // vertical speed (pixel per frame)
        this.width = 50; // width of the car image
        this.height = (this.width * 280) /362; //Car image height, matches the OG image size 362X280 
        this.sprite = loadImage(sprite); // Own function that returns Image() object
        this.radius = this.width * 0.4; // Car radius, smaller then half the width (for bouncing visuals) 
        this.bounce = 0.2; // Constant value reponsible for Car to Car bouncing off.
    }

    drawit(ctx) {
        /*Angle keeps being added or substacted, the first formula, round it between ]-2PI;2PI[
         then turns it into a positive number, then rounds it again so angle is [0;2PI].
         this will help sync the relevant car frame with the driving angle.
         the second formula devides the angle by PI/4 (radiant of 45degree) and returns
         a number from 0 to 7 (8 frames in totsl) */
        const zeroto2PI = ((this.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const frame = Math.round(zeroto2PI / ((Math.PI * 2) / frames)) % frames;

        ctx.drawImage( //Built-in canvas method to cut, crop, position, resize and render images.
            this.sprite, // What to draw
            frame * frames_w, //where to cut vertically, 8 cuts
            0, //where to cut horizontally, 0 since it frames are next to eachother in a row
            frames_w, //How much to crop horizontally
            frames_h, //How much to crop vertically
            this.x - this.width / 2, // Where to draw horizontally , centered
            this.y - this.height / 2, // Where to draw vertically, centered
            this.width, // What size the drawing should be horizontally
            this.height // What size the drawing should be vertically
        );
    }

    respawn() {//Respawns cars when scoring, sets positions, angles and speeds to initial value.
    
    this.x = this.respawn_x; 
    this.y = this.respawn_y;
    this.angle = this.respawn_angle;
    this.vx = 0;
    this.vy = 0;
    }

    driveit() {//Keys object proprety changes angle and speeds, both effect then on positions.

        const key = this.game.key; //stores the object into key variable

        if (key[this.keys.right]) {  //if 'arrowright' or 'd' depending on the parametre called.
            this.angle += 0.07; // Effect the radiant
        }

        if (key[this.keys.left]) {
            this.angle -= 0.07;
        }

        const cosinus = Math.cos(this.angle); //Cosine of angle, takes value in radiant in javascript
        const sinus = Math.sin(this.angle);

        if (key[this.keys.gas]) {
            this.vx += cosinus * 0.09; //if angle is 90 cosinus is 0, speed of x is 0
            this.vy += sinus * 0.09;  //if angle is 45 cosinus=sinus speedof x and speed of y are same
        }

        if (key[this.keys.reverse]) { //opposite of gas with smaller constant 
            this.vx -= cosinus * 0.07;
            this.vy -= sinus * 0.07;
        }

        const offgas = this.vx * cosinus + this.vy * sinus; /*stores the combined speed into 1 value
        so the cars will turn even if (if (key[this.keys.gas])) is not true, otherwise car rotates
        without turning if gas is not held*/

        this.vx += (cosinus * offgas - this.vx) * 0.1; //Enables the car to turn while sliding
        this.vy += (sinus * offgas - this.vy) * 0.1; //By giving values to vx and vy offgas

        this.x += this.vx; //Position change per frame adds value of vx each frame
        this.y += this.vy; //Position change per frame adds value of vy each frame

        this.vx *= 0.98; // shrinks both speeds 98% each frame
        this.vy *= 0.98;

        if (Math.hypot(this.vx, this.vy) < 0.03) {//0.98*x will never hit 0 without this IF statement
            this.vx = 0; // So if hypothenus is too small, set the speeds to 0
            this.vy = 0;
        }

        return true;
    }
}

class Puck {  //Puck class takes game class, position, radius, and the path as parameters
    constructor(game, x, y, radius, image){
        this.game = game; //in assosiation with game class where the puck collision resides
        this.x = x; 
        this.y = y;
        this.radius = radius;
        this.vx = 0;
        this.vy = 0;
        this.image = loadImage(image) //function that checks if image exists before creating
        this.bounce = 0.8; //Constant value to bounce off puck if comes to contact
        

    }

    drawit(ctx) {   //draws the puck, takes src, position and size desired to draw.
        ctx.drawImage(
        this.image,
        this.x - this.radius,
        this.y - this.radius,
        this.radius * 2,
        this.radius * 2
    );
}

    moveit(){ //responsible for puck position
        
        this.x += this.vx; //Position change per frame adds value of vx each frame
        this.y += this.vy; //Position change per frame adds value of vy each frame

        this.vx *= 0.99;  //Speed shrink 99% each frame
        this.vy *= 0.99;

        if(Math.hypot(this.vx,this.vy) < 0.03){//0.99*x will never hit 0 without this IF statement
            this.vy = 0; //So if hypothenus is too small, set the puck speed to 0
            this.vx = 0;
        }
    }

    respawn() {//Respawns puck when scoring, sets positions and speeds to initial value.
    
    this.x = 512; 
    this.y = 335;
    this.vx = 0;
    this.vy = 0;
    }
}

class Rink { //Autonome as border position depend on the class itself, no need to associate to game
    constructor() {//Lines that identify the playable part of the canvas, borders, and nets

        //Playable surface area, size of the rink
        this.width = 950; 
        this.height = 450; 

        this.rink_image = loadImage(rink); //Draws the rink image (PNG)
        this.arena_image = loadImage(arena); /*Draws the arena that shows the walls around rink
        and gives a fake 3D look thanks to shadows, depth, gradient of colours*/

        this.arena_height = 480; //30 pixels more than rink
        this.bottom_wall = 30; //wall that cover a bit of the rink to mimic the 3D experience.
        this.arena_top_line = canvas.height - 20 - this.arena_height; //arena top line

        this.goal_distance_x = 60; //How far the goal is to canvas horizontal edges.
        this.goal_width = 92; // The width vertically!, how wide is the goal from bar to bar
        this.goal_depth = 33; //How deep, horizontally

        //The rink exact coordinate (borders of the playable area)
        this.left_line = (canvas.width - this.width) / 2; 
        this.right_line = this.left_line + this.width
        this.top_line = canvas.height - 20 - this.height; //
        this.bottom_line = this.top_line + this.height - this.bottom_wall;

        //The goal exact coordinates
        this.goal_top_bar = this.top_line + 185;
        this.goal_bottom_bar = this.goal_top_bar + this.goal_width;
        this.left_goal_back_bar = this.left_line + this.goal_distance_x;
        this.right_goal_back_bar = this.right_line - this.goal_distance_x;
        
        //simplifies the next array readability, abbreviation of the proprety name gb = goal_depth
        const gd = this.goal_depth;  
        const gtb = this.goal_top_bar;
        const gbb = this.goal_bottom_bar;
        const lgbb = this.left_goal_back_bar;
        const rgbb = this.right_goal_back_bar;

        this.walls = [   // breaks each goal [ to 3 bars 
        { x1: lgbb, y1: gtb, x2: lgbb + gd, y2: gtb },  //Left top goal horizontal bar coordinate
        { x1: lgbb, y1: gbb, x2: lgbb + gd, y2: gbb },  //Left bottom goal horizontal bar coordinate
        { x1: lgbb, y1: gtb, x2: lgbb, y2: gbb },      //Left back goal vertical bar coordinate

        { x1: rgbb, y1: gtb, x2: rgbb - gd, y2: gtb }, //Right top goal horizontal bar coordinate
        { x1: rgbb, y1: gbb, x2: rgbb - gd, y2: gbb }, //Right bottom goal horizontal bar coordinate
        { x1: rgbb, y1: gtb, x2: rgbb, y2: gbb }       //Right back goal vertical bar coordinate
    ];
    }

    drawit(ctx) { //draws rink  takes src, positions and size desired to draw.
        ctx.drawImage(this.rink_image, this.left_line, this.top_line, this.width, this.height);
    } 

    drawArena(ctx) {  //Seperated draw method to call it last, so it acts as a 3D overlay hides cars and puck.
        ctx.drawImage(this.arena_image, this.left_line, this.arena_top_line, this.width, this.arena_height);
    }

    mirrorBounce(obj, nx, ny) { //Reflects the speed to opposite giving bouncing effect
        const mirror_speed = obj.vx * nx + obj.vy * ny;//Calculates speed relative to the relevant line

        if (mirror_speed < 0) { //if smaller than 0 => going toward the wall or rink
            obj.vx -= (1 + obj.bounce) * mirror_speed * nx;  //reflection of vx with a constant bounce value
            obj.vy -= (1 + obj.bounce) * mirror_speed * ny;  //reflection of vy with a constant bounce value
        }
    }

    Collision(obj) {
    const or = obj.radius; //the radius of car or puck

    this.netsCollision(obj);                      

    if (obj.x < this.left_line + or)  { obj.x = this.left_line + or;  this.mirrorBounce(obj, 1, 0); } 
    //small overlap in (position x is small than radius and wall position) then reflect speed in x axis.
    if (obj.x > this.right_line - or) { obj.x = this.right_line - or; this.mirrorBounce(obj, -1, 0); }
    //small overlap in (position x is small than radius and wall position) then reflect speed in -x axis.
    if (obj.y < this.top_line + or)    { obj.y = this.top_line + or;    this.mirrorBounce(obj, 0, 1); }
     //small overlap in (position y is small than radius and wall position) then reflect speed in y axis.
     if (obj.y > this.bottom_line - or) { obj.y = this.bottom_line - or; this.mirrorBounce(obj, 0, -1); }
}    //small overlap in (position y is small than radius and wall position) then reflect speed in -y axis.


    netsCollision(obj) {
        const or = obj.radius; //the radius of car or puck

        for (const s of this.walls) {
            const sx = s.x2 - s.x1;    //Turns each wall cordinates into size 
            const sy = s.y2 - s.y1;    //So top bar becomes 33 long and 0 tall

            const k = Math.max(0,Math.min(1,((obj.x - s.x1) * sx + (obj.y - s.y1) * sy) /(sx * sx + sy * sy)));
            /* K is the a value betwen 0 and 1, pick max out of 0 and min(0, x value) 
            x value is a percentage of how far along the stick the object is touching 0 right start
            and 1 end left, so 0.5 represents middle of the stick by calculating coordinate wall 
             X by x object add Y cordinate same way all devided by X**2 + y**2 (also represents unit vector)*/ 

            const qx = s.x1 + k * sx; //These 2 checks the closest spot to the puck center.
            const qy = s.y1 + k * sy;

            const ox = obj.x - qx; // these 2 measure the coordinates from the q spot to th center.
            const oy = obj.y - qy;
            const dist = Math.hypot(ox, oy); //Extact orthogonal distance from object center

            if (dist < or && dist > 0) { //If the distance is smaller than the object radius
                const nx = ox / dist;  //The direction away from the wall 
                const ny = oy / dist; //Same but in Y direction (oposite of the overlap direction)

                obj.x = qx + nx * or; // undo overlap
                obj.y = qy + ny * or;

                this.mirrorBounce(obj, nx, ny); //bounce in a mirroring effect
            }
        }
    }

    checkGoal(puck) {
        //checks if puck is in the right y position that matches the net width, if not...
        //..return will break the method.
        if (puck.y < this.goal_top_bar || puck.y > this.goal_bottom_bar) return null;
        //if it is in the correct Y interval, then checks is puck in x position that matches net depth 
        if (puck.x > this.left_goal_back_bar && puck.x < this.left_goal_back_bar + this.goal_depth) return 'left';
        if (puck.x < this.right_goal_back_bar && puck.x > this.right_goal_back_bar - this.goal_depth) return 'right';
        return null; // breaks method if puck position Y is in the right spot but not X
    
    }
}

class Score { //in relation with game Class, fetches score and winner from Flask
    constructor(game) { 
        this.red_scores = 0; //scores
        this.blue_scores = 0;
        this.winner = null; 

        this.width = 240; //scoreboard location
        this.height = 70;
        this.x = (game.width - this.width) / 2;
        this.y = (game.rink.arena_top_line - this.height) / 2;
        this.image = loadImage(scoreboard); //finction that check image before drawing

        this.match_seconds = 180;   // time for the game 3 min
        this.time_left = this.match_seconds * 1000; //remaning time in ms
        this.last_tick = performance.now();//Built-in API that runs with precision as a timestamp (ms).

        this.color = '#EB2028';                // color of the lit fonts
        this.ghost = 'rgba(235, 32, 40, 0.12)'; // color unlit portions of the fonts

        this.gameFinished = false;
        this.scoreQueue = Promise.resolve(); //built-in API object of fulffiled promise assigned to scoreQueur 


    }

    addRedGoal() { //adds score, takes the object scoreQueue and makes update after next promise is fulfiled
        this.scoreQueue = this.scoreQueue.then( //"then" prevents overlapping update requests.
            () => this.updateScore("player_1")
        );
    }

    addBlueGoal() {//adds score, takes the object scoreQueue and makes update after next promise is fulfiled
        this.scoreQueue = this.scoreQueue.then( 
            () => this.updateScore("player_2")
        );
    }

    async updateScore(player){
        const response = await fetch('https://web-game-eo1l.onrender.com/update_score', //await the response from the Flask
            {method: 'POST', //method of the request
            headers: {
                'Content-Type':'application/json' //type of resource
            },
            body: JSON.stringify({  //turns the object into a json string
                player: player
            })
        })

        if(!response.ok){ //handles fetching errors 
            console.log("Failed to update score");
            return;
        }

        const data = await response.json(); //await for the json file
        console.log(data) //?? can be deleted

        this.red_scores = data.player_1.score; //changes values of the proprety
        this.blue_scores = data.player_2.score;
    }

    getScores() { // returns score object
        return {
            player1: this.red_scores,
            player2: this.blue_scores
        };
    }

    reset() { //resets score to 0 as well as other values to initial
        this.red_scores = 0;
        this.blue_scores = 0;
        this.winner = null;
        this.gameFinished = false;
        this.time_left = this.match_seconds *1000;
        this.last_tick = performance.now(); 
        //timestamp of how long tab was active (requestAnimationFrame slows down if not)
    }

    update() { //method to 'slow down' timer by taking the value og the last timestamp and remaining time
        const now = performance.now();
        this.time_left = Math.max(0, this.time_left - Math.min(now - this.last_tick, 100));//timer always > 0
        this.last_tick = now; //new timestamp

        if(this.time_left === 0 && !this.gameFinished){ //ends the game if not already and timer is 0
            this.gameFinished = true;
            this.endGame(); //method to  fetch the winner of the game and restart
        }
    }

    async endGame(){
        await this.scoreQueue; //awwits for the score to update by fulfulling the stored promise

        const response = await fetch('https://web-game-eo1l.onrender.com/end_game', 
            {method:'POST'}
        );
    
        if (!response.ok) { //error handler
            console.log("Failed to end the game");
            return;
        }
    
        const data = await response.json(); //await for the json file
        console.log("Winner:", data.Winner); 
        this.winner = data.Winner; //gives the winner name to the consctructor

        setTimeout(() => { //reloads the current page after 5 sec
            window.location.reload();
        }, 5000);
    }

    drawit(ctx, text, cx, cy, max_width, size) { //Draws the scoreboard
        ctx.font = size + 'px Digital'; //size but also font family "digital"
        ctx.fillStyle = this.ghost; //shadow of electronic panel
        ctx.fillText(text.replace(/[0-9]/g, '8'), cx, cy, max_width);
        //replaces any gloabal matching number 0 to 9 by 8
        ctx.fillStyle = this.color;
        ctx.fillText(text, cx, cy, max_width);
    }

    drawScore(ctx) { //Draws the score
        if (this.image.ready) {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height); //draws the img
        }

        //Limits the score to 99, and turns ms into min and sec
        const pad = n => String(Math.min(n, 99)).padStart(2, '0'); //alway 2 digit, add 0 to start if 1 digit
        const total = Math.ceil(this.time_left / 1000); //round UP the secondes from ms
        const minutes = String(Math.floor(total / 60)).padStart(2, '0'); //Rounds DOWN the minutes from sec
        const seconds = String(total % 60).padStart(2, '0'); //Rest of the sec, alway 0 on the left if 1 digit

        ctx.save(); //remembers current chane including translate and so on ..
        ctx.translate(this.x, this.y); //translate (crawls) to new origine instead of x 0 y 0 in canvas
        ctx.textAlign = 'center'; //horizontal alignement
        ctx.textBaseline = 'middle'; //vertical alignement
        this.drawit(ctx, pad(this.red_scores), 39.3, 35, 66, 40);       // aligning the left side points
        this.drawit(ctx, pad(this.blue_scores), 200.7, 35, 66, 40);     // aligning the right side points
        this.drawit(ctx, minutes + ':' + seconds, 120, 13.5, 66, 17);   // aligning the time

        // names beside the scoreboard
        const names = window.playerNames || { player1: 'Red', player2: 'Blue' };
        ctx.font = '48px Arial';
        ctx.fillStyle = 'white';
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 4;
        ctx.textAlign = 'right';
        ctx.fillText(names.player1, -40, 35);
        ctx.textAlign = 'left';
        ctx.fillText(names.player2, this.width + 40, 35);
        ctx.restore(); //Goes back to the previous saved '2d' context setting

        if (this.winner !== null) { //checks if winner has different value a´than null
            ctx.save();

            ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
            ctx.fillRect(262, 220, 500, 130);

            ctx.fillStyle = "white";
            ctx.font = "bold 40px Arial";
            ctx.textAlign = "center";

            const message = this.winner === "Draw"  //checks if this winner is actually 'Draw'
                ? "MATCH DRAW" //if true 
                : this.winner + " WINS!"; //else it will anounce the name + wins

            ctx.fillText(message, 512, 300);

            ctx.restore(); //Goes back to the previous saved setting
}
    }
}


class Game { //Main class of the game that brings other classes together.
    constructor(width, height, ctx) {  //Takes canvas size and the context 2D method
        this.width = width;
        this.height = height;
        this.ctx = ctx;
        this.controller = new Controller(this);
        this.rink = new Rink();
        this.score = new Score(this);
        this.leftcar = new Car(this, 180, 335, 'images/left_car.png', 0, wasd)
        this.rightcar = new Car(this, 844, 335, 'images/right_car.png', Math.PI, arrows)
        this.puck = new Puck(this, 512, 335, 10, 'images/puck.png')
        this.cars = [this.leftcar, this.rightcar];
        
    }

    /*Collision method called here as both cars are in this class 
      and collision depends on both of them*/
    carCollision() { 
        const distance_x = this.rightcar.x - this.leftcar.x; //distance x-axis between 2 cars 
        const distance_y = this.rightcar.y - this.leftcar.y; //calculated always from rightcar to leftcar

        /*The hypothenus of the triangle is also the diagonal of the rectangle,
        with means the center of the second car is 'hypotenus' far from the center of
        the first car being the origin of the triangle with adjacent x and opposite y*/
        const distance = Math.hypot(distance_x, distance_y); 
        const contact_distance = this.leftcar.radius + this.rightcar.radius; //radius * 2

        if (distance >= contact_distance) {return;}  //checks if distance is higher than 2 radiuses

        //These 2 line always point from rightcar to leftcar because of the distance_x/_y formula
        const cos_line = distance_x / distance; //Horizontal arrow line, later used to move car in x axis
        const sin_line = distance_y / distance; //Vertical arrow line, later used to move car in y axis

        const overlap = contact_distance - distance; //overlap value, mimic hoverboards colliding.

        this.leftcar.x -= cos_line * overlap / 2; //Pushes back to undo overlap 
        this.leftcar.y -= sin_line * overlap / 2; //Minus because cos_line is from rightcar to left
        this.rightcar.x += cos_line * overlap / 2; //Plus because cos_line is from rightcar to left
        this.rightcar.y += sin_line * overlap / 2; //plus because sin_line is from rightcar to left vertically

        const cartocarspeed = // calculate the combined x y speed relative to 2 cars
            (this.leftcar.vx - this.rightcar.vx) * cos_line +
            (this.leftcar.vy - this.rightcar.vy) * sin_line;

        if (cartocarspeed > 0) { /*Makes sure that the speed are still not reverse, 
            as puck or wall can also interfere and reverse the speed, so this condition
            is necessary to avoid bouncing if car already reversed velocity due to 3rd party*/

        const bounce_speed = cartocarspeed * 1.4; //Value to bounce the cars to opposite ways
        this.leftcar.vx -= bounce_speed * cos_line; //Previously positions were restored after overlap..
        this.leftcar.vy -= bounce_speed * sin_line; //..by undoing the overlap, but speeds were not yet reversed
        this.rightcar.vx += bounce_speed * cos_line; //Follows the same rightcar to left car perspective
        this.rightcar.vy += bounce_speed * sin_line; 
        //fetch("/api/collision/car1/car2")
        }
    }

    puckCollision() {
        const puck = this.puck;

        for (const car of this.cars) { //loops over both cars
            const car_dist_x = puck.x - car.x; //distance in x axis between puck and each car
            const car_dist_y = puck.y - car.y;
            const car_dist = Math.hypot(car_dist_x, car_dist_y);  //diagonal to x y, the actual distance
            const contact_distance = puck.radius + car.radius;

            if (car_dist > contact_distance) continue; // Skips the rest of the code, and checks 2nd car

            const overlap = contact_distance - car_dist; //Negative value when contact.

            const cos_line = car_dist_x / car_dist; //Horizontal arrow line
            const sin_line = car_dist_y / car_dist; //vertical arrow line
            const carTOpuckSpeed = (car.vx - puck.vx) * cos_line + (car.vy - puck.vy) * sin_line;

            
            puck.x += cos_line * overlap; //Undo the overlap same way as carCollision
            puck.y += sin_line * overlap;//plus bacause arrow line is from puck to car
            car.x -= cos_line * overlap; //minus bacause arrow line is from puck to car 
            car.y -= sin_line * overlap;

            if (carTOpuckSpeed > 0) { //Makes sure that the speed are not already reversed, 

                const puck_bounce_speed = carTOpuckSpeed * 1.7; //value of bounce
        
                puck.vx += cos_line * puck_bounce_speed; //Puck bounces off more since it's lighter
                puck.vy += sin_line * puck_bounce_speed;
                car.vx -= cos_line * puck_bounce_speed / 2.2; //Car bounces off less since it's heavier
                car.vy -= sin_line * puck_bounce_speed / 2.2;
            }
        }
    }
    
    reset(){ //Reinitiate positions and speeds, called after a goal
        this.leftcar.respawn();
        this.rightcar.respawn();
        this.puck.respawn()
    }

    Render() { 
    //Updating first not to skip frames if keys are already pressed 
    if(!this.score.gameFinished){
        this.leftcar.driveit(); //updates cars positions
        this.rightcar.driveit();
        this.puck.moveit();

        this.rink.Collision(this.leftcar); //Draws cars in mirrored position after collision
        this.rink.Collision(this.rightcar);
        this.rink.Collision(this.puck); //Draws puck in mirrored position after collision

        this.carCollision(); //Draws cars fter collision with the other car
        this.puckCollision(); //Draws puck after being hit by cars
    }
    //Draws the objects in initial position
    this.rink.drawit(this.ctx); //Draws the rink
    this.leftcar.drawit(this.ctx); //Draws left car 
    this.rightcar.drawit(this.ctx); //Draws right car 
    this.puck.drawit(this.ctx); //Draws puck
    this.rink.drawArena(this.ctx); //Draws this late stage for walls to cover cars (3Deffect)

    if(!this.score.gameFinished){//check if the game is finished or not
        const goal = this.rink.checkGoal(this.puck); //Checks if puck crossed the goal line

        if(goal === 'left') this.score.addBlueGoal(); //if crossed red net, then goal takes value left
        else if(goal === 'right') this.score.addRedGoal();
        if(goal) this.reset(); //If goal is not Null then the cars and puck position
    }    


    this.score.update();//updates the timer (slow countdown if on diftab) and check if game ended
    this.score.drawScore(this.ctx);
    }
    
}

const play = new Game(canvas.width, canvas.height, ctx); //calls the main class, game

function animate() {

    //clears the drawing after each frame, not to leave traces of movement
    ctx.clearRect(0, 0, canvas.width, canvas.height); 

    if (window.gameStarted) {
        play.Render();
    }

    requestAnimationFrame(animate);
}

animate();
