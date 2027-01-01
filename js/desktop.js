(function (global) {
    "use strict";

    const CatExe = (global.CatExe = global.CatExe || {});

    const DESKTOP_ICONS = [
        { id: "my_computer", label: "My Computer", type: "computer" },
        { id: "recycle_bin", label: "Recyle Bin", type: "bin" },
        { id: "documents", label: "Documents", type: "folder-doc" },
        { id: "games", label: "Games", type: "folder-game" },
        { id: "system_files", label: "System Files", type: "folder-sys" },
        { id: "music", label: "Music", type: "music" },
        { id: "calculator", label: "Calculator", type: "calc" },
        { id: "control_panel", label: "Control Panel", type: "panel" }
    ];

    const FOLDERS = {
        documents: {
            title: "Documents",
            path: "C:\\CATOS\\DOCUMENTS",
            badgeColor: "#f6c445",
            items: [
                { id: "readme", name: "Readme.txt", kind: "txt", docId: "readme" },
                { id: "important", name: "Important.txt", kind: "txt", docId: "important" },
                { id: "system_notes", name: "System_Notes.txt", kind: "txt", docId: "system_notes" }
            ]
        },

        games: {
            title: "Games",
            path: "C:\\DOCUMENTS",
            badgeColor: "#f6c445",
            items: [
                {
                    id: "game_exe",
                    name: "Game.exe",
                    kind: "exe",
                    action: () => openMessageWindow("Game.exe", "BLOCKED_BRICK.EXE // Shareware Demo", [
                        "LOADING BLOCKED_BRICK.EXE....",
                        "ERR: VIDEO MODE 0x13H NOT AVAILABLE.",
                        "Please insert Disk #2 in Drive A: to countine."
                    ])
                },
                {
                    id: "cat_program_exe",
                    name: "Cat_Program.exe",
                    kind: "locked",
                    action: () => {
                        CatExe.Audio.playError();
                        openMessageWindow("Cat_Program.exe [LOCKED]", "SECURITY LOCK // CAT_PROGRAM.EXE", [
                            "ACCESS DENIED: KERNEL SEAL ACTIVE.",
                            "",
                            "CAT_PROGRAM.EXE cannot be launched directly.",
                            "Enter the 4-digit OVERRIDE PIN inside CALC.EXE",
                            "",
                            "Hint: Check Documents and System Files."
                        ], true);
                    }
                }
            ]
        },

        system_files: {
            title: "System Files",
            path: "C:\\CATOS\\SYSTEM",
            badgeColor: "#7fa89f",
            items: [
                {
                    id: "system32",
                    name: "system32",
                    kind: "dir",
                    action: () => openFolder("system32")
                },
                { id: "calc_config", name: "calculator_config.txt", kind: "txt", docId: "calc_config" },
                { id: "error_log", name: "error_log.txt", kind: "txt", docId: "error_log" }
            ]
        },

        system32:{
            title: "system32",
            path: "C:\\CATOS\\SYSTEM\\SYSTEM32",
            badgeColor: "#7fa89f",
            items: [
                {
                    id: "kernel_sys",
                    name: "kernel_sys",
                    kind: "txt",
                    customText: [
                        "CAT-OS KERNEL v4.09",
                        "BUILD: 1994-11-08",
                        "MODULE: CALC_ALU_TRAP -> ENABLED",
                        "WARNING: DO NOT MODIFY PROTECTED SECTORS."
                    ].join("\n")
                },
                {
                    id: "alu_driver",
                    name: "alu_94.drv",
                    kind: "txt",
                    customText: [
                        "ARITHMETIC LOGIC DRIVER // REV B",
                        "STATUS: 1 KNOWN REGISTER FAULT",
                        "DIAGNOSTIC LOGGING: ACTIVE"
                    ].join("\n")
                },
            ]
        },
        recycle_bin: {
            title: "Recycle Bin",
            path: "C:\\RECYCLED",
            badgeColor: "#9aa6a2",
            items: [

                { id: "old_cat_sktech", name: "old_cat_sketch.bak", kind: "txt", docId: "old_cat_sketch" },
                { id: "deleted_notes", name:"deleted_notes.txt", kind:"txt", docId: "deleted_notes" }
            ]
        }
    };

    let iconsEl = null;
    let startMenuE1 = null;
    let startBtnE1 = null;
    let clockE1 = null;
    let trayMuteBtn = null;
    let sysStatusE1 = null;
    let selectedIconId = null;
    let lastTapInfo = { id: null, time: 0};
    let crtBooted = false;

    const settings = {
        theme: localStorage.getItem("catexe_theme") || "teal",
        scanlines: localStorage.getItem("catexe_scanlines") !== "0",
        flicker: localStorage.getItem("catexe_flicker") !== "0"
    };

    function applyDisplaySetting(){
        const crt = document.getElementById("crt-screen");
        if (!crt) return;
        crt.classList.remove("theme-teal", "theme-charcoal", "theme-green");
        crt.classList.add("theme-" + settings.theme);
        crt.classList.toggle("scanlines-on", settings.scanlines);
        crt.classList.toggle("flicker-on", settings.flicker);
    }

    
  function createIconArtwork(type) {
    const art = document.createElement("div");
    art.className = "icon-art";

    if (type === "computer") {
      art.innerHTML =
        '<div class="pix-computer">' +
        '  <div class="pix-monitor"><div class="pix-monitor-screen"></div></div>' +
        '  <div class="pix-monitor-base"></div>' +
        '  <div class="pix-tower"></div>' +
        "</div>";
    } else if (type === "bin") {
      art.innerHTML =
        '<div class="pix-bin">' +
        '  <div class="pix-bin-lid"></div>' +
        '  <div class="pix-bin-body"></div>' +
        "</div>";
    } else if (type === "folder-doc" || type === "folder-game" || type === "folder-sys") {
      const cls =
        type === "folder-doc"
          ? "icon-documents"
          : type === "folder-game"
          ? "icon-games"
          : "icon-system";
      art.classList.add(cls);
      art.innerHTML =
        '<div class="pix-folder">' +
        '  <div class="pix-folder-paper"></div>' +
        '  <div class="pix-folder-body"><div class="pix-folder-badge"></div></div>' +
        "</div>";
    } else if (type === "music") {
      art.innerHTML =
        '<div class="pix-music">' +
        '  <div class="pix-music-eq"></div>' +
        '  <div class="pix-music-spk left"></div>' +
        '  <div class="pix-music-spk right"></div>' +
        "</div>";
    } else if (type === "calc") {
      art.innerHTML =
        '<div class="pix-calc">' +
        '  <div class="pix-calc-lcd"></div>' +
        '  <div class="pix-calc-keys">' +
        "    <span></span><span></span><span class=\"acc\"></span>" +
        "    <span></span><span></span><span></span>" +
        "    <span></span><span></span><span class=\"acc\"></span>" +
        "  </div>" +
        "</div>";
    } else if (type === "panel") {
      art.innerHTML =
        '<div class="pix-panel">' +
        '  <div class="pix-slider s1"></div>' +
        '  <div class="pix-slider s2"></div>' +
        '  <div class="pix-slider s3"></div>' +
        "</div>";
    }

    return art;
  }

  function openNotepad(title, content, paperStyle = false){
    const id = "note_" + title.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
    CatExe.WindowManager.open({
        id,
        title: title + " - Notepad",
        width: 430,
        height: 310,
        badgeColor: "#38d6e8",
        statusText: "READ-ONLY // ASCII",
        buildContent(body){
            const pre = document.createElement("pre");
            pre.className = "notepad-content bevel-in" + (paperStyle ? "paper" : "");
            pre.textContent = content;
            body.appendChild(pre);
        }
    });
  }

  function openFolder(folderKey){
    const folder = FOLDERS[folderKey]
    if (!folder) return;

    CatExe.WindowManager.open({
        id: "folder_" + folderKey,
        title: folder.title,
        width: 410,
        height: 280,
        badgeColor: folder.badgeColor,
        statusText: `${folder.items.length} object(s) // Double-click to open`,
        buildContent(body){
            const toolbar = document.createElement("div");
            toolbar.className = "folder-toolbar";
            toolbar.textContent = "ADDR: " + folder.path;
            body.appendChild(toolbar);

            const grid = document.createElement("div");
            grid.className = "folder-grid bevel-in";

            let selectedFileBtn = null;
            let lastFileTap = {id: null, time: 0};

            folder.items.forEach((item) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "folder-item";

                const glyph = document.createElement("div")
                glyph.className = "file-glyph " + (item.kind || "txt");

                const name = document.createElement("span");
                name.className = "file-name";
                name.textContent = item.name;

                btn.appendChild(glyph);
                btn.appendChild(name);

                function triggerItem(){
                    if (item.docId) {
                        openNotepad(item.name, CatExe.Puzzle.getDocumentText(item.docId));
                    } else if (item.customText){
                        openNotepad(item.name, item.customText);
                    } else if (typeof item.action === "function"){
                        item.action();
                    }
                }

                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    CatExe.Audio.unlock();
                    if(selectedFileBtn && selectedFileBtn !== btn){
                        selectedFileBtn.classList.remove("selected");
                    }
                    btn.classList.add("selected");
                    selectedFileBtn = btn;
                    CatExe.Audio.playClick();

                    const now = Date.now();
                    if(lastFileTap.id === item.id && now - lastFileTap.time < 420) {
                        lastFileTap = {id: null, time: 0};
                        triggerItem();
                    } else {
                        lastFileTap = {id: item.id, time: now };
                    }

                });

                btn.addEventListener("dblclick", (e) => {
                    e.stopPropagation();
                    lastFileTap = {id: null, time: 0};
                    triggerItem();
                });

                grid.appendChild(btn);
            });

            body.appendChild(grid);
        }

    });
  }

  function openMyComputer(){
    CatExe.WindowManager.open({
        id: "app_my_computer",
        title: "My Computer",
        width: 400,
        height: 290,
        badgeColor: "#38d6e8",
        statusText: "CAT-OS 94 // WORKSTATION #04",
        buildContent(body){
            const specs = document.createElement("pre");
            specs.className = "sys-specs bevel-in";
            specs.textContent = [
                "SYSTEM HARDWARE SUMMARY",
                "-----------------------------------",
                "OS         : CAT-OS 94 (V4.09)",
                "PROCESSOR  : CYBER-486 DX2 66MHZ",
                "MEMORY     : 8192 KB RAM (OK)",
                "DISPLAY    : VGA CRT 640X480 16-BIT",
                "DRIVE C:\\   : 240 MB(18 MB FREE)",
                "DRIVE A:\\   : 3.5\" FLOPPY (EMPTY)",
                "",
                "ALTER: CALC.EXE ALU checksum flag set.",
                "Inspect System Files & Calculator [DIAG]."
            ].join("\n");
            body.appendChild(specs);
        }
    });
  }

  function openMusicPlayer(){
    let vizTimer = null;
    CatExe.WindowManager.open({
        id: "app_music",
        title: "SYNTH-BLASTER 94",
        width: 340,
        height: 240,
        badgeColor: "#38e85c",
        statusText: "WEB AUDIO CHIPTUNE SYNTH",
        onClose(){
            CatExe.Audio.stopMusic();
            if(vizTimer) clearInterval(vizTimer);
        },
        buildContent(body){
            const panel = document.createElement("div");
            panel.className = "panel-box bevel-in";

            const trackLabel = document.createElement("div");
            trackLabel.style.fontFamily = "var(--font-mono)";
            trackLabel.style.fontSize = "12px";
            trackLabel.textContent = "TRACK: NEKO_MAINFRAME_01.MOD";

            const viz =document.createElement("div");
            viz.className = "music-viz bevel-in";
            const bars = [];
            for (let i = 0; i < 10; i++){
                const b = document.createElement("div");
                b.className = "music-bar"
                b.style.height = "15%";
                bars.push(b);
                viz.appendChild(b);
            }

            const btnRow = document.createElement("div");
            btnRow.className = "panel-row";

            const playBtn = document.createElement("button");
            playBtn.type = "button";
            playBtn.className = "retro-btn";
            playBtn.textContent = CatExe.Audio.isMusicPlaying() ? "STOP TRACK" : "PLAY TRACK";

            const chimeBtn = document.createElement("button");
            chimeBtn.type = "button";
            chimeBtn.className = "retro-btn";
            chimeBtn.textContent = "TEST CHIME";

            function updateBars(active){
                bars.forEach((b, idx) => {
                    b.style.height = active ? (20 + Math.floor(Math.random() *80)) + "%" : "15%";
                    b.style.background = idx % 3 === 0 ? "#38d6e8" : "#38e85c";
                });
            }

            playBtn.addEventListener("click", () => {
                CatExe.Audio.unlock();
                if(CatExe.Audio.isMuted()){
                    CatExe.Audio.setMuted(false);
                }
                if(CatExe.Audio.isMusicPlaying()){
                    CatExe.Audio.stopMusic();
                    playBtn.textContent = "PLAY TRACK"
                    updateBars(false);
                } else{
                    CatExe.Audio.startMusic(() => updateBars(true));
                    playBtn.textContent = "STOP TRACK";
                }
            });

            chimeBtn.addEventListener("click", () => {
                CatExe.Audio.unlock();
                CatExe.Audio.playNotify();
                updateBars(true);
                setTimeout(() => {
                    if (!CatExe.Audio.isMusicPlaying()) updateBars(false);
                }, 220);
            });

            btnRow.appendChild(playBtn);
            btnRow.appendChild(chimeBtn);

            panel.appendChild(trackLabel);
            panel.appendChild(viz);
            panel.appendChild(btnRow);
            body.appendChild(panel);
        }
    });
  }

  function openControlPanel(){
    CatExe.WindowManager.open({
        id: "app_control-panel",
        title: "Control Panel",
        width: 370,
        height: 300,
        badgeColor: "#38d6e8",
        statusText: "DISPLAY & AUDIO SETTINGS",
        buildContent(body) {
            const panel = document.createElement("div");
            panel.className = "panel-box bevel-in";

            const themeRow = document.createElement("div");
            themeRow.className = "panel-row";
            themeRow.innerHTML = "<span>Wallpaper Theme</span>";
            const themeBtn = document.createElement("button");
            themeBtn.type = "button";
            themeBtn.className = "retro-btn";
            const themes = ["teal", "charcoal", "green"];
            themeBtn.textContent = settings.theme.toUpperCase();
            themeBtn.addEventListener("click", () => {
                CatExe.Audio.playClick();
                const next = themes[(themes.indexOf(settings.theme) + 1) % themes.length];
                settings.theme = next;
                localStorage.setItem("catexe_theme", next);
                themeBtn.textContent = next.toUpperCase();
                applyDisplaySetting();
            });
            themeRow.appendChild(themeBtn);

            const scanRow = document.createElement("div");
            scanRow.className = "panel-row";
            scanRow.innerHTML = "<span>CRT Scanlines</span>";
            const scanBtn = document.createElement("button");
            scanBtn.type = "button";
            scanBtn.className = "retro-btn";
            scanBtn.textContent = settings.scanlines ? "ON" : "OFF";
            scanBtn.addEventListener("click", () => {
                CatExe.Audio.playClick();
                settings.scanlines = !settings.scanlines;
                localStorage.setItem("catexe_scanlines", settings.scanlines ? "1" : "0");
                scanBtn.textContent = settings.scanlines ? "ON" : "OFF";
                applyDisplaySetting();
            });
            scanRow.appendChild(scanBtn);

            const flickRow = document.createElement("div");
            flickRow.className = "panel-row";
            flickRow.innerHTML = "<span>CRT flicker</span>";
            const flickBtn = document.createElement("button");
            flickBtn.type = "button";
            flickBtn.className = "retro-btn";
            flickBtn.textContent = settings.flicker ? "ON" : "OFF";
            flickBtn.addEventListener("click", () => {
                CatExe.Audio.playClick();
                settings.flicker = !settings.flicker;
                localStorage.setItem("catexe_flicker", settings.flicker ? "1" : "0");
                flickBtn.textContent = settings.flicker ? "ON" : "OFF";
                applyDisplaySetting();
            });
            flickRow.appendChild(flickBtn);

            const soundRow = document.createElement("div");
            soundRow.className = "panel-row";
            soundRow.innerHTML = "<span>System Sound</span>";
            const soundBtn = document.createElement("button");
            soundBtn.type = "button";
            soundBtn.className = "retro-btn";
           const syncSoundBtn = () => {
            soundBtn.textContent = CatExe.Audio.isMuted() ? "MUTED" : "ENABLED";
           };
           syncSoundBtn();
            soundBtn.addEventListener("click", () => {
                CatExe.Audio.toggleMute();
                syncSoundBtn();
            });
            CatExe.Audio.onMuteChange(syncSoundBtn);
            soundRow.appendChild(soundBtn);

            panel.appendChild(themeRow);
            panel.appendChild(scanRow);
            panel.appendChild(flickRow);
            panel.appendChild(soundRow);
            body.appendChild(panel);
         }
        });
    }

    function launchApp(appId){
        closeStartMenu();
        switch (appId) {
            case "my_computer":
            openMyComputer();
            break;
            case "recycle_bin":
                openFolder("recycle_bin");
            break;
            case "documents":
                openFolder("documents");
            break;
            case "games":
                openFolder("games");
            break;
            case "system_files":
                openFolder("system_files");
            break;
            case "music":
                openMusicPlayer();
            break;
            case "calculator":
                if(CatExe.Calculator) CatExe.Calculator.open();
            break;
            case "control_panel":
                openControlPanel();
            break;
            default:
                break;
        }
    }

    function selectIcon(id){
        selectedIconId = id;
        if (!iconsEl) return;
        iconsEl.querySelectorAll(".desktop-icon").forEach((el) => {
            el.classList.toggle("selected", el.dataset.iconId ===id);
        });
    }

    function buildDesktopIcons(){
        if (!iconsEl) return;
        iconsEl.innerHTML = ""; 

        DESKTOP_ICONS.forEach((item) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "desktop-icon";
            btn.dataset.iconId = item.id;
            btn.setAttribute("role", "listitem");

            const art = createIconArtwork(item.type)
            const label = document.createElement("span");
            label.className = "icon-label";
            label.textContent = item.label;

            btn.appendChild(art);
            btn.appendChild(label);

            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                closeStartMenu();
                if (!crtBooted){
                    crtBooted = true;
                    CatExe.Audio.unlock();
                    CatExe.Audio.playStartup();
                } else {
                    CatExe.Audio.unlock();
                    CatExe.Audio.playClick();
                }

                selectIcon(item.id);

                const now = Date.now();
                if (lastTapInfo.id === item.id && now - lastTapInfo.time < 420) {
                    lastTapInfo = {id: null, time: 0};
                    launchApp(item.id);
                } else {
                    lastTapInfo = {id: item.id, time: now };
                }
            });

            btn.addEventListener("dblclick", (e) => {
                e.stopPropagation();
                lastTapInfo = {id: null, time: 0};
                launchApp(item.id);
            });

            btn.addEventListener("keydown", (e) => {
                if (e.key === "Enter"){
                    e.preventDefault();
                    launchApp(item.id);
                }
            });

            iconsEl.appendChild(btn);
        });
    }

    function buildStartMenu(){
        const container = document.getElementById("start-menu-items");
        if (!container) return;
        container.innerHTML = "";

        const entries = [
            {label: "Calculator (CALC.EXE", color: "#45ff62", action: () => launchApp("calculator") },
            {label: "Documents", color: "#f6c445", action: () => launchApp("documents") },
            {label: "System Files", color: "#7fa89f", action: () => launchApp("system_files") },
            {label: "Games", color: "#f08a4b", action: () => launchApp("games") },
            {label: "Music Player", color: "#38d6e8", action: () => launchApp("music") },
            {label: "My Computer", color: "#d8d4c8", action: () => launchApp("my_computer") },
            {label: "Control Panel", color: "#f0a830", action: () => launchApp("control_panel") },
            { divider: true },
            {
                label: "About CAT-OS 94",
                color: "#ffffff",
                action: () => 
                    openMessageWindow("about_os", "About CAT-OS 94",[
                        "CAT-OS 94 // CYBERTECH WORKSTATION",
                        "Version 4.09 (Build 1994)",
                        "",
                        "Double-click desktop icons to explore.",
                        "Tip: Inspect Readme.txt in Documents."
                    ])
            }
        ];

        entries.forEach((entry) => {
            if (entry.divider) {
                const div = document.createElement("div");
                div.className = "start-divider";
                container.appendChild(div);
                return;
            }

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "start-item";

            const dot = document.createElement("span");
            dot.className = "start-item-dot";
            dot.style.background = entry.color;

            const text = document.createElement("span");
            text.textContent = entry.label;

            btn.appendChild(dot);
            btn.appendChild(text);
            btn.addEventListener("click", () => {
                CatExe.Audio.unlock();
                entry.action();
            });
            container.appendChild(btn);
        });
    }

    function closeStartMenu(){
        if (!startMenuE1 || !startBtnE1) return;
        const isHidden = startMenuE1.classList.contains("hidden");
        CatExe.Audio.playClick();
        if(isHidden){
            startMenuE1.classList.remove("hidden");
            startBtnE1.classList.add("active");
            startBtnE1.setAttribute("aria-expanded", "true");
        } else {
            closeStartMenu();
        }
    }

    function updateClock(){
        if (!clockE1) return;
        const now = new Date();
        let hours = now.getHours();
        const mins = String(now.getMinutes()).padStart(2, "0");
        const ampm = hours >= 12 ? "PM" : "AM";
        hours = hours % 12 || 12;
        clockE1.textContent = `${hours}:${mins} ${ampm}`;
    }

    function syncMuteIcon(){
        if(!trayMuteBtn) return;
        const isMuted = CatExe.Audio.isMuted();
        trayMuteBtn.classList.toggle("muted", "isMuted");
        trayMuteBtn.title = isMuted ? "Sound Muted (Click to Unmuted)" : "Sound On (Click to Mute)"
    }

    const Desktop = {
        init() {
            iconsEl = document.getElementById("desktop-icons");
            startMenuE1 = document.getElementById("start-menu");
            startBtnE1 = document.getElementById("start-btn");
            clockE1 = document.getElementById("taskbar-clock");
            trayMuteBtn = document.getElementById("tray-mute-btn");
            sysStatusE1 = document.getElementById("sys-status");

            applyDisplaySetting();
            buildDesktopIcons();
            buildStartMenu();
            updateClock();
            syncMuteIcon();

            global.setInterval(updateClock, 15000);
            CatExe.Audio.onMuteChange(syncMuteIcon);

            if(startBtnE1){
                startBtnE1.addEventListener("click", (e) => {
                    e.stopPropagation();
                    CatExe.Audio.unlock();
                    toggleStartMenu();
                });
            }

            if (trayMuteBtn){
                trayMuteBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    CatExe.Audio.unlock();
                    CatExe.Audio.toggleMute();
                });
            }

            const desktopEl = document.getElementById("desktop");
            if (desktopEl){
                desktopEl.addEventListener("click", () => {
                    selectIcon(null);
                    closeStartMenu();
                });
            }
        },

        launchApp,

        setSystemAnomaly(isAnomaly){
            if (!sysStatusE1) return;
            const led = sysStatusE1.querySelector(".status-led");
            const text = sysStatusE1.querySelector(".status-text");
            if (led) {
                led.classList.toggle("led-ok", !isAnomaly);
                led.classList.toggle("led-warn", isAnomaly);
            }
            if (text) {
                text.textContent = isAnomaly ? "SYS:ERR" : "SYS:OK"
            }
        }
    };

    CatExe.Desktop = Desktop;
})(window);