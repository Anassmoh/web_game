'use strict';

const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d');
canvas.width = 1024;
canvas.height = 576;

window.gameStarted = false;

const frames = 8;
const framesw = 430;
const framesh = 320;
const COURT_SRC = 'pitch.svg';
const OVERLAY_SRC = 'overlay.svg';

function loadImage(src) {
    const img = new Image();
    img.ready = false;
    img.onload = () => { img.ready = true; };
    img.onerror = () => console.error('Could not load image:', src);
    img.src = src;
    return img;
}

const arrows = {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    gas: 'ArrowUp',
    reverse: 'ArrowDown'
};

const wasd = {
    left: 'a',
    right: 'd',
    gas: 'w',
    reverse: 's'
};

class Controller {
    constructor(game) {
        this.game = game;
        this.game.key = {};

        window.addEventListener('keydown', e => {
            this.game.key[e.key] = true;
        });

        window.addEventListener('keyup', e => {
            this.game.key[e.key] = false;
        });
    }
}

class Car {
    constructor(game, x, y, image, angle, keys) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.angle = angle;

        this.startX = x; // Sameer's update
        this.startY = y; // Sameer's update
        this.startAngle = angle; // Sameer's update

        this.keys = keys;
        this.vx = 0;
        this.vy = 0;
        this.width = 50;
        this.height = 37.2;
        this.image = new Image();
        this.image.src = image;
        this.radius = 20;
        this.bounce = 0.2;
    }

    drawit(ctx) {
        const a = ((this.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const frame = Math.round(a / ((Math.PI * 2) / frames)) % frames;

        ctx.drawImage(
            this.image,
            frame * framesw,
            0,
            framesw,
            framesh,
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height
        );
    }

    // SAMEER'S CHANGES: CAR RESET SYSTEM 
    reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.angle = this.startAngle;
    this.vx = 0;
    this.vy = 0;
    }

    driveit() {
        const key = this.game.key;

        if (key[this.keys.right]) {
            this.angle += 0.07;
        }

        if (key[this.keys.left]) {
            this.angle -= 0.07;
        }

        const cosinus = Math.cos(this.angle);
        const sinus = Math.sin(this.angle);

        if (key[this.keys.gas]) {
            this.vx += cosinus * 0.09;
            this.vy += sinus * 0.09;
        }

        if (key[this.keys.reverse]) {
            this.vx -= cosinus * 0.07;
            this.vy -= sinus * 0.07;
        }

        const offgas = this.vx * cosinus + this.vy * sinus;

        this.vx += (cosinus * offgas - this.vx) * 0.1;
        this.vy += (sinus * offgas - this.vy) * 0.1;

        this.x += this.vx;
        this.y += this.vy;

        this.vx *= 0.98;
        this.vy *= 0.98;

        if (Math.hypot(this.vx, this.vy) < 0.03) {
            this.vx = 0;
            this.vy = 0;
        }

        return true;
    }
}

class Puck {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.radius = 12;
        this.speedX = 0;
        this.speedY = 0;
    }

    draw_puck(ctx){
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }

    movePuck(){
        for(const car of this.game.cars){
            const dist_x = this.x - car.x;
            const dist_y = this.y - car.y;
            const dist_btwn = Math.hypot(dist_x, dist_y);

            if(dist_btwn > 0 && dist_btwn <= car.radius + this.radius){
                //collison happens with left car
                let normalX = dist_x / dist_btwn;
                let normalY = dist_y / dist_btwn;
                let touching_distance = this.radius + car.radius;
                
                // Positive means the car is moving toward the puck
                const speedTowardPuck = car.vx * normalX + car.vy * normalY;

                if (speedTowardPuck > 0) {
                    this.vx = normalX * speedTowardPuck;
                    this.vy = normalY * speedTowardPuck;
                }
                //updating location
                this.x = car.x + normalX * touching_distance;
                this.y = car.y + normalY * touching_distance;
            }
        }
        //updating the location
        if(Math.hypot(this.vx, this.vy) > 0.1){
            this.x += this.vx;
            this.y += this.vy;

            this.vx *= 0.99;
            this.vy *= 0.99;
        }
        else if(Math.hypot(this.vx,this.vy) <= 0.1){
            this.vy = 0;
            this.vx = 0;
        }
    }
}

class Rink {
    constructor(game) {
        this.game = game;

        this.width = 950;
        this.height = 450;
        this.overlayHeight = 480;
        this.frontWall = 30;

        this.goalLineX = 60;
        this.goalWidth = 120;
        this.goalDepth = 40;

        this.offsetX = (game.width - this.width) / 2;
        this.offsetY = game.height - 20 - this.height;
        this.overlayY = game.height - 20 - this.overlayHeight;

        this.courtImg = loadImage(COURT_SRC);
        this.overlayImg = loadImage(OVERLAY_SRC);

        this.goalTop = this.offsetY + (this.height - this.goalWidth) / 2;
        this.goalBottom = this.goalTop + this.goalWidth;

        this.floorLeft = this.offsetX + this.goalLineX;
        this.floorRight = this.offsetX + this.width - this.goalLineX;
        this.floorTop = this.offsetY;
        this.floorBottom = this.offsetY + this.height - this.frontWall;

        const d = this.goalDepth;
        const t = this.goalTop;
        const b = this.goalBottom;
        const fb = this.floorBottom;
        const gl = this.floorLeft;
        const gr = this.floorRight;

        this.walls = [
            { x1: gl, y1: this.floorTop, x2: gl, y2: t },
            { x1: gl, y1: b, x2: gl, y2: fb },
            { x1: gr, y1: this.floorTop, x2: gr, y2: t },
            { x1: gr, y1: b, x2: gr, y2: fb },
            { x1: gl, y1: t, x2: gl - d, y2: t },
            { x1: gl, y1: b, x2: gl - d, y2: b },
            { x1: gl - d, y1: t, x2: gl - d, y2: b },
            { x1: gr, y1: t, x2: gr + d, y2: t },
            { x1: gr, y1: b, x2: gr + d, y2: b },
            { x1: gr + d, y1: t, x2: gr + d, y2: b }
        ];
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

    collide(obj, enterNet = false) {
        const or = obj.radius;

        if (enterNet) {
            this.collideWalls(obj);

            const minX = this.floorLeft - this.goalDepth + or;
            const maxX = this.floorRight + this.goalDepth - or;

            if (obj.x < minX) {
                obj.x = minX;
                this.bounceOff(obj, 1, 0);
            }

            if (obj.x > maxX) {
                obj.x = maxX;
                this.bounceOff(obj, -1, 0);
            }
        } else {
            if (obj.x < this.floorLeft + or) {
                obj.x = this.floorLeft + or;
                this.bounceOff(obj, 1, 0);
            }

            if (obj.x > this.floorRight - or) {
                obj.x = this.floorRight - or;
                this.bounceOff(obj, -1, 0);
            }
        }

        if (obj.y < this.floorTop + or) {
            obj.y = this.floorTop + or;
            this.bounceOff(obj, 0, 1);
        }

        if (obj.y > this.floorBottom - or) {
            obj.y = this.floorBottom - or;
            this.bounceOff(obj, 0, -1);
        }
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
        if (puck.y < this.goalTop || puck.y > this.goalBottom) {
            return null;
        }

        if (puck.x < this.floorLeft && puck.x > this.floorLeft - this.goalDepth) {
            return 'left';
        }

        const rx = this.floorRight;

        if (puck.x > rx && puck.x < rx + this.goalDepth) {
            return 'right';
        }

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

    reset() {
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

        this.leftcar = new Car(this, 180, 335, 'left_car.png', 0, wasd);
        this.rightcar = new Car(this, 844, 335, 'right_car.png', Math.PI, arrows);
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

        const bounce_speed = cartocarspeed * 0.9;

        this.leftcar.vx -= bounce_speed * unit_vector_x;
        this.leftcar.vy -= bounce_speed * unit_vector_y;
        this.rightcar.vx += bounce_speed * unit_vector_x;
        this.rightcar.vy += bounce_speed * unit_vector_y;
    }

    // Sameer's update //
    resetCars() {
    this.leftcar.reset();
    this.rightcar.reset();
    }

    Render() {
        this.rink.drawCourt(this.ctx);

        this.leftcar.drawit(this.ctx);
        this.rightcar.drawit(this.ctx);

        this.leftcar.driveit();
        this.rightcar.driveit();

        this.rink.collide(this.leftcar);
        this.rink.collide(this.rightcar);

        this.rink.drawOverlay(this.ctx);

        this.carCollision();


        // Sameer's update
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
