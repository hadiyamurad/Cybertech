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

    let iconsE1 = null;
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

  function openNotepad()

})