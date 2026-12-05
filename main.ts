// =====================================================================
//  CANDY CANE RUN  v2
//  Christmas theme rebuilt on the newer Easter Egg Hunt engine.
//  Paste this into main.ts of the ORIGINAL Candy Cane Run project so the
//  existing tilemaps (level1-4, titleScreen) and Tree/Tree2 tiles are kept.
// =====================================================================

namespace SpriteKind {
    export const Snow = SpriteKind.create()
    export const Present = SpriteKind.create()
    export const Hint = SpriteKind.create()
}

let huntHintShownThisLevel = false
let huntHintSprite: Sprite = null

// ---------- PLAYER ART ----------
// Idle: Santa hat standing straight up.
// Run/jump: hat sweeps BACK (to the right, since the art faces left) and the
// pom-pom bounces between frames — same idea as the moving bunny ears.

const playerIdle = img`
    . . . . . . . . . . . . . . . .
    . . . . . . . 1 . . . . . . . .
    . . . . . . 2 2 2 2 . . . . . .
    . . . . . 2 2 2 2 2 2 . . . . .
    . . . . 2 2 2 2 2 2 2 2 . . . .
    . . . 1 1 1 1 1 1 1 1 1 1 . . .
    . . f f f f f f f f f f f f . .
    . . f f d d d d d d d d f f . .
    . . f d d f d d d f d d d f . .
    . . f f d d d d d d d d f f . .
    . . . f f f f f f f f f f . . .
    . . f f 8 8 8 8 8 8 8 8 f f . .
    . . f f f f f f f f f f f f . .
    . . . f f f . . . . f f f . . .
    . . . f f . . . . . . f f . . .
    . . . . . . . . . . . . . . . .
`

const playerRun1 = img`
    . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . 1 1 .
    . . . . . . . 2 2 2 2 2 2 1 1 .
    . . . . . 2 2 2 2 2 2 2 . . . .
    . . . . 2 2 2 2 2 2 2 2 . . . .
    . . . 1 1 1 1 1 1 1 1 1 1 . . .
    . . f f f f f f f f f f f f . .
    . . f f d d d d d d d d f f . .
    . . f d d f d d d f d d d f . .
    . . f f d d d d d d d d f f . .
    . . . f f f f f f f f f f . . .
    . . f f 8 8 8 8 8 8 8 8 f f . .
    . . f f f f f f f f f f f f . .
    . . . f f f . . . . f f . . . .
    . . . . f f . . . . . f f . . .
    . . . . . . . . . . . . . . . .
`

const playerRun2 = img`
    . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . .
    . . . . . . . 2 2 2 2 2 2 1 1 .
    . . . . . 2 2 2 2 2 2 2 . 1 1 .
    . . . . 2 2 2 2 2 2 2 2 . . . .
    . . . 1 1 1 1 1 1 1 1 1 1 . . .
    . . f f f f f f f f f f f f . .
    . . f f d d d d d d d d f f . .
    . . f d d f d d d f d d d f . .
    . . f f d d d d d d d d f f . .
    . . . f f f f f f f f f f . . .
    . . f f 8 8 8 8 8 8 8 8 f f . .
    . . f f f f f f f f f f f f . .
    . . . f f f . . . . f f f . . .
    . . . f f . . . . . . f f . . .
    . . . . . . . . . . . . . . . .
`

const playerRun3 = img`
    . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . 1 1 .
    . . . . . . . 2 2 2 2 2 2 1 1 .
    . . . . . 2 2 2 2 2 2 2 . . . .
    . . . . 2 2 2 2 2 2 2 2 . . . .
    . . . 1 1 1 1 1 1 1 1 1 1 . . .
    . . f f f f f f f f f f f f . .
    . . f f d d d d d d d d f f . .
    . . f d d f d d d f d d d f . .
    . . f f d d d d d d d d f f . .
    . . . f f f f f f f f f f . . .
    . . f f 8 8 8 8 8 8 8 8 f f . .
    . . f f f f f f f f f f f f . .
    . . . . f f f . . . . f f f . .
    . . . . f f . . . . . . f f . .
    . . . . . . . . . . . . . . . .
`

// Right-facing versions (original art is looking LEFT)
const playerIdleRight = playerIdle.clone()
playerIdleRight.flipX()
const playerRunRight: Image[] = [
    playerRun1.clone(),
    playerRun2.clone(),
    playerRun3.clone()
]
for (let frame of playerRunRight) {
    frame.flipX()
}

// Left-facing versions (originals)
const playerIdleLeft = playerIdle
const playerRunLeft: Image[] = [playerRun1, playerRun2, playerRun3]

// ---------- CONFIG ----------

const LEVEL_TILEMAPS = [
    tilemap`level1`,
    tilemap`level2`,
    tilemap`level3`,
    tilemap`level4`
]

const CANDY_TARGET_BASE = 50
const CANDY_TARGET_STEP = 15

const TOTAL_TIME = 80
const LEVEL_WIDTH = 32
const GROUND_ROW = 15
const MAX_CANDY = 10

// default MakeCode font (image.font8) is 6px per character
const CHAR_W = 6

// shared snow image
const snowImg = image.create(2, 2)
snowImg.fill(1)

// ---------- GLOBAL STATE ----------

function requiredCandyForLevel(level: number) {
    return CANDY_TARGET_BASE + level * CANDY_TARGET_STEP
}

let currentLevel = 0
let levelCandyCollected = 0
let totalCandyCollected = 0
let isLevelTransition = false

let titlePage = 0
const TITLE_PAGE_COUNT = 3
let treeLightsOn = false

let levelStartTime = 0
let bg: Image = null
let title: Image = null
let mySprite: Sprite = null

let startLoc: tiles.Location = null
let candyCount = 0
let gameStarted = false

// player animation state
let facingLeft = false
let isRunning = false

let present: Sprite = null
let presentLastUpdate = 0
let presentLastX = 0
let titleSignSprite: Sprite = null

// ---------- CONTROLS ----------

controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (gameStarted) return
    titlePage = (titlePage + 1) % TITLE_PAGE_COUNT
    showTitleScreen()
})

controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (!gameStarted) {
        startGame()
        return
    }
    if (mySprite && mySprite.isHittingTile(CollisionDirection.Bottom)) {
        mySprite.vy = -220
    }
})

// ---------- GAME FLOW ----------

function startGame() {
    music.stopAllSounds()
    totalCandyCollected = 0
    currentLevel = 0
    isLevelTransition = false
    gameStarted = true
    startLevel()
}

function startLevel() {
    // reset per-level counters
    candyCount = 0
    levelCandyCollected = 0
    levelStartTime = game.runtime()
    info.setScore(0)
    info.startCountdown(TOTAL_TIME)

    // reset per-level hint
    huntHintShownThisLevel = false
    if (huntHintSprite) {
        huntHintSprite.destroy()
        huntHintSprite = null
    }

    // clear title screen sprites (sign + title snow)
    if (titleSignSprite) {
        titleSignSprite.destroy()
        titleSignSprite = null
    }
    sprites.destroyAllSpritesOfKind(SpriteKind.Snow)

    // clear old candy + present
    sprites.destroyAllSpritesOfKind(SpriteKind.Food)
    sprites.destroyAllSpritesOfKind(SpriteKind.Present)
    present = null

    // background
    bg = image.create(160, 120)
    bg.fill(9)
    scene.setBackgroundImage(bg)

    // load tilemap
    tiles.setCurrentTilemap(LEVEL_TILEMAPS[currentLevel])
    effects.blizzard.startScreenEffect()

    // create player once, reuse later
    if (!mySprite) {
        mySprite = sprites.create(playerIdleRight, SpriteKind.Player)
        mySprite.ay = 400
        controller.moveSprite(mySprite, 100, 0)
        scene.cameraFollowSprite(mySprite)
    } else {
        mySprite.setImage(playerIdleRight)
        mySprite.ay = 400
    }

    facingLeft = false
    isRunning = false

    // place player
    startLoc = tiles.getTileLocation(1, GROUND_ROW - 1)
    tiles.placeOnTile(mySprite, startLoc)
    mySprite.vx = 0
    mySprite.vy = 0
}

// ---------- SPAWN HELPERS ----------

function isValidSpawn(col: number, r: number) {
    const belowLoc = tiles.getTileLocation(col, r)
    const spawnLoc = tiles.getTileLocation(col, r - 1)
    return tiles.tileAtLocationIsWall(belowLoc)
        && !tiles.tileAtLocationIsWall(spawnLoc)
        && !isTreeTile(spawnLoc)
}

function findRandomPlatformSpawn(): tiles.Location {
    for (let attempt = 0; attempt < 40; attempt++) {
        const col = randint(1, LEVEL_WIDTH - 2)
        const candidates: tiles.Location[] = []

        for (let r = 1; r <= GROUND_ROW; r++) {
            if (isValidSpawn(col, r)) {
                candidates.push(tiles.getTileLocation(col, r - 1))
            }
        }

        if (candidates.length > 0) {
            return candidates[randint(0, candidates.length - 1)]
        }
    }

    // fallback: scan every column in order
    for (let col = 1; col <= LEVEL_WIDTH - 2; col++) {
        const candidates: tiles.Location[] = []

        for (let r = 1; r <= GROUND_ROW; r++) {
            if (isValidSpawn(col, r)) {
                candidates.push(tiles.getTileLocation(col, r - 1))
            }
        }

        if (candidates.length > 0) {
            return candidates[randint(0, candidates.length - 1)]
        }
    }

    return null
}

function spawnCandy() {
    if (!gameStarted || isLevelTransition) return
    if (candyCount >= MAX_CANDY) return

    const loc = findRandomPlatformSpawn()
    if (!loc) return

    // Verify solid ground is directly below the spawn tile
    if (!tiles.tileAtLocationIsWall(tiles.getTileLocation(loc.column, loc.row + 1))) {
        return
    }

    const variant = CANDY_VARIANTS[randint(0, CANDY_VARIANTS.length - 1)]
    const candy = sprites.create(makeCandyImage(variant[0], variant[1]), SpriteKind.Food)
    tiles.placeOnTile(candy, loc)
    candy.y -= 4   // candy cane art is taller than a tile — lift it off the ground
    candyCount++
}

// ---------- PRESENT HINT & SPAWN ----------

function showHuntPresentHint() {
    if (huntHintSprite) {
        huntHintSprite.destroy()
        huntHintSprite = null
    }

    const text = "Find the present!"
    const padding = 6

    const w = text.length * CHAR_W + padding * 2
    const h = 20

    const hintImg = image.create(w, h)
    hintImg.fill(2)              // red banner
    hintImg.drawRect(0, 0, w, h, 1)
    hintImg.print(text, padding, 6, 1)

    huntHintSprite = sprites.create(hintImg, SpriteKind.Hint)
    huntHintSprite.setFlag(SpriteFlag.RelativeToCamera, true)
    huntHintSprite.x = 80
    huntHintSprite.y = 60
    huntHintSprite.z = 100
    huntHintSprite.lifespan = 1500
}

function maybeSpawnPresent() {
    if (!gameStarted || isLevelTransition) return
    if (present) return

    const target = requiredCandyForLevel(currentLevel)
    if (levelCandyCollected < target) return

    spawnPresent()
}

const MIN_PRESENT_DISTANCE_TILES = 3
const MAX_PRESENT_DISTANCE_TILES = 10

function findPlatformSpawnForPresent(): tiles.Location {
    if (!mySprite) return findRandomPlatformSpawn()

    const pCol = Math.idiv(mySprite.x, 16)
    const pRow = Math.idiv(mySprite.y, 16)

    // Phase 1: near player, but not too close
    for (let attempt = 0; attempt < 60; attempt++) {
        const leftCol = Math.max(1, pCol - MAX_PRESENT_DISTANCE_TILES)
        const rightCol = Math.min(LEVEL_WIDTH - 2, pCol + MAX_PRESENT_DISTANCE_TILES)
        const col = randint(leftCol, rightCol)

        const candidates: tiles.Location[] = []

        for (let r = 1; r <= GROUND_ROW; r++) {
            if (isValidSpawn(col, r)) {
                const tileDist = Math.abs(col - pCol) + Math.abs((r - 1) - pRow)
                if (tileDist >= MIN_PRESENT_DISTANCE_TILES) {
                    candidates.push(tiles.getTileLocation(col, r - 1))
                }
            }
        }

        if (candidates.length > 0) {
            return candidates[randint(0, candidates.length - 1)]
        }
    }

    // Phase 2: whole map fallback
    for (let attempt = 0; attempt < 80; attempt++) {
        const col = randint(1, LEVEL_WIDTH - 2)
        const candidates: tiles.Location[] = []

        for (let r = 1; r <= GROUND_ROW; r++) {
            if (isValidSpawn(col, r)) {
                const tileDist = Math.abs(col - pCol) + Math.abs((r - 1) - pRow)
                if (tileDist >= MIN_PRESENT_DISTANCE_TILES) {
                    candidates.push(tiles.getTileLocation(col, r - 1))
                }
            }
        }

        if (candidates.length > 0) {
            return candidates[randint(0, candidates.length - 1)]
        }
    }

    return findRandomPlatformSpawn()
}

function spawnPresent() {
    if (present) {
        present.destroy()
        present = null
    }

    const spawnLoc = findPlatformSpawnForPresent()
    if (!spawnLoc) return

    present = sprites.create(presentImg, SpriteKind.Present)
    tiles.placeOnTile(present, spawnLoc)

    present.ay = 400
    present.setFlag(SpriteFlag.GhostThroughWalls, false)
    presentLastUpdate = 0
    presentLastX = present.x

    music.powerUp.play()
}

// ---------- TITLE SCREEN ----------

function printCentered(img: Image, text: string, y: number, color: number) {
    const w = text.length * CHAR_W
    const x = Math.idiv(img.width - w, 2)
    img.print(text, x, y, color)
}

function showTitleScreen() {
    // Night sky with a few static snow specks — falling snow + sign are sprites
    title = image.create(160, 120)
    title.fill(8)
    for (let i = 0; i < 40; i++) {
        title.setPixel(randint(0, 159), randint(0, 119), 1)
    }
    scene.setBackgroundImage(title)

    // Rebuild sign sprite on every call (page may have changed)
    if (titleSignSprite) {
        titleSignSprite.destroy()
        titleSignSprite = null
    }
    const signImg = image.create(160, 120)
    const signX = 16
    const signY = 18
    const signW = 128
    const signH = 64

    signImg.fillRect(signX, signY, signW, signH, 1)
    signImg.drawRect(signX, signY, signW, signH, 2)
    signImg.drawRect(signX + 2, signY + 2, signW - 4, signH - 4, 7)

    if (titlePage == 0) {
        // Page 0: branding
        printCentered(signImg, "CODE NINJAS", signY + 8, 8)
        printCentered(signImg, "SILVERADO", signY + 20, 8)
        printCentered(signImg, "CANDY CANE RUN", signY + 32, 2)
        printCentered(signImg, "Play it. Hack it.", signY + 46, 9)

        printCentered(signImg, "A = Start", signY + signH + 8, 1)
        printCentered(signImg, "B = Next", signY + signH + 20, 1)

        // candy cane bottom-left, present bottom-right
        if (candyCaneSmall) {
            signImg.drawTransparentImage(candyCaneSmall, 6, 120 - candyCaneSmall.height)
        }
        if (presentSmall) {
            signImg.drawTransparentImage(presentSmall, 160 - presentSmall.width - 2, 120 - presentSmall.height + 4)
        }

    } else if (titlePage == 1) {
        // Page 1: how to play
        printCentered(signImg, "HOW TO PLAY", signY + 6, 2)
        printCentered(signImg, "A=jump  L/R=move", signY + 18, 7)
        printCentered(signImg, "Grab candy canes,", signY + 30, 8)
        printCentered(signImg, "then catch the", signY + 40, 8)
        printCentered(signImg, "runaway present!", signY + 50, 8)

        printCentered(signImg, "A = Start", signY + signH + 10, 1)
        printCentered(signImg, "B = Next", signY + signH + 22, 1)

    } else {
        // Page 2: visit us
        printCentered(signImg, "VISIT US", signY + 10, 2)
        printCentered(signImg, "codeninjas.com", signY + 24, 8)
        printCentered(signImg, "/silverado", signY + 36, 8)
        printCentered(signImg, "Press A to play!", signY + 50, 7)

        printCentered(signImg, "A = Start", signY + signH + 14, 1)
    }

    titleSignSprite = sprites.create(signImg, SpriteKind.Hint)
    titleSignSprite.setFlag(SpriteFlag.RelativeToCamera, true)
    titleSignSprite.x = 80
    titleSignSprite.y = 60
    titleSignSprite.z = 100
}

// Falling snow behind the title sign (replaces the Easter title butterflies)
game.onUpdateInterval(200, function () {
    if (gameStarted || !titleSignSprite) return
    if (sprites.allOfKind(SpriteKind.Snow).length >= 45) return

    const flake = sprites.create(snowImg, SpriteKind.Snow)
    flake.x = randint(0, 159)
    flake.y = 0
    flake.vx = randint(-6, 6)
    flake.vy = randint(12, 28)
    flake.z = 0
    flake.setFlag(SpriteFlag.GhostThroughWalls, true)
    flake.setFlag(SpriteFlag.AutoDestroy, true)
    flake.lifespan = 9000
})

// ---------- GAME END ----------

function finishGameWithTotal(fromTimer: boolean) {
    gameStarted = false
    info.stopCountdown()
    effects.blizzard.endScreenEffect()
    if (fromTimer) {
        music.bigCrash.play()
    } else {
        music.powerUp.play()
    }

    const total = totalCandyCollected
    let header = fromTimer ? "Time's up!\n" : "Great job!\n"

    game.showLongText(
        "Come to the dojo and\n" +
        "show us your high score\n" +
        "to get a prize!",
        DialogLayout.Center
    )
    game.showLongText(
        header +
        "You collected " + total + " candy canes\n" +
        "across all levels!",
        DialogLayout.Center
    )
    game.showLongText(
        "Want to learn how to\n" +
        "change this game and\n" +
        "make your OWN games?",
        DialogLayout.Center
    )
    game.showLongText(
        "Visit\n" +
        "codeninjas.com/\n" +
        "silverado",
        DialogLayout.Center
    )

    resetToTitle()
}

info.onCountdownEnd(function () {
    if (!gameStarted) return
    finishGameWithTotal(true)
})

// ---------- COLLISIONS ----------

sprites.onOverlap(SpriteKind.Food, SpriteKind.Player, function (sprite, otherSprite) {
    if (!gameStarted || isLevelTransition) return

    sprite.destroy()
    info.changeScoreBy(1)

    if (candyCount > 0) {
        candyCount--
    }

    levelCandyCollected++
    totalCandyCollected++

    const target = requiredCandyForLevel(currentLevel)
    if (!huntHintShownThisLevel && levelCandyCollected >= target) {
        huntHintShownThisLevel = true
        showHuntPresentHint()
    }

    maybeSpawnPresent()
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Present, function (player, gift) {
    if (!gameStarted || isLevelTransition) return

    gift.destroy()
    present = null
    isLevelTransition = true

    info.stopCountdown()
    mySprite.vx = 0
    mySprite.vy = 0

    const levelNumber = currentLevel + 1
    const target = requiredCandyForLevel(currentLevel)
    const thisLevelCandy = levelCandyCollected

    const banner = sprites.create(image.create(140, 26), SpriteKind.Hint)
    banner.image.fill(2)
    banner.image.drawRect(0, 0, 140, 26, 1)
    banner.image.print("Level " + levelNumber + " complete!", 6, 4, 1)
    banner.image.print(thisLevelCandy + " / " + target + " candy canes", 6, 15, 5)
    banner.setFlag(SpriteFlag.RelativeToCamera, true)
    banner.x = 80
    banner.y = 60
    banner.z = 100
    banner.lifespan = 3200

    music.baDing.play()
    pause(3200)

    currentLevel++

    if (currentLevel >= LEVEL_TILEMAPS.length) {
        finishGameWithTotal(false)
    } else {
        isLevelTransition = false
        startLevel()
    }
})

scene.onHitWall(SpriteKind.Snow, function (sprite, location) {
    if (sprite.lifespan > 250) {
        sprite.lifespan = 250
    }
})

// ---------- TILE HELPERS ----------

function isTreeTile(loc: tiles.Location) {
    return tiles.tileAtLocationEquals(loc, assets.tile`Tree`)
        || tiles.tileAtLocationEquals(loc, assets.tile`Tree2`)
}

// ---------- SNOW HELPERS ----------

function spawnSnowflakes(count: number) {
    const mapWidth = LEVEL_WIDTH * 16
    const mapHeight = (GROUND_ROW + 1) * 16
    const camY = scene.cameraProperty(CameraProperty.Y)

    // simple cap to avoid too many snow sprites
    const maxFlakes = 150
    const existing = sprites.allOfKind(SpriteKind.Snow).length
    if (existing >= maxFlakes) return

    const toSpawn = Math.min(count, maxFlakes - existing)

    for (let i = 0; i < toSpawn; i++) {
        const flake = sprites.create(snowImg, SpriteKind.Snow)

        flake.x = randint(0, mapWidth - 1)

        const layer = randint(0, 3)
        let yMin: number
        let yMax: number
        let vyMin: number
        let vyMax: number
        let ay: number

        if (layer == 0) {
            yMin = camY - 72
            yMax = camY - 40
            vyMin = 5
            vyMax = 12
            ay = 20
        } else if (layer == 1) {
            yMin = camY - 40
            yMax = camY - 10
            vyMin = 8
            vyMax = 16
            ay = 24
        } else if (layer == 2) {
            yMin = camY - 10
            yMax = camY + 20
            vyMin = 12
            vyMax = 22
            ay = 28
        } else {
            yMin = camY + 20
            yMax = camY + 60
            vyMin = 16
            vyMax = 26
            ay = 32
        }

        let ySpawn = randint(yMin, yMax)
        ySpawn = Math.max(0, Math.min(mapHeight - 1, ySpawn))
        flake.y = ySpawn

        flake.vx = randint(-20, 20)
        flake.vy = randint(vyMin, vyMax)
        flake.ay = ay

        flake.setFlag(SpriteFlag.GhostThroughWalls, false)
        flake.setFlag(SpriteFlag.AutoDestroy, false)
        flake.lifespan = 4000
    }
}

// ---------- PRESENT AI (ported from the Easter Bunny AI) ----------

// Per-level config
const PRESENT_REACTION = [600, 400, 200, 100]   // ms between decisions
const PRESENT_SPEED = [55, 85, 115, 145]   // run speed
const PRESENT_GAP_JUMP = [15, 40, 70, 90]    // % chance to jump a gap

game.onUpdate(function () {
    if (!gameStarted || isLevelTransition || !present || !mySprite) return

    // Apply wall boundary every frame regardless of reaction timer
    const minX = 8
    const maxX = LEVEL_WIDTH * 16 - 8
    if (present.x < minX) {
        present.x = minX
        present.vx = Math.abs(present.vx)
    } else if (present.x > maxX) {
        present.x = maxX
        present.vx = -Math.abs(present.vx)
    }

    // Throttle decision-making to the per-level reaction delay
    const now = game.runtime()
    if (now - presentLastUpdate < PRESENT_REACTION[currentLevel]) return
    presentLastUpdate = now

    const dx = present.x - mySprite.x

    // Run away from the player
    let dir = dx >= 0 ? 1 : -1

    // Level 4: random fake-out reversal
    if (currentLevel == 3 && Math.percentChance(15)) {
        dir *= -1
    }

    const colHere = Math.idiv(present.x, 16)
    const rowHere = Math.idiv(present.y, 16)

    if (present.isHittingTile(CollisionDirection.Bottom)) {
        let aheadCol = colHere + dir

        if (aheadCol < 1 || aheadCol > LEVEL_WIDTH - 2) {
            dir *= -1
        } else {
            let belowAheadRow = rowHere + 1
            if (belowAheadRow > GROUND_ROW) belowAheadRow = GROUND_ROW

            const belowAhead = tiles.getTileLocation(aheadCol, belowAheadRow)
            const groundAhead = tiles.tileAtLocationIsWall(belowAhead)

            if (!groundAhead) {
                // Gap ahead — jump or turn based on level
                if (Math.percentChance(PRESENT_GAP_JUMP[currentLevel])) {
                    present.vy = -220
                } else {
                    dir *= -1
                }
            } else {
                // Ground ahead — level 3+: panic jump when player is close
                if (currentLevel >= 2 && Math.abs(dx) < 48 && Math.percentChance(35)) {
                    present.vy = -220
                }
                // Level 4: also jump toward higher platforms when player is close
                if (currentLevel == 3 && Math.abs(dx) < 64 && Math.percentChance(25)) {
                    present.vy = -220
                }
            }
        }
    }

    const targetVx = dir * PRESENT_SPEED[currentLevel]
    present.vx += (targetVx - present.vx) * 0.35
})

// Present "never stop" safeguards — run every 100ms independently of reaction delay
game.onUpdateInterval(100, function () {
    if (!gameStarted || isLevelTransition || !present || !mySprite) return

    const speed = PRESENT_SPEED[currentLevel]

    // Safeguard 1: if vx has stalled below threshold, restore full speed
    if (Math.abs(present.vx) < 20) {
        const dir = present.x >= mySprite.x ? 1 : -1
        present.vx = dir * speed
    }

    // Safeguard 2: if present hasn't moved more than 2px, force reversal
    if (Math.abs(present.x - presentLastX) <= 2) {
        present.vx = -Math.sign(present.vx || 1) * speed
    }

    presentLastX = present.x
})

// ---------- PLAYER ANIMATION UPDATE ----------

game.onUpdate(function () {
    if (!mySprite || !gameStarted || isLevelTransition) return

    const speed = mySprite.vx
    const moving = Math.abs(speed) > 10
    const grounded = mySprite.isHittingTile(CollisionDirection.Bottom)

    let wantFacingLeft = facingLeft
    if (speed > 5) {
        wantFacingLeft = false
    } else if (speed < -5) {
        wantFacingLeft = true
    }

    const wantRun = moving && grounded
    const airborne = !grounded

    if (wantRun) {
        if (!isRunning || wantFacingLeft != facingLeft) {
            isRunning = true
            facingLeft = wantFacingLeft
            animation.runImageAnimation(
                mySprite,
                facingLeft ? playerRunLeft : playerRunRight,
                100,
                true
            )
        }
    } else if (airborne) {
        // hat swept back while in the air
        if (isRunning) {
            animation.stopAnimation(animation.AnimationTypes.All, mySprite)
            isRunning = false
        }
        facingLeft = wantFacingLeft
        mySprite.setImage(facingLeft ? playerRunLeft[1] : playerRunRight[1])
    } else {
        if (isRunning) {
            animation.stopAnimation(animation.AnimationTypes.All, mySprite)
            isRunning = false
        }
        facingLeft = wantFacingLeft
        mySprite.setImage(facingLeft ? playerIdleLeft : playerIdleRight)
    }
})

// ---------- RESET TO TITLE ----------

function resetToTitle() {
    gameStarted = false
    isLevelTransition = false   // fix: was left "true" after beating level 4

    info.stopCountdown()
    effects.blizzard.endScreenEffect()

    sprites.destroyAllSpritesOfKind(SpriteKind.Player)
    sprites.destroyAllSpritesOfKind(SpriteKind.Food)
    sprites.destroyAllSpritesOfKind(SpriteKind.Snow)
    sprites.destroyAllSpritesOfKind(SpriteKind.Present)
    sprites.destroyAllSpritesOfKind(SpriteKind.Hint)
    titleSignSprite = null
    huntHintSprite = null
    tiles.setCurrentTilemap(tilemap`titleScreen`)

    mySprite = null
    present = null
    candyCount = 0
    totalCandyCollected = 0
    levelCandyCollected = 0
    currentLevel = 0
    info.setScore(0)

    scene.cameraFollowSprite(null)
    scene.centerCameraAt(80, 60)

    titlePage = 0
    showTitleScreen()
}

// ---------- ART: CANDY CANE / PRESENT ----------

const candyCaneBig = img`
    .........................
    .......1112221...........
    ......111222111..........
    ......1112221111.........
    .....22112211122.........
    .....2221...1222.........
    .....2222...2222.........
    .....1122...2221.........
    .....1111...2211.........
    ......11....2111.........
    .........7771112777......
    ........777771277777.....
    ........77.777777.77.....
    ........777.7447.777.....
    .........7777777777......
    ..........77721777.......
    ........777721117777.....
    .......7777.1111.7777....
    .......277..1112..772....
    ........27..1122..72.....
    ............1222.........
    ............2222.........
    ............2221.........
    ............2211.........
    .........................
`
const candyCaneSmall = candyCaneBig

// Bow color for every candy cane (2 = red)
const CANDY_BOW_COLOR = 7

// Candy cane flavor variants: [stripeColor, bowColor]
// stripeColor replaces the red stripes (palette index 2)
// bowColor replaces the bow (palette index 7) — always red
// white (1) and the bow accent (4) always stay
// Classic red is listed twice so it shows up most often.
const CANDY_VARIANTS: number[][] = [
    [2, CANDY_BOW_COLOR],    // classic red stripe
    [2, CANDY_BOW_COLOR],    // classic (weighted)
    [7, CANDY_BOW_COLOR],    // spearmint green
    [8, CANDY_BOW_COLOR],    // blue raspberry
    [10, CANDY_BOW_COLOR],   // grape purple
]

function makeCandyImage(stripeColor: number, bowColor: number): Image {
    const out = candyCaneBig.clone()
    for (let x = 0; x < out.width; x++) {
        for (let y = 0; y < out.height; y++) {
            const c = out.getPixel(x, y)
            if (c == 2) out.setPixel(x, y, stripeColor)
            else if (c == 7) out.setPixel(x, y, bowColor)
        }
    }
    return out
}

const presentImg = img`
    ................................
    ................................
    ................................
    ................................
    ................................
    ........7777777777777777........
    ........7....777777....7........
    ........7....777777....7........
    ........777777.77.777777........
    .....2222222222772222222222.....
    .....ffffffffff77ffffffffff.....
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......f221122117711221122f......
    ......fffffffff77fffffffff......
    ................................
    ................................
    ................................
    ................................
`
const presentSmall = presentImg

// ---------- BOOT ----------

resetToTitle()

// single 500 ms interval for candy, tree lights, and snow
game.onUpdateInterval(500, function () {
    if (!gameStarted || isLevelTransition) return

    // spawn candy and retry present spawn if needed
    spawnCandy()
    maybeSpawnPresent()

    // blink tree lights
    treeLightsOn = !treeLightsOn
    if (treeLightsOn) {
        for (let loc of tiles.getTilesByType(assets.tile`Tree`)) {
            tiles.setTileAt(loc, assets.tile`Tree2`)
        }
    } else {
        for (let loc of tiles.getTilesByType(assets.tile`Tree2`)) {
            tiles.setTileAt(loc, assets.tile`Tree`)
        }
    }

    // snow gets heavier as the clock runs down (based on real elapsed time)
    const elapsedSec = (game.runtime() - levelStartTime) / 1000
    const frac = Math.max(0, 1 - elapsedSec / TOTAL_TIME)
    let baseFlakes = 0
    if (frac > 0.66) {
        baseFlakes = 14
    } else if (frac > 0.33) {
        baseFlakes = 28
    } else {
        baseFlakes = 56
    }

    // ...and heavier the more candy you grab
    const bonusFlakes = Math.min(30, Math.idiv(info.score(), 3))
    spawnSnowflakes(baseFlakes + bonusFlakes)
})