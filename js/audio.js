(function (global){
    "use strict";

    const   CatExe = (global.CatExe = global.CatExe || {});
    const MUTE_KEY = "catexe_muted";

    let ctx = null;
    let muted = localStorage.getItem (MUTE_KEY) === "1";
    let unlocked = false;
    let musicTimer = null;
    let musicPlaying = false;
    let musicStep = 0;

    // noti when mute state change

    const muteListeners = new Set();

    function ensureContext(){
        if(!ctx) {
            const AudioCtx = global.AudioContext || global.webkitAudioContext;
            if (!AudioCtx) return null;
            ctx = new AudioCtx();
        }
        if (ctx.state === "suspended"){
            ctx.resume().catch(() => {});
        }
        return ctx;
    }

    function unlock(){
        if(unlocked){
            if (ctx && ctx.state === "suspended"){
                ctx.resume().catch(() => {});
            }
            return;
        }
        unlocked = true;
        ensureContext();
    }

    function canPlay(){
        if (muted || !unlocked) return false;
        const ac = ensureContext();
        return Boolean(ac);
    }

    function playTone(freq, duration, type = "square", volume = 0.08,slideTo = null, delay = 0){
        if(!canPlay()) return;
        const ac = ctx;
        const now = ac.currentTime + delay;
        const osc = ac.createdOscillator();
        const gain = ac.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo !== null){
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
        }

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
    }
})