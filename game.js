// Initialize Kaboom.js
kaboom({
    global: true,
    fullscreen: true,
    scale: 2,
    debug: true,
    clearColor: [0, 0, 0, 1],
});

// Load sprites from data URIs
loadSprite("dog", 'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="red"/></svg>');
loadSprite("platform", 'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="green"/></svg>');
loadSprite("bone", 'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="white"/></svg>');

scene("main", () => {
    // Define the level layout
    const levelLayout = [
        "          ",
        "   b      ",
        "  ppp     ",
        "    p p b ",
        "   ppp p  ",
        "  ppppp p ",
        " ppppppp p",
        "pppppppppp",
    ];

    // Define what each character in the layout means
    const levelConf = {
        width: 16,
        height: 16,
        "p": () => [
            sprite("platform"),
            solid(),
            area(),
        ],
        "b": () => [
            sprite("bone"),
            area(),
            "bone",
        ],
    };

    // Add the level to the scene
    const level = addLevel(levelLayout, levelConf);

    // Add the player
    const player = add([
        sprite("dog"),
        pos(30, 0),
        body(),
        area(),
    ]);

    // Player movement
    const moveSpeed = 120;
    onKeyDown("left", () => {
        player.move(-moveSpeed, 0);
    });

    onKeyDown("right", () => {
        player.move(moveSpeed, 0);
    });

    onKeyPress("space", () => {
        if (player.isGrounded()) {
            player.jump();
        }
    });

    // Score
    let score = 0;
    const scoreLabel = add([
        text("Score: 0"),
        pos(24, 24),
    ]);

    // Collect bones
    player.onCollide("bone", (bone) => {
        destroy(bone);
        score++;
        scoreLabel.text = "Score: " + score;
    });

    // Win condition
    const totalBones = levelLayout.join("").split("b").length - 1;
    onUpdate(() => {
        if (score === totalBones) {
            go("win");
        }
    });
});

scene("win", () => {
    add([
        text("You Win!"),
        pos(width() / 2, height() / 2),
        anchor("center"),
    ]);
});

start("main");
