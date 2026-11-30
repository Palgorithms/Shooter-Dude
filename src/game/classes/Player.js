import { Physics, Input, Math as FMath } from 'phaser';
import { normalize, map } from '../utils';
// Player.js
export default class Player extends Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'player-walk');
        scene.add.existing(this).setScale(1);
        scene.physics.add.existing(this);

        this.setScale(1.5)

        //  Movement
        this.accel = 3000;
        this.maxSpeed = 250;
        this.setDrag(1200, 1200);
        this.facingR = true;

        //  Health
        this.maxHealth = 1000;
        this.health = this.maxHealth;
        this.invincibleTime = 1500;
        this.invincible = false;
        this.score = 0;

        //  Keys
        this.keys = scene.input.keyboard.addKeys({
            up: 'W',
            down: 'S',
            left: 'A',
            right: 'D',
            reload: 'R',
        });
        this.cursors = scene.input.keyboard.createCursorKeys();

        //  Gun
        const offset = { x: -1 * this.scaleX, y: 6 * this.scaleY };
        this.gun = scene.add.image(x, y, 'gun')
            .setScale(this.scaleX)
            .setOrigin(0.3, 0.5);
        this.gun.offset = offset;
        this.gun.damage = 10;
        //  Bullet Handling
        this.gun.rounds = 6;
        this.gun.bullets = 6;
        this.gun.cooldown = 50;
        this.gun.reloadTime = 1000;
        this.gun.cooling = false;
        this.reloading = false;
        
        //  Animation
        if (!scene.anims.exists('walk')) {
            console.log(map(this.scaleX,1,10,15,7.5))
            scene.anims.create({
                key: 'walk',
                frames: scene.anims.generateFrameNumbers('player-walk', { start: 0, end: 5 }),
                frameRate: map(this.scaleX,1,10,15,7.5), //  15
                repeat: -1
            });
        }
        this.play('walk');
        //  Pulse
        this.alphaPulser = this.scene.tweens.add({
            targets: [this,this.gun],
            alpha: 0,         // Fade down to 20% opacity
            duration: this.invincibleTime/6,      // 100ms per fade
            yoyo: true,         // Fade back up to 100%
            repeat: -1,          // Loop infinitely while invincible
            paused: true,
        });
    }

    update(mouseWorldX, mouseWorldY) {
        this.handleMovement();
        this.handleGun(mouseWorldX, mouseWorldY);
    }

    handleMovement() {
        let x = 0, y = 0;
        if (this.keys.right.isDown || this.cursors.right.isDown) x += 1;
        if (this.keys.left.isDown  || this.cursors.left.isDown)  x -= 1;
        if (this.keys.down.isDown  || this.cursors.down.isDown)  y += 1;
        if (this.keys.up.isDown    || this.cursors.up.isDown)    y -= 1;

        const a = normalize(x, y, this.accel);
        this.setAcceleration(a.x, a.y);

        const v = this.body.velocity;
        const speed = v.length();
        if (speed > this.maxSpeed) {
            const s = this.maxSpeed / speed;
            v.x *= s;
            v.y *= s;
        }

        if (a.x > 0) this.faceRight();
        else if (a.x < 0) this.faceLeft();

        if (speed === 0) {
            if (this.anims.isPlaying) {
                this.anims.pause();
                this.setFrame(0);
            }
        } else {
            if (!this.anims.isPlaying) this.anims.resume();
            this.anims.timeScale = speed / this.maxSpeed;
        }
    }

    handleGun(mx, my) {
        //  Graphics
        const c = this.body.center;
        this.gun.x = c.x + this.gun.offset.x;
        this.gun.y = c.y + this.gun.offset.y;
        const dx = mx - this.gun.x;
        const dy = my - this.gun.y;
        this.gun.rotation = Math.atan2(dy, dx);

        if(mx < this.x){
            this.gun.setFlipY(true);
            this.gun.offset.x = -Math.abs(this.gun.offset.x);
        }
        else{
            this.gun.setFlipY(false);
            this.gun.offset.x = Math.abs(this.gun.offset.x);
        }

        //  Reload
        if(Input.Keyboard.JustDown(this.keys.reload)){
            this.reload()
        }
    }

    shoot() {
        const g = this.gun;

        if(g.cooling) return;
        if(g.bullets == 0) return;

        const angle = g.rotation;
        const tip = 1 * g.scaleX;
        let b = this.scene.bullets.get(
            g.x + Math.cos(angle) * tip,
            g.y + Math.sin(angle) * tip,
            'bullet',
        );
        if(b){
            if(this.reloading){
                if(this.reloadTimer){
                    this.reloadTimer.remove();
                    this.reloadTimer = null;
                }
                this.reloading = false;
                this.scene.events.emit("end-reloading")
            }
            b.fire(
                angle,
                this.maxSpeed * 1.7,
                // this.player.maxSpeed * 1.7,
                g.damage,
                this.scaleX * .7,
                // this.player.scaleX * 1,
            )
            g.bullets -= 1;
            g.cooling = true;
            if(this.coolDownTimer) this.coolDownTimer.remove();
            this.coolDownTimer = this.scene.time.delayedCall(g.cooldown, () => g.cooling = false)
            this.scene.events.emit("update-bullets",g.bullets)
        }
    }

    reload(){
        if(this.reloading || this.gun.bullets == this.gun.rounds) return;

        this.reloading = true;
        this.scene.events.emit("start-reloading",this.gun.reloadTime)
        this.reloadTimer = this.scene.time.delayedCall(this.gun.reloadTime, ()=>{
            this.gun.bullets = this.gun.rounds;
            this.scene.events.emit("update-bullets",this.gun.bullets)
            this.reloading = false;
            this.scene.events.emit("end-reloading")
        })
    }

    faceRight() {
        if (this.facingR) return;
        this.setFlipX(false);
        // this.gun.setFlipY(false);
        // this.gun.offset.x *= -1;
        this.facingR = true;
    }

    faceLeft() {
        if (!this.facingR) return;
        this.setFlipX(true);
        // this.gun.setFlipY(true);
        // this.gun.offset.x *= -1;
        this.facingR = false;
    }

    damage(amount){
        //  Update Health
        this.health = Math.max(0,this.health - amount);
        this.scene.events.emit("update-health", this.health, this.maxHealth)
        
        this.invincible = true;
        //  Shake Camera
        this.scene.cam.shake(200, .01);     
        this.scene.cam.flash(100, 255, 0, 0);

        if(this.health > 0){

            this.alpha = this.gun.alpha = .9;
            this.alphaPulser.resume()

            if(this.invincibleTimer) this.invincibleTimer.remove();
            this.invincibleTimer = this.scene.time.delayedCall(this.invincibleTime, () => {
                this.invincible = false;
                this.alphaPulser.pause()
                this.alpha = this.gun.alpha = 1;
            });
        }
        else{
            //  Dead
        }
    }

    updateScore(earnedPoints){
        this.score += earnedPoints;
        this.scene.events.emit("update-score", this.score)
    }

    // normalize(x, y, accel = 1) {
    //     const len = Math.hypot(x, y);
    //     return len > 0
    //         ? { x: (x / len) * accel, y: (y / len) * accel }
    //         : { x: 0, y: 0 };
    // }
}