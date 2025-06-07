// Game State
const gameState = {
    player: {
        x: 400,
        y: 300,
        speed: 3,
        health: 100,
        maxHealth: 100,
        experience: 0,
        experienceToNextLevel: 100,
        level: 1,
        inventory: []
    },
    npcs: [
        { id: 'npc1', x: 200, y: 200, name: 'Village Elder', dialog: ['Welcome to Stick Village!', 'I have a quest for you.', 'Collect 3 red potions and bring them to me.'] },
        { id: 'npc2', x: 500, y: 400, name: 'Merchant', dialog: ['Hello traveler!', 'I have many goods to sell.', 'Come back when you have more coins.'] }
    ],
    items: [
        { id: 'potion1', x: 300, y: 150, type: 'potion', name: 'Health Potion', effect: 'health', value: 20 },
        { id: 'potion2', x: 600, y: 300, type: 'potion', name: 'Health Potion', effect: 'health', value: 20 }
    ],
    quests: [
        {
            id: 'quest1',
            title: 'Potion Collection',
            description: 'Collect 3 health potions for the Village Elder.',
            requiredItems: { potion: 3 },
            completed: false,
            reward: { experience: 50 }
        }
    ],
    activeQuest: null,
    activeDialog: null,
    currentDialogIndex: 0,
    keysPressed: {},
    showInventory: false,
    showQuestLog: false,
    soundEnabled: true,
    tileSize: 64,
    worldWidth: 800,
    worldHeight: 600
};

// Sound effects
const sounds = {
    backgroundMusic: new Audio('background-music.wav'),
    pickup: new Audio('pickup.wav')
};

// Set up sounds
sounds.backgroundMusic.loop = true;
sounds.backgroundMusic.volume = 0.5;

// Game Elements
const gameWorld = document.getElementById('game-world');
const dialogBox = document.getElementById('dialog-box');
const dialogText = document.getElementById('dialog-text');
const dialogNext = document.getElementById('dialog-next');
const healthFill = document.getElementById('health-fill');
const expFill = document.getElementById('exp-fill');
const levelDisplay = document.getElementById('level');
const inventoryPanel = document.getElementById('inventory-panel');
const inventoryItems = document.getElementById('inventory-items');
const questPanel = document.getElementById('quest-panel');
const questList = document.getElementById('quest-list');

// Initialize Game
function initGame() {
    // Render tilemap background
    renderTilemap();

    // Create player
    createPlayer();

    // Create NPCs
    gameState.npcs.forEach(createNPC);

    // Create items
    gameState.items.forEach(createItem);

    // Set up event listeners
    setupEventListeners();

    // Start game loop
    gameLoop();

    // Update UI
    updateUI();

    // Play background music
    playBackgroundMusic();
}

// Render tilemap background
function renderTilemap() {
    const canvas = document.createElement('canvas');
    canvas.width = gameState.worldWidth;
    canvas.height = gameState.worldHeight;
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.zIndex = '1';

    const ctx = canvas.getContext('2d');

    // Load tileset image
    const tileset = new Image();
    tileset.onload = () => {
        // Create a simple grass/dirt pattern
        const tilesX = Math.ceil(gameState.worldWidth / gameState.tileSize);
        const tilesY = Math.ceil(gameState.worldHeight / gameState.tileSize);

        for (let y = 0; y < tilesY; y++) {
            for (let x = 0; x < tilesX; x++) {
                // Use grass tile (assuming it's at 0,0 in tileset)
                ctx.drawImage(
                    tileset,
                    0, 0, gameState.tileSize, gameState.tileSize, // Source
                    x * gameState.tileSize, y * gameState.tileSize,
                    gameState.tileSize, gameState.tileSize // Destination
                );
            }
        }
    };
    tileset.src = 'tileset.png';

    gameWorld.appendChild(canvas);
}

// Create player character
function createPlayer() {
    const playerElement = document.createElement('div');
    playerElement.id = 'player';
    playerElement.className = 'character';
    playerElement.style.width = '40px';
    playerElement.style.height = '60px';
    playerElement.style.backgroundImage = 'url("player.png")';
    playerElement.style.backgroundSize = 'contain';
    playerElement.style.backgroundRepeat = 'no-repeat';
    playerElement.style.left = `${gameState.player.x}px`;
    playerElement.style.top = `${gameState.player.y}px`;
    playerElement.style.zIndex = '5';
    gameWorld.appendChild(playerElement);
}

// Create NPC
function createNPC(npc) {
    const npcElement = document.createElement('div');
    npcElement.id = npc.id;
    npcElement.className = 'npc';
    npcElement.style.width = '40px';
    npcElement.style.height = '60px';
    npcElement.style.backgroundImage = 'url("npc.png")';
    npcElement.style.backgroundSize = 'contain';
    npcElement.style.backgroundRepeat = 'no-repeat';
    npcElement.style.left = `${npc.x}px`;
    npcElement.style.top = `${npc.y}px`;
    npcElement.style.zIndex = '4';
    npcElement.dataset.npcId = npc.id;
    gameWorld.appendChild(npcElement);
}

// Create item
function createItem(item) {
    const itemElement = document.createElement('div');
    itemElement.id = item.id;
    itemElement.className = 'item';
    itemElement.style.width = '30px';
    itemElement.style.height = '30px';
    itemElement.style.backgroundImage = 'url("potion.png")';
    itemElement.style.backgroundSize = 'contain';
    itemElement.style.backgroundRepeat = 'no-repeat';
    itemElement.style.left = `${item.x}px`;
    itemElement.style.top = `${item.y}px`;
    itemElement.style.zIndex = '3';
    itemElement.dataset.itemId = item.id;
    gameWorld.appendChild(itemElement);
}

// Set up event listeners
function setupEventListeners() {
    // Keyboard controls
    window.addEventListener('keydown', (e) => {
        gameState.keysPressed[e.key] = true;

        // Dialog navigation
        if (e.key === 'Enter' && gameState.activeDialog) {
            nextDialogLine();
        }

        // Mute/unmute with 'M' key
        if (e.key === 'm' || e.key === 'M') {
            toggleSound();
        }
    });

    window.addEventListener('keyup', (e) => {
        gameState.keysPressed[e.key] = false;
    });

    // NPC interaction
    document.querySelectorAll('.npc').forEach(npc => {
        npc.addEventListener('click', () => {
            const npcId = npc.dataset.npcId;
            const npcData = gameState.npcs.find(n => n.id === npcId);
            startDialog(npcData);
        });
    });

    // Item pickup
    document.querySelectorAll('.item').forEach(item => {
        item.addEventListener('click', () => {
            const itemId = item.dataset.itemId;
            pickupItem(itemId);
        });
    });

    // UI buttons
    document.getElementById('inventory-button').addEventListener('click', () => {
        document.getElementById('inventory-panel').classList.toggle('hidden');
        document.getElementById('quest-panel').classList.add('hidden');
    });

    document.getElementById('close-inventory').addEventListener('click', () => {
        document.getElementById('inventory-panel').classList.add('hidden');
    });

    document.getElementById('quest-log-button').addEventListener('click', () => {
        document.getElementById('quest-panel').classList.toggle('hidden');
        document.getElementById('inventory-panel').classList.add('hidden');
    });

    document.getElementById('close-quests').addEventListener('click', () => {
        document.getElementById('quest-panel').classList.add('hidden');
    });

    document.getElementById('sound-button').addEventListener('click', () => {
        toggleSound();
    });

    dialogNext.addEventListener('click', nextDialogLine);
}

// Game loop
function gameLoop() {
    updatePlayerPosition();
    checkCollisions();
    requestAnimationFrame(gameLoop);
}

// Update player position based on key presses
function updatePlayerPosition() {
    const player = document.getElementById('player');

    if (gameState.activeDialog) return; // Don't move during dialog

    if (gameState.keysPressed['ArrowUp'] || gameState.keysPressed['w']) {
        gameState.player.y -= gameState.player.speed;
    }
    if (gameState.keysPressed['ArrowDown'] || gameState.keysPressed['s']) {
        gameState.player.y += gameState.player.speed;
    }
    if (gameState.keysPressed['ArrowLeft'] || gameState.keysPressed['a']) {
        gameState.player.x -= gameState.player.speed;
    }
    if (gameState.keysPressed['ArrowRight'] || gameState.keysPressed['d']) {
        gameState.player.x += gameState.player.speed;
    }

    // Keep player within bounds
    gameState.player.x = Math.max(20, Math.min(gameState.player.x, 760));
    gameState.player.y = Math.max(30, Math.min(gameState.player.y, 540));

    // Update player position
    player.style.left = `${gameState.player.x}px`;
    player.style.top = `${gameState.player.y}px`;
}

// Check for collisions with NPCs and items
function checkCollisions() {
    const playerRect = {
        x: gameState.player.x,
        y: gameState.player.y,
        width: 40,
        height: 60
    };

    // Check for item pickup (proximity-based pickup)
    gameState.items.forEach(item => {
        const itemRect = {
            x: item.x,
            y: item.y,
            width: 30,
            height: 30
        };

        if (isColliding(playerRect, itemRect) &&
            (gameState.keysPressed['e'] || gameState.keysPressed['E'])) {
            pickupItem(item.id);
        }
    });
}

// Helper function to check collision between two rects
function isColliding(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y;
}

// Start dialog with an NPC
function startDialog(npc) {
    gameState.activeDialog = npc;
    gameState.currentDialogIndex = 0;
    showDialog(npc.dialog[0]);
}

// Show dialog message
function showDialog(message) {
    dialogText.textContent = message;
    dialogBox.classList.remove('hidden');
}

// Move to next dialog line or end dialog
function nextDialogLine() {
    const npc = gameState.activeDialog;
    gameState.currentDialogIndex++;

    if (gameState.currentDialogIndex < npc.dialog.length) {
        showDialog(npc.dialog[gameState.currentDialogIndex]);
    } else {
        // Dialog finished
        dialogBox.classList.add('hidden');
        gameState.activeDialog = null;
        gameState.currentDialogIndex = 0;

        // Check if this NPC gives a quest
        if (npc.id === 'npc1' && !gameState.quests[0].completed) {
            gameState.activeQuest = gameState.quests[0];
            updateQuestLog();
        }
    }
}

// Pick up an item
function pickupItem(itemId) {
    const itemIndex = gameState.items.findIndex(item => item.id === itemId);
    if (itemIndex === -1) return;

    const item = gameState.items[itemIndex];

    // Play pickup sound
    if (gameState.soundEnabled) {
        sounds.pickup.currentTime = 0;
        sounds.pickup.play().catch(error => {
            console.log('Audio playback prevented by browser:', error);
        });
    }

    // Add to inventory
    gameState.player.inventory.push(item);

    // Remove from world
    gameState.items.splice(itemIndex, 1);
    const itemElement = document.getElementById(itemId);
    if (itemElement) {
        itemElement.remove();
    }

    // Update UI
    updateInventory();
    checkQuestProgress();
}

// Update inventory display
function updateInventory() {
    inventoryItems.innerHTML = '';

    if (gameState.player.inventory.length === 0) {
        inventoryItems.innerHTML = '<p>Your inventory is empty.</p>';
        return;
    }

    // Group items by type and count
    const itemCounts = {};

    gameState.player.inventory.forEach(item => {
        if (!itemCounts[item.type]) {
            itemCounts[item.type] = {
                name: item.name,
                count: 0,
                effect: item.effect,
                value: item.value
            };
        }
        itemCounts[item.type].count++;
    });

    // Create inventory items
    for (const [type, itemInfo] of Object.entries(itemCounts)) {
        const itemElement = document.createElement('div');
        itemElement.className = 'inventory-item';
        itemElement.innerHTML = `
            <div class="item-icon" style="background-image: url('${type}.png');"></div>
            <div class="item-info">
                <span>${itemInfo.name} x${itemInfo.count}</span>
                <span class="item-effect">+${itemInfo.value} ${itemInfo.effect}</span>
            </div>
            <button class="use-item" data-type="${type}">Use</button>
        `;
        inventoryItems.appendChild(itemElement);
    }

    // Add event listeners to use buttons
    document.querySelectorAll('.use-item').forEach(button => {
        button.addEventListener('click', () => {
            useItem(button.dataset.type);
        });
    });
}

// Use an item from inventory
function useItem(itemType) {
    const itemIndex = gameState.player.inventory.findIndex(item => item.type === itemType);
    if (itemIndex === -1) return;

    const item = gameState.player.inventory[itemIndex];

    // Apply item effect
    if (item.effect === 'health') {
        gameState.player.health = Math.min(gameState.player.health + item.value, gameState.player.maxHealth);
    }

    // Remove from inventory
    gameState.player.inventory.splice(itemIndex, 1);

    // Update UI
    updateInventory();
    updateUI();
}

// Check quest progress
function checkQuestProgress() {
    if (!gameState.activeQuest) return;

    const quest = gameState.activeQuest;

    // Count required items in inventory
    const potionCount = gameState.player.inventory.filter(item => item.type === 'potion').length;

    if (potionCount >= quest.requiredItems.potion) {
        completeQuest(quest.id);
    }
}

// Complete a quest
function completeQuest(questId) {
    const quest = gameState.quests.find(q => q.id === questId);
    if (!quest || quest.completed) return;

    // Mark as completed
    quest.completed = true;
    gameState.activeQuest = null;

    // Remove required items
    for (let i = 0; i < quest.requiredItems.potion; i++) {
        const potionIndex = gameState.player.inventory.findIndex(item => item.type === 'potion');
        if (potionIndex !== -1) {
            gameState.player.inventory.splice(potionIndex, 1);
        }
    }

    // Apply rewards
    if (quest.reward.experience) {
        addExperience(quest.reward.experience);
    }

    // Update UI
    updateInventory();
    updateQuestLog();
    updateUI();

    // Show completion message
    showDialog(`Quest completed: ${quest.title}! You earned ${quest.reward.experience} XP.`);
    setTimeout(() => {
        dialogBox.classList.add('hidden');
    }, 3000);
}

// Add experience to player
function addExperience(amount) {
    gameState.player.experience += amount;

    // Level up if enough XP
    if (gameState.player.experience >= gameState.player.experienceToNextLevel) {
        gameState.player.level++;
        gameState.player.experience -= gameState.player.experienceToNextLevel;
        gameState.player.experienceToNextLevel = Math.floor(gameState.player.experienceToNextLevel * 1.5);
        gameState.player.maxHealth += 20;
        gameState.player.health = gameState.player.maxHealth;

        showDialog(`Level up! You are now level ${gameState.player.level}!`);
        setTimeout(() => {
            dialogBox.classList.add('hidden');
        }, 3000);
    }
}

// Update quest log display
function updateQuestLog() {
    questList.innerHTML = '';

    if (gameState.quests.filter(q => !q.completed).length === 0) {
        questList.innerHTML = '<p>No active quests.</p>';
        return;
    }

    gameState.quests.forEach(quest => {
        if (!quest.completed) {
            const questElement = document.createElement('div');
            questElement.className = 'quest-item';

            // Count required items in inventory
            const potionCount = gameState.player.inventory.filter(item => item.type === 'potion').length;
            const progress = Math.min(potionCount, quest.requiredItems.potion);

            questElement.innerHTML = `
                <h3>${quest.title}</h3>
                <p>${quest.description}</p>
                <div class="quest-progress">
                    <span>Progress: ${progress}/${quest.requiredItems.potion}</span>
                </div>
                <div class="quest-reward">
                    <span>Reward: ${quest.reward.experience} XP</span>
                </div>
            `;
            questList.appendChild(questElement);
        }
    });
}

// Update UI elements
function updateUI() {
    updateHealthDisplay(gameState.player.health, gameState.player.maxHealth);
    updateExpDisplay(gameState.player.experience, gameState.player.experienceToNextLevel);
    updateLevelDisplay(gameState.player.level);
}

// Update health display
function updateHealthDisplay(currentHealth, maxHealth) {
    const percentage = (currentHealth / maxHealth) * 100;
    document.getElementById('health-fill').style.width = `${percentage}%`;
}

// Update experience display
function updateExpDisplay(currentExp, expToNextLevel) {
    const percentage = (currentExp / expToNextLevel) * 100;
    document.getElementById('exp-fill').style.width = `${percentage}%`;
}

// Update level display
function updateLevelDisplay(level) {
    document.getElementById('level').textContent = `Lvl ${level}`;
}

// Play background music
function playBackgroundMusic() {
    if (gameState.soundEnabled) {
        sounds.backgroundMusic.play().catch(error => {
            console.log('Audio playback prevented by browser:', error);
        });
    }
}

// Toggle sound on/off
function toggleSound() {
    const soundButton = document.getElementById('sound-button');
    if (soundButton.textContent === 'Sound: On') {
        soundButton.textContent = 'Sound: Off';
        sounds.backgroundMusic.pause();
        gameState.soundEnabled = false;
    } else {
        soundButton.textContent = 'Sound: On';
        sounds.backgroundMusic.play().catch(error => {
            console.log('Audio playback prevented by browser:', error);
        });
        gameState.soundEnabled = true;
    }
}

// Initialize the game when the page loads
window.addEventListener('load', initGame);