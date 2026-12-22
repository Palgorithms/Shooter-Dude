import { GameObjects, Physics } from 'phaser';

// GameObjects.Arc
export default class Enemy extends Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        // super(scene, x, y, 1, 0, 360, false, 0xff0000);
        super(scene, x, y, "speedy-enemy");
        this.scene = scene;

        // this.cir = this.add.circle(this.x,this.y,200,)

        scene.add.existing(this);
        scene.physics.add.existing(this);
        // this.body.setCircle(radius);

        // this.speed = 50;
        this.speed = 0;
        // this.speedIncrease = scene.player.maxSpeed/3;
        this.minSpeed = scene.player.maxSpeed/4;
        this.maxSpeed = scene.player.maxSpeed*3;
        this.minSize = 10;
        this.maxSize = 200;
        this.maxHealth = 100;
        this.health = this.maxHealth;
        this.attackDamage = 100;
        this.points = 5;

        // this.setDisplaySize(this.health);
        // this.body.setCircle(this.health);
        // this.setScale(2)

        
    }

    spawn(speed, color){
        //  enable
        this.body.enable = true;
        this.setActive(true)
        this.setVisible(true)

        //  Reset Speed
        this.speed = speed;
        this.health = this.maxHealth;

        // //  Reset Size
        // this.setRadius(this.health);
        // this.setFillStyle(color);
        // //  Redraw Circle (ReCenter Circle)
        // this.body.setCircle(this.health);

        this.body.setCircle(this.width/2)
        this.updateSizeAndSpeedFromHealth()

    }

    damage(damage, player){
        // this.radius -= 10;
        this.health -= damage;

        // this.setRadius(this.health);
        // this.body.setCircle(this.radius)

        this.updateSizeAndSpeedFromHealth()

        // this.speed += this.speedIncrease;

        if(this.health <= 0 || this.radius <= 0){
            // this.disableBody(true,true)
            this.body.enable = false; // Turn off physics
            this.setActive(false);    // Mark as dead for .get() to recycle
            this.setVisible(false);   // Hide it from the screen
            player.updateScore(this.points)
        }
    }

    update(playerX, playerY,) {
        if(!this.scene.player) return;
        playerX = this.scene.player.x;
        playerY = this.scene.player.y;
        this.handleMovement(playerX,playerY);
    }

    handleMovement(px,py) {
        // let ns = this.normalize(px-this.x,py-this.y);
        // this.body.setVelocity(ns.x*this.speed,ns.y*this.speed)

        const dx = px - this.x;
        const dy = py - this.y;
        const dist = Math.hypot(dx, dy);

        const step = this.speed * (delta / 1000);
        if(dist > step) {
            // far enough — move toward the player
            this.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
        }
        else{
            // within one step — stop to avoid overshoot/jiggle
            this.body.setVelocity(0, 0);
        }
    }

    normalize(x, y, accel = 1) {
        const len = Math.hypot(x, y);
        return len > 0
            ? { x: (x / len) * accel, y: (y / len) * accel }
            : { x: 0, y: 0 };
    }

    updateSizeAndSpeedFromHealth(){
        const ratio = this.health / this.maxHealth;
        const size = this.minSize + (this.maxSize - this.minSize) * ratio;
        this.speed = this.minSpeed + (this.maxSpeed - this.minSpeed) * (1-ratio);

        this.setDisplaySize(size,size)
        // this.body.setCircle(size/2)
    }

    // destroy(fromScene) {
        // super.destroy(fromScene);
        // this.destroy(fromScene)
    // }
}