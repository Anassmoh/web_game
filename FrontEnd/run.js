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
const arena = 'arena.svg'; // The dashers bordering the rink as an overlay. 
const scoreboard = 'images/Scoreboard.svg'; // The scoreboard image
const digital_font = new FontFace('Digital', 'url(fonts/DSEG7Classic-Bold.ttf)'); // Digital watch like font for the scoreboard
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

class Puck {  //
    constructor(game, x, y, radius, image){
        this.game = game;
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.vx = 0;
        this.vy = 0;
        this.image = loadImage(image)
        this.bounce = 0.8;
        

    }

    drawit(ctx) {
        
        ctx.drawImage(
        this.image,
        this.x - this.radius,
        this.y - this.radius,
        this.radius * 2,
        this.radius * 2
    );
}

    moveit(){
        
        this.x += this.vx;
        this.y += this.vy;

        this.vx *= 0.99;
        this.vy *= 0.99;

        if(Math.hypot(this.vx,this.vy) < 0.03){
            this.vy = 0;
            this.vx = 0;
        }
    }
}



class Rink {
    constructor() {

        this.width = 950;
        this.height = 450;
        this.arena_height = 480;
        this.bottom_wall = 30;

        this.goal_distance_x = 60;
        this.goal_width = 92;
        this.goal_depth = 33;

        this.padding_x = (canvas.width - this.width) / 2;
        this.top_line = canvas.height - 20 - this.height;
        this.bottom_line = this.top_line + this.height - this.bottom_wall;
        this.arena_top_line = canvas.height - 20 - this.arena_height;

        this.courtImg = loadImage(rink);
        this.overlayImg = loadImage(arena);

        this.goal_top_bar = this.top_line + 185;
        this.goal_bottom_bar = this.goal_top_bar + this.goal_width;

        this.left_goal_back_bar = this.padding_x + this.goal_distance_x;
        this.right_goal_back_bar = this.padding_x + this.width - this.goal_distance_x;
        

        const gd = this.goal_depth;
        const gtb = this.goal_top_bar;
        const gbb = this.goal_bottom_bar;
        const lgbb = this.left_goal_back_bar;
        const rgbb = this.right_goal_back_bar;

        this.walls = [
        
        { x1: lgbb, y1: gtb, x2: lgbb + gd, y2: gtb },  
        { x1: lgbb, y1: gbb, x2: lgbb + gd, y2: gbb },   
        { x1: lgbb, y1: gtb, x2: lgbb,     y2: gbb },   

        // right net
        { x1: rgbb, y1: gtb, x2: rgbb - gd, y2: gtb },
        { x1: rgbb, y1: gbb, x2: rgbb - gd, y2: gbb },
        { x1: rgbb, y1: gtb, x2: rgbb,     y2: gbb }
    ];
    }

    drawit(ctx) {
        if (this.courtImg.ready) {
            ctx.drawImage(
                this.courtImg,
                this.padding_x,
                this.top_line,
                this.width,
                this.height
            );
        }
        if (this.overlayImg.ready) {
            ctx.drawImage(
                this.overlayImg,
                this.padding_x,
                this.arena_top_line,
                this.width,
                this.arena_height
            );
        }
    }

    

    mirrorBounce(obj, nx, ny) {
        const dot = obj.vx * nx + obj.vy * ny;

        if (dot < 0) {
            obj.vx -= (1 + obj.bounce) * dot * nx;
            obj.vy -= (1 + obj.bounce) * dot * ny;
        }
    }

    Collision(obj) {
    const or = obj.radius;

    this.netsCollision(obj);                      

    const left  = this.padding_x + or;             
    const right = this.padding_x + this.width - or;
    if (obj.x < left)  { obj.x = left;  this.mirrorBounce(obj, 1, 0); } //obj.x = left it to go over line....
    if (obj.x > right) { obj.x = right; this.mirrorBounce(obj, -1, 0); }

    if (obj.y < this.top_line + or)    { obj.y = this.top_line + or;    this.mirrorBounce(obj, 0, 1); }
    if (obj.y > this.bottom_line - or) { obj.y = this.bottom_line - or; this.mirrorBounce(obj, 0, -1); }
}

    netsCollision(obj) {
        const or = obj.radius;

        for (const s of this.walls) {
            const sx = s.x2 - s.x1;
            const sy = s.y2 - s.y1;

            const k = Math.max(
                0,
                Math.min(
                    1,
                    ((obj.x - s.x1) * sx + (obj.y - s.y1) * sy) /
                    (sx * sx + sy * sy)
                )
            );

            const qx = s.x1 + k * sx;
            const qy = s.y1 + k * sy;
            const ox = obj.x - qx;
            const oy = obj.y - qy;
            const dist = Math.hypot(ox, oy);

            if (dist < or && dist > 0) {
                const nx = ox / dist;
                const ny = oy / dist;

                obj.x = qx + nx * or;
                obj.y = qy + ny * or;

                this.mirrorBounce(obj, nx, ny);
            }
        }
    }

    checkGoal(puck) {

        if (puck.y < this.goal_top_bar || puck.y > this.goal_bottom_bar) return null;
        if (puck.x > this.left_goal_back_bar && puck.x < this.left_goal_back_bar + this.goal_depth) return 'left';
        if (puck.x < this.right_goal_back_bar && puck.x > this.right_goal_back_bar - this.goal_depth) return 'right';
        return null;
    }
}

class Score {
    constructor(game) {
        this.red_scores = 0;
        this.blue_scores = 0;

        this.width = 240;
        this.height = 70;
        this.x = (game.width - this.width) / 2;
        this.y = (game.rink.arena_top_line - this.height) / 2;
        this.image = loadImage(scoreboard);

        this.match_seconds = 180;   // time for the game
        this.time_left = this.match_seconds * 1000;
        this.last_tick = performance.now();

        this.color = '#EB2028';                // color of the lit fonts
        this.ghost = 'rgba(235, 32, 40, 0.12)'; // color unlit portions of the fonts
    }

    addRedGoal() {
        this.red_scores++;
    }

    addBlueGoal() {
        this.blue_scores++;
    }

    getScores() {
        return {
            player1: this.red_scores,
            player2: this.blue_scores
        };
    }

    respawn() {
        this.red_scores = 0;
        this.blue_scores = 0;
    }

    update() {
        const now = performance.now();
        this.time_left = Math.max(0, this.time_left - Math.min(now - this.last_tick, 100));
        this.last_tick = now;
    }

    drawDigits(ctx, text, cx, cy, max_width, size) {
        ctx.font = size + 'px Digital';
        ctx.fillStyle = this.ghost;
        ctx.fillText(text.replace(/[0-9]/g, '8'), cx, cy, max_width);
        ctx.fillStyle = this.color;
        ctx.fillText(text, cx, cy, max_width);
    }

    drawit(ctx, width) {
        if (this.image.ready) {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
        }

        const pad = n => String(Math.min(n, 99)).padStart(2, '0');
        const total = Math.ceil(this.time_left / 1000);
        const minutes = String(Math.floor(total / 60)).padStart(2, '0');
        const seconds = String(total % 60).padStart(2, '0');

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        this.drawDigits(ctx, pad(this.red_scores), 39.3, 35, 66, 40);       // aligning the left side points
        this.drawDigits(ctx, pad(this.blue_scores), 200.7, 35, 66, 40);     // aligning the right side points
        this.drawDigits(ctx, minutes + ':' + seconds, 120, 13.5, 66, 17);   // aligning the time

        // names beside the scoreboard
        const names = window.playerNames || { player1: 'Red', player2: 'Blue' };
        ctx.font = '28px Arial';
        ctx.fillStyle = 'white';
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 4;
        ctx.textAlign = 'right';
        ctx.fillText(names.player1, -16, 35);
        ctx.textAlign = 'left';
        ctx.fillText(names.player2, this.width + 16, 35);
        ctx.restore();
    }
}


class Game {
    constructor(width, height, ctx) {
        this.width = width;
        this.height = height;
        this.ctx = ctx;
        this.controller = new Controller(this);
        this.rink = new Rink(this);
        this.score = new Score(this);
        this.leftcar = new Car(this, 180, 335, 'images/left_car.png', 0, wasd)
        this.rightcar = new Car(this, 844, 335, 'images/right_car.png', Math.PI, arrows)
        this.puck = new Puck(this, 512, 335, 10, 'images/puck.png')
        this.cars = [this.leftcar, this.rightcar];
        
    }

    carCollision() {
        const distance_x = this.rightcar.x - this.leftcar.x;
        const distance_y = this.rightcar.y - this.leftcar.y;
        const distance = Math.hypot(distance_x, distance_y);
        const contact_distance = this.leftcar.radius + this.rightcar.radius;

        if (distance >= contact_distance || distance === 0) {
            return;
        }

        const unit_vector_x = distance_x / distance;
        const unit_vector_y = distance_y / distance;

        const overlap = contact_distance - distance;

        this.leftcar.x -= unit_vector_x * overlap / 2;
        this.leftcar.y -= unit_vector_y * overlap / 2;
        this.rightcar.x += unit_vector_x * overlap / 2;
        this.rightcar.y += unit_vector_y * overlap / 2;

        const cartocarspeed =
            (this.leftcar.vx - this.rightcar.vx) * unit_vector_x +
            (this.leftcar.vy - this.rightcar.vy) * unit_vector_y;

        if (cartocarspeed > 0) {

        const bounce_speed = cartocarspeed * 1.5;
        this.leftcar.vx -= bounce_speed * unit_vector_x;
        this.leftcar.vy -= bounce_speed * unit_vector_y;
        this.rightcar.vx += bounce_speed * unit_vector_x;
        this.rightcar.vy += bounce_speed * unit_vector_y;
        //fetch("/api/collision/car1/car2")
        }
    }

    puckCollision() {
        const puck = this.puck;

        for (const car of this.cars) {
            const car_dist_x = puck.x - car.x;
            const car_dist_y = puck.y - car.y;
            const car_dist = Math.hypot(car_dist_x, car_dist_y);
            const contact_distance = puck.radius + car.radius;

            if (car_dist > contact_distance) continue;   // not touching

            const overlap = contact_distance - car_dist;

            const unit_vector_x = car_dist_x / car_dist;
            const unit_vector_y = car_dist_y / car_dist;
            const carTOpuckSpeed = (car.vx - puck.vx) * unit_vector_x + (car.vy - puck.vy) * unit_vector_y;

            puck.x += unit_vector_x * overlap;       
            puck.y += unit_vector_y * overlap;
            car.x -= unit_vector_x * overlap;
            car.y -= unit_vector_y * overlap;

            if (carTOpuckSpeed > 0) {             
                const puck_bounce_speed = carTOpuckSpeed * 1.5;
        
                puck.vx += unit_vector_x * puck_bounce_speed;
                puck.vy += unit_vector_y * puck_bounce_speed / 2;
                car.vx -= unit_vector_x * puck_bounce_speed / 2;
                car.vy -= unit_vector_y * puck_bounce_speed / 2;
            }
        }
    }
    

    //Sameer's update
    resetCars(){
        this.leftcar.respawn();
        this.rightcar.respawn();
    }

  //method to draw from game instead of the other subclasses
    Render() {

    // PHYSICS

    // 1. Update car positions
    this.leftcar.driveit();
    this.rightcar.driveit();

    // 2. Car collision with walls
    this.rink.Collision(this.leftcar);
    this.rink.Collision(this.rightcar);

    // 3. Car-to-car collision
    this.carCollision();

    

    // 4. Puck movement and car-to-puck collision
    this.puck.moveit();
    this.puckCollision();

    // 5. Puck movement for puck-to-rink collision
    this.rink.Collision(this.puck);
    
    //5. Setting up GOAL LOGIC
    const goal = this.rink.checkGoal(this.puck);
        
        //checking goal
        if(goal === 'left'){
            this.score.addBlueGoal();
        }
        else if(goal === 'right'){
            this.score.addRedGoal();
        }

        //reseting the puck ufo position
        if(goal){
            this.resetCars();

            this.puck.x = 512;
            this.puck.y = 335;
            this.puck.vx = 0;
            this.puck.vy = 0;
        }
    // DRAWING

    // 5. Draw the background
    this.rink.drawit(this.ctx);

    // 6. Draw updated cars
    this.leftcar.drawit(this.ctx);
    this.rightcar.drawit(this.ctx);

    // 7. Draw updated puck
    this.puck.drawit(this.ctx);



    // 9. Draw screenboard
    this.score.update();    //??
    this.score.drawit(this.ctx, this.width);
    }
}

const play = new Game(canvas.width, canvas.height, ctx);

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (window.gameStarted) {
        play.Render();
    }

    requestAnimationFrame(animate);
}

animate();
