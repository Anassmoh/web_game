'use strict';

const canvas = document.getElementById('canvas1');  // Selects the canvas 1024X576
const ctx = canvas.getContext('2d');  // Calls the built-in 2D method to draw.. 
canvas.width = 1024;
canvas.height = 576;

window.gameStarted = false; //Proprety added to window object, main menu displayed if false.

const frames = 8;  // 8 frames of the car 45x8=360 degrees, sprite file size is 2896X280
const frames_w = 362; // Its width, Each frame is 362X280 
const frames_h = 280; //its Height
const rink = 'rink.png'; // The rink surface
const arena_boards = 'arena_boards.svg'; // The dashers bordering the rink as an overlay. 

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
        this.sprite = new Image(); // Built-in web API that creates an image object
        this.sprite.src = sprite; // Gives it a path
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

class Puck {
    constructor(game, x, y, radius, color, startAngle, endAngle){
        this.game = game;
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.startAngle = startAngle;
        this.endAngle = endAngle;
        this.vx = 0;
        this.vy = 0;
        this.image = new Image();
        this.image.src = "./puck.png";
        this.image.onload = () =>{ //on loading the img
            console.log("puck img loaded");
        };
        this.image.onerror = () =>{ //on having error the img 
            console.log("puck img failed to load");
        };
        this.angle = 0;
        this.angularVelocity = 0;
        this.bounce = 0.8;
        

    }

    draw_puck(ctx) {
        
        ctx.drawImage(
        this.image,
        this.x - this.radius,
        this.y - this.radius,
        this.radius * 2,
        this.radius * 2
    );
}

    movePuck(){
        //update the location first
        this.x += this.vx;
        this.y += this.vy;
        
        //angular angle
        this.angle += this.angularVelocity;

        //angular friction
        this.angularVelocity *= 0.98;

        //stop small rotations
        if(Math.abs(this.angularVelocity)<0.001){
            this.angularVelocity = 0;
        }

        for(let i = 0; i < 8; i++){  //check if both cars are colliding with puck 
            for(const car of this.game.cars){ // it works for actual collision but for one car
                const dist_x = this.x - car.x;
                const dist_y = this.y - car.y;
                const dist_btwn = Math.hypot(dist_x, dist_y);
                const touchingDistance = this.radius + car.radius;
                const overlap = touchingDistance - dist_btwn;

                if(dist_btwn > 0 && dist_btwn <= touchingDistance){
                    //collison happens with any car
                    const normalX = dist_x / dist_btwn;
                    const normalY = dist_y / dist_btwn;
                    const relavtiveSpeed = (car.vx - this.vx) * normalX + (car.vy - this.vy) * normalY;
                    const tangentX = -normalY;
                    const tangentY = normalX;
                    const tangentSpeed = (car.vx - this.vx) * tangentX + (car.vy - this.vy) * tangentY;

                    if(dist_btwn === 0){//if dist betwn puck nd car is 0, 
                    //i.e. both are at same center then the puck will be moved to righ side
                    normalX = 1;
                    normalY = 0;
                }
                    //correction in puck position if they overlap
                    this.x += normalX * overlap;
                    this.y += normalY * overlap;

                    //correction in car position if they overlap with puck
                    car.x -= normalX * overlap;
                    car.y -= normalY * overlap;


                    if(relavtiveSpeed >0 ){
                        const impulse = relavtiveSpeed * 1.5;

                        //angular velocity
                        this.angularVelocity -= (tangentSpeed / this.radius)*0.3;
                        
                        //puck velocity
                        this.vx += normalX * impulse;
                        this.vy += normalY * impulse;

                        //car velocity
                        car.vx -= normalX * impulse;
                        car.vy -= normalY * impulse;

                    }    
                }
            }
        }
        //apllying friction to puck
        if(Math.hypot(this.vx, this.vy) > 0.1){
            this.vx *= 0.99;
            this.vy *= 0.99;
        }
        else if(Math.hypot(this.vx,this.vy) <= 0.1){
            this.vy = 0;
            this.vx = 0;
        }
    }
}

// The rink is the court in which the players will play the  game
class Rink {
    constructor(game) {
        this.game = game;

        this.width = 950;
        this.height = 450;
        this.overlayHeight = 480;
        this.frontWall = 30;

        this.goalLineX = 60;
        this.goalWidth = 92;
        this.goalDepth = 33;

        this.offsetX = (game.width - this.width) / 2;
        this.offsetY = game.height - 20 - this.height;
        this.overlayY = game.height - 20 - this.overlayHeight;

        this.courtImg = loadImage(rink);
        this.overlayImg = loadImage(arena_boards);

        this.goalTop = this.offsetY + 185;
        this.goalBottom = this.goalTop + this.goalWidth;

        this.floorLeft = this.offsetX + this.goalLineX;
        this.floorRight = this.offsetX + this.width - this.goalLineX;
        this.floorTop = this.offsetY;
        this.floorBottom = this.offsetY + this.height - this.frontWall;

        const d = this.goalDepth;
        const t = this.goalTop;
        const b = this.goalBottom;
        const gl = this.floorLeft;
        const gr = this.floorRight;

        this.walls = [
        
        { x1: gl, y1: t, x2: gl + d, y2: t },  
        { x1: gl, y1: b, x2: gl + d, y2: b },   
        { x1: gl, y1: t, x2: gl,     y2: b },   

        // right net
        { x1: gr, y1: t, x2: gr - d, y2: t },
        { x1: gr, y1: b, x2: gr - d, y2: b },
        { x1: gr, y1: t, x2: gr,     y2: b }
    ];

        //puck to rink collsion 
        this.bounce = 0.8;
    }

    drawCourt(ctx) {
        if (this.courtImg.ready) {
            ctx.drawImage(
                this.courtImg,
                this.offsetX,
                this.offsetY,
                this.width,
                this.height
            );
        }
    }

    drawOverlay(ctx) {
        if (this.overlayImg.ready) {
            ctx.drawImage(
                this.overlayImg,
                this.offsetX,
                this.overlayY,
                this.width,
                this.overlayHeight
            );
        }
    }

    bounceOff(obj, nx, ny) {
        const dot = obj.vx * nx + obj.vy * ny;

        if (dot < 0) {
            obj.vx -= (1 + obj.bounce) * dot * nx;
            obj.vy -= (1 + obj.bounce) * dot * ny;
        }
    }

    collide(obj) {
    const or = obj.radius;

    this.collideWalls(obj);                      

    const left  = this.offsetX + or;             
    const right = this.offsetX + this.width - or;
    if (obj.x < left)  { obj.x = left;  this.bounceOff(obj, 1, 0); }
    if (obj.x > right) { obj.x = right; this.bounceOff(obj, -1, 0); }

    if (obj.y < this.floorTop + or)    { obj.y = this.floorTop + or;    this.bounceOff(obj, 0, 1); }
    if (obj.y > this.floorBottom - or) { obj.y = this.floorBottom - or; this.bounceOff(obj, 0, -1); }
}

    collideWalls(obj) {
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

                this.bounceOff(obj, nx, ny);
            }
        }
    }

    checkGoal(puck) {

        if (puck.y < this.goalTop || puck.y > this.goalBottom) return null;
        if (puck.x > this.floorLeft && puck.x < this.floorLeft + this.goalDepth) return 'left';
        if (puck.x < this.floorRight && puck.x > this.floorRight - this.goalDepth) return 'right';
        return null;
    }
}

class Score {
    constructor() {
        this.player1Score = 0;
        this.player2Score = 0;
    }

    addPlayer1Score() {
        this.player1Score++;
    }

    addPlayer2Score() {
        this.player2Score++;
    }

    getScores() {
        return {
            player1: this.player1Score,
            player2: this.player2Score
        };
    }

    respawn() {
        this.player1Score = 0;
        this.player2Score = 0;
    }

    draw(ctx, width) {
    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';

    const names = window.playerNames || {
    player1: 'Player 1',
    player2: 'Player 2'
    };

    ctx.fillText(`${names.player1}: ${this.player1Score}`, width / 2 - 100, 35);
    ctx.fillText(`${names.player2}: ${this.player2Score}`, width / 2 + 100, 35);
    }
}

class Booster {

}

class Game {
    constructor(width, height, ctx) {
        this.width = width;
        this.height = height;
        this.ctx = ctx;
        this.controller = new Controller(this);
        this.rink = new Rink(this);
        this.score = new Score();
        this.leftcar = new Car(this, 180, 335, 'left_car.png', 0, wasd)
        this.rightcar = new Car(this, 844, 335, 'right_car.png', Math.PI, arrows)
        this.puck = new Puck(this, 512, 335, 10, 'black', 0, Math.PI*2)
        this.cars = [this.leftcar, this.rightcar];
        
    }

    carCollision() {
        const distance_x = this.rightcar.x - this.leftcar.x;
        const distance_y = this.rightcar.y - this.leftcar.y;
        const distance = Math.hypot(distance_x, distance_y);
        const minDistance = this.leftcar.radius + this.rightcar.radius;

        if (distance >= minDistance || distance === 0) {
            return;
        }

        const unit_vector_x = distance_x / distance;
        const unit_vector_y = distance_y / distance;

        const overlap = minDistance - distance;

        this.leftcar.x -= unit_vector_x * overlap / 2;
        this.leftcar.y -= unit_vector_y * overlap / 2;
        this.rightcar.x += unit_vector_x * overlap / 2;
        this.rightcar.y += unit_vector_y * overlap / 2;

        const cartocarspeed =
            (this.leftcar.vx - this.rightcar.vx) * unit_vector_x +
            (this.leftcar.vy - this.rightcar.vy) * unit_vector_y;

        if (cartocarspeed <= 0) {
            return;
        }

        
        const bounce_speed = cartocarspeed * 1.5;
        this.leftcar.vx -= bounce_speed * unit_vector_x;
        this.leftcar.vy -= bounce_speed * unit_vector_y;
        this.rightcar.vx += bounce_speed * unit_vector_x;
        this.rightcar.vy += bounce_speed * unit_vector_y;
        //fetch("/api/collision/car1/car2")
    }

    //Sameer's update
    resetCars(){
        this.leftcar.reset();
        this.rightcar.reset();
    }

  //method to draw from game instead of the other subclasses
    Render() {

    // PHYSICS

    // 1. Update car positions
    this.leftcar.driveit();
    this.rightcar.driveit();

    // 2. Car collision with walls
    this.rink.collide(this.leftcar);
    this.rink.collide(this.rightcar);

    // 3. Car-to-car collision
    this.carCollision();

    // 4. Puck movement and car-to-puck collision
    this.puck.movePuck();

    // 5. Puck movement for puck-to-rink collision
    this.rink.collide(this.puck);
    
    //5. Setting up GOAL LOGIC
    const goal = this.rink.checkGoal(this.puck);
        
        //checking goal
        if(goal === 'left'){
            this.score.addPlayer2Score();
        }
        else if(goal === 'right'){
            this.score.addPlayer1Score();
        }

        //reseting the puck ufo position
        if(goal){
            this.resetCars();

            this.puck.x = 512;
            this.puck.y = 335;
            this.puck.vx = 0;
            this.puck.vy = 0;
            this.puck.angle = 0;
            this.puck.angularVelocity = 0;
        }
    // DRAWING

    // 5. Draw the background
    this.rink.drawCourt(this.ctx);

    // 6. Draw updated cars
    this.leftcar.drawit(this.ctx);
    this.rightcar.drawit(this.ctx);

    // 7. Draw updated puck
    this.puck.draw_puck(this.ctx);

    // 8. Draw overlay on top
    this.rink.drawOverlay(this.ctx);

    // 9. Draw screenboard
    this.score.draw(this.ctx, this.width);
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
