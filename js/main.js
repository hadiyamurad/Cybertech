(function (global){
    "use strict";

    const CatExe = (global.CatExe = global.CatExe || {});

    const GAME_STATES = {
        DESKTOP: "desktop",
        CALCULATOR: "calculator",
        MALFUNCTION: "malfunction",
        EXPLOSION: "explosion",
        BOOTING: "booting",
        PLAYING: "playing",
        PAUSED: "paused",
        GAME_OVER: "game_over"
    };

    let currentState = GAME_STATES.DESKTOP;

    const App = {
        getState(){
            return currentState;
        },

        setState(nextState){
            currentState = nextState;
            document.body.dataset.gameState = nextState;
        },

        triggerDisintegration(chassisE1){
            if (
                currentState === GAME_STATES.MALFUNCTION ||
                currentState === GAME_STATES.EXPLOSION ||
                currentState === GAME_STATES.BOOTING||
                currentState === GAME_STATES.PLAYING 
            ) {
                return;
            }

            CatExe.Audio.stopMusic();
            CatExe.Particles.runSequence(chassisE1, () => {
                CatExe.Game.start();
            });
        },

        init(){
            const windowsLayer = document.getElementById("windows-layer");
            const taskbarApps = document.getElementById("taskbar-apps");

            // CatExe.WindowManager.init(windowsLayer, taskbarApps);
            CatExe.Desktop.init();
            CatExe.Particles.init();
            CatExe.Game.init();

            this.setState(GAME_STATES.DESKTOP);

            const unlockOnce = () => {
                CatExe.Audio.unlock();
                global.removeEventListener("pointerdown", unlockOnce);
                global.removeEventListener("keydown", unlockOnce);
            };
            global.addEventListener("pointerdown", unlockOnce);
            global.addEventListener("keydown", unlockOnce);
        }
};
 CatExe.STATES = GAME_STATES;
 CatExe.App = App;

 document.addEventListener("DOMContentLoaded", () => {
 App.init();
 });

})(window);