import { Scene } from 'phaser';

export default class MainMenu extends Scene
{
    constructor ()
    {
        super('MainMenu');
    }

    preload(){
        this.load.image('background','assets/bg.png');
        this.load.image('logo','assets/logo.png');
    }

    create ()
    {

        //  Scale   (Window Mode)
        // const container = document.getElementById('game-container');
        // container.classList.toggle('stretch-mode');
        // this.scale.refresh();

        this.add.image(this.game.config.width/2, this.game.config.height/2, 'background').setScale(2);

        this.add.image(this.game.config.width/2, 150, 'logo').setOrigin(.5,0).setScale(2);

        let txt = this.add.text(this.game.config.width/2, this.game.config.height/2, 'Start Game', {
            fontFamily: 'Arial Black',
            fontSize: 60,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 10,
            align: 'center'
        }).setOrigin(0.5);

        txt.setInteractive({useHandCursor:true})

        txt.once('pointerdown', () => {
            this.scene.start('Game');
        });
        // this.input.once('pointerdown', () => {
        //     this.scene.start('Game');
        // });
    }
}
