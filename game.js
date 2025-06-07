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
    
    // UI buttons
    dialogNext.addEventListener('click', nextDialogLine);
    
    document.getElementById('inventory-button').addEventListener('click', toggleInventory);
    document.getElementById('close-inventory').addEventListener('click', toggleInventory);
    
    document.getElementById('quest-log-button').addEventListener('click', toggleQuestLog);
    document.getElementById('close-quests').addEventListener('click', toggleQuestLog);
    
    document.getElementById('sound-button').addEventListener('click', toggleSound);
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
    
    // Add click event listener to NPC
    npcElement.addEventListener('click', () => {
        const npcData = gameState.npcs.find(n => n.id === npc.id);
        startDialog(npcData);
    });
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
    
    // Add click event listener to item
    itemElement.addEventListener('click', () => {
        pickupItem(item.id);
    });
}

// Initialize Game
function initGame() {
    // Set up welcome screen first
    setupWelcomeScreen();
    
    // The rest of the initialization happens after the user clicks Start Game
}

// Set up welcome screen
function setupWelcomeScreen() {
    const startButton = document.getElementById('start-game');
    startButton.addEventListener('click', startGame);
}

// Start the game after welcome screen
function startGame() {
    // Hide welcome screen
    const welcomeScreen = document.getElementById('welcome-screen');
    welcomeScreen.style.display = 'none';
    
    // Render tileset background
    renderTileset();
    
    // Set up event listeners
    setupEventListeners();
    
    // Start game loop
    gameLoop();
    
    // Update UI
    updateUI();
    
    // Set initial timestamp for item spawning
    gameState.lastItemSpawn = Date.now();
    
    // Play background music
    playBackgroundMusic();
}