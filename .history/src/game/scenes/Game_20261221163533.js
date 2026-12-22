import { Scene } from 'phaser';

import Player from '../classes/Player';
import Bullet from '../classes/Bullet';
import Enemy from '../classes/Enemy';
import { randFloat } from '../utils';

export class Game extends Scene {
    constructor() {
        super('Game');
    }

    preload() {
        // this.load.image('player', 'assets/player/soldierCut.png');
        this.load.image('grid', 'assets/tileLines.png');
        this.load.image('gun', 'assets/player/gun-with-border.png');
        this.load.image('pointer', 'assets/player/pointer.png');
        this.load.image('bullet', 'assets/player/bullet.png');
        this.load.image('speedy-enemy', 'assets/enemies/speedy.png');
        this.load.spritesheet('player-walk', 'assets/player/player-walk.png', {
            frameWidth: 28,
            frameHeight: 45
        });
        this.load.image("dead-player", "assets/player/player-dead.png")
    }

    toggleWindowMode(){
        this.container.classList.toggle('stretch-mode');
        this.scale.refresh();
    }

    create() {
        //  Window Mode
        this.container = document.getElementById('game-container');
        
        // HUD Scene
        this.scene.launch('HudScene');

        // Camera
        this.cam = this.cameras.main;
        this.cam.setZoom(1);
        this.cam.setBackgroundColor(0x00ff00);

        // Mouse
        this.input.mouse.disableContextMenu();
        this.mouse = this.input.activePointer;

        //  Pointer
        // this.add.sprite(this.mouse.x,this.mouse.y,"pointer")
        this.input.setDefaultCursor('url(/assets/player/pointer.cur), pointer');
        // this.input.manager.canvas.style.cursor = 'url(/assets/player/pointer.cur), pointer';
        // this.input.resetCursor();

        // Background

        //  Fixed To Camera (Needs Update TilePositionX/Y in update function)
        // this.bg = this.add.tileSprite(
        //     0,
        //     0,
        //     this.scale.width,
        //     this.scale.height,
        //     'grid'
        // )
        // .setOrigin(0, 0)
        // .setScrollFactor(0);  // stays fixed on screen

        //  Fixed To World
        this.worldSize = 4000;
        this.bg = this.add.tileSprite(
            0,
            0,
            this.worldSize,
            this.worldSize,
            'grid'
        )
        .setOrigin(.5, .5)
        .setScrollFactor(1); //  Default

        // Player
        this.player = new Player(
            this,
            0,  //  this.game.config.width / 2 
            0   //  this.game.config.height / 2
        );

        //  Bullets
        this.bullets = this.physics.add.group({
            classType: Bullet,
            maxSize : 18
        });

        //  Enemys
        this.enemys = this.physics.add.group({
            classType: Enemy,
            maxSize : 30,
            runChildUpdate: true // This automatically calls enemy.update() every frame!
        });

        //  Enemys Spawner
        this.enemySpawner = this.time.addEvent({
            delay : 3000,  //  5000
            callback : this.spawnEnemy,
            callbackScope : this,
            loop : true
        })
        this.spawnEnemy()

        // Camera follow
        this.cam.startFollow(this.player, true, 0.2, 0.2);

        // Cursor (shooting)
        this.input.on('pointerdown', () => this.player.shoot());
    }

    update() {        
        this.mouse.updateWorldPoint(this.cam);
        this.player.update(this.mouse.worldX, this.mouse.worldY);
        // this.enemys.forEach((enemy) => {
        //     enemy.update(this.player.x,this.player.y)
        // })

        // this.updateTilePosition()

        this.handleOverlaps()
    }
    
    updateTilePosition(){
        this.bg.tilePositionX = this.cam.scrollX;
        this.bg.tilePositionY = this.cam.scrollY;
    }

    spawnEnemy(rad=this.player.scaleX*50,color=0xff0000){
        // if(this.enemys.length<30){
        //     let ang = Math.random()*Math.PI*2; 
        //     let dis = Math.hypot(this.game.config.width/2+rad/2,this.game.config.height/2+rad/2);
        //     this.enemys.push(
        //         new Enemy(
        //             this,
        //             dis * Math.cos(ang) + this.player.x,
        //             dis * Math.sin(ang) + this.player.y,
        //             rad,
        //             color
        //         )
        //     )
        // }


        // let speed = this.player.maxSpeed/5;
        // let ang = Math.random()*Math.PI*2; 
        // let dis = Math.hypot(this.game.config.width/2+rad/2,this.game.config.height/2+rad/2);
        // let e = this.enemys.get(
        //     dis * Math.cos(ang) + this.player.x,
        //     dis * Math.sin(ang) + this.player.y,
        // );


        // let ex,ey;
        // let halfW = this.game.config.width/2+rad;
        // let halfH = this.game.config.height/2+rad;
        // let camX = this.cam.scrollX + this.game.config.width/2;
        // let camY = this.cam.scrollY + this.game.config.height/2;
        // if(Math.random() < 0.5){
        //     ex = (Math.random() < 0.5 ? 1 : -1)*(halfW) + camX;
        //     ey = randFloat(-halfH,halfH) + camY;
        // }
        // else{
        //     ex = randFloat(-halfW,halfW) + camX;
        //     ey = (Math.random() < 0.5 ? 1 : -1)*(halfH) + camY;
        // }
        // let speed = this.player.maxSpeed/5;
        // let e = this.enemys.get(
        //     ex,
        //     ey,
        // );
        // if(e){
        //     e.spawn(speed, color)
        // }


        let ex,ey;
        // let halfW = this.game.config.width/2+rad;
        // let halfH = this.game.config.height/2+rad;
        let halfW = (this.game.config.width/2)/this.cam.zoom+rad;   //  Camera Zoom Based
        let halfH = (this.game.config.height/2)/this.cam.zoom+rad;  //  Camera Zoom Based
        let PX = this.player.x;
        let PY = this.player.y;
        if(Math.random() < 0.5){
            ex = (Math.random() < 0.5 ? 1 : -1)*(halfW) + PX;
            ey = randFloat(-halfH,halfH) + PY;
        }
        else{
            ex = randFloat(-halfW,halfW) + PX;
            ey = (Math.random() < 0.5 ? 1 : -1)*(halfH) + PY;
        }
        let speed = this.player.maxSpeed/5;
        let e = this.enemys.get(
            ex,
            ey,
        );
        if(e){
            e.spawn(speed, color)
        }
    }

    handleOverlaps(){
        this.physics.overlap(this.enemys,this.bullets,(e,b)=>{
            e.damage(b.damage,this.player);
            b.disableBody(true,true)
            // this.player.updateScore(e.points)
        })

        this.physics.overlap(this.player,this.enemys, (p,e)=>{
            if(p.invincible) return;
            p.damage(e.attackDamage)
        })
    }
}