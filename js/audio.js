(function (global){
    "use strict";

    const   CatExe = (global.CatExe = global.CatExe || {});
    const MUTE_KEY = "catexe_muted";

    let ctx = null;
    let muted = localStorage.getItem (MUTE_KEY) === "1";
    let unlocked = false;
    let musicTimer = null
})