// scenes/HudScene.js
import { Scene } from 'phaser';

export default class HudScene extends Scene {
    constructor() {
        super('HudScene');
    }

    preload(){
        this.load.image("bullet-icon", "assets/hud/bullet.png")
        this.load.image("empty-bullet-icon", "assets/hud/emptyBullet.png")
    }

    create() {

        const screenWidth = this.scale.width;
        const screenHeight = this.scale.height;

        // Score
        this.scoreText = this.add.text(70, 10, 'Score: 0', {
            fontSize: '60px',
            fontStyle: "bold",
            color: '#fff',
            strokeThickness: 6,
            stroke: "#000"
        });

        //  HealthBar
        let healthBar = {
            x : 70,
            y : 110,
            w : 400,
            h : 40,
            offset : 6,    //  better to be Even
            a : 1,
        }
        // HealthBar Background
        this.add.rectangle(
            healthBar.x,
            healthBar.y,
            healthBar.w,
            healthBar.h,
            0x000000).setOrigin(0, .5);
        // Actual HealthBar
        this.healthRect = this.add.rectangle(
            healthBar.x + healthBar.offset/2,
            healthBar.y,
            (healthBar.w - healthBar.offset) * healthBar.a,
            healthBar.h - healthBar.offset,
            0x00ff00,
        ).setOrigin(0, .5);

        //  Bullets
        let bullets = {
            max : 6,
            x : 70,
            y : screenHeight-50,
            gap : 20,
            scale : 3,
        }
        this.bulletIcons = [];
        for(let i = 0 ; i < bullets.max ; i++){
            const Xpos = i*bullets.gap*bullets.scale + bullets.x;
            const icon = this.add.image(Xpos, bullets.y, "bullet-icon").setOrigin(0,1).setScale(bullets.scale);
            this.bulletIcons.push(icon)
        }
        //  ReloadBar
        let reloadBar = {
            x : bullets.x + bullets.gap/2*bullets.scale/2,
            // x : bullets.x,
            y : bullets.y + 5,
            w : bullets.max*bullets.gap*bullets.scale - bullets.gap/2*bullets.scale/2,
            // w : bullets.max*bullets.gap*bullets.scale,
            h : 30,
        }
        //  Reload Text
        this.reloadText = this.add.text(
            bullets.x + bullets.gap*bullets.max*bullets.scale,
            bullets.y,
            "(R)reload",
            {
                fontSize: '50px',
                fontStyle: "bold",
                color: '#fff',
                strokeThickness: 6,
                stroke: "#000"
            }).setOrigin(0,1);
        this.reloadText.setVisible(false)
        //  Actual ReloadBar
        this.reloadRect = this.add.rectangle(reloadBar.x,reloadBar.y,reloadBar.w,reloadBar.h, 0xffffff).setOrigin(0,0)
        this.reloadRect.setStrokeStyle(bullets.scale,0x000000)
        this.reloadRect.setVisible(false);


        

        // this.add.rectangle(100,100,100,100,0xffff00)

        // Events of Game Scene

        const onHealthUpdate = (health, maxHealth) => {
            healthBar.a = health / maxHealth;
            this.healthRect.width = (healthBar.w - healthBar.offset) * healthBar.a;
            
            if(healthBar.a < .3){
                this.healthRect.fillColor = 0xff0000;
            }
            else if(healthBar.a < .6){
                this.healthRect.fillColor = 0xffff00;
            }
            else{
                this.healthRect.fillColor = 0x00ff00;
            }
        };
        const onScoreUpdate = (score) => {
            this.scoreText.setText(`Score: ${score}`);
        };
        const onBulletUpdate = (currentAmmo) => {
            if(currentAmmo==0)
                this.reloadText.setVisible(true);
            else
                this.reloadText.setVisible(false);
            
            this.bulletIcons.forEach((b,i) => {
                if(i < currentAmmo){
                    b.setTexture("bullet-icon")
                }
                else{
                    b.setTexture("empty-bullet-icon")
                }
            })
        };
        const onReloadStart = (time) => {
            this.reloadRect.width = 0;
            this.reloadRect.setVisible(true)
            this.reloadTween = this.tweens.add({
                targets : this.reloadRect,
                width : reloadBar.w,
                duration : time,
                ease : "Linear",
            })
        };
        const onReloadEnd = () => {
            this.reloadRect.setVisible(false)
            if(this.reloadTween){
                this.reloadTween.stop()
                this.reloadTween = null;
            }
        };

        const gameScene = this.scene.get('Game');

        gameScene.events.on('update-health', onHealthUpdate);
        gameScene.events.on('update-score', onScoreUpdate);
        gameScene.events.on('update-bullets', onBulletUpdate);
        gameScene.events.on('start-reloading', onReloadStart);
        gameScene.events.on('end-reloading', onReloadEnd);
        
        this.events.once('shutdown', () => {
            gameScene.events.off('update-health', onHealthUpdate);
            gameScene.events.off('update-score', onScoreUpdate);
            gameScene.events.off('update-bullets', onBulletUpdate);
            gameScene.events.off('start-reloading', onReloadStart);
            gameScene.events.off('end-reloading', onReloadEnd);
        });
    }
}