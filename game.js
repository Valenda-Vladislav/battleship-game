// Класс для игры Морской бой
class BattleshipGame {
    constructor() {
        this.currentPlayer = 1;
        this.gameState = 'name-input'; // name-input, setup, dice, battle, victory
        this.players = {
            1: { name: 'Игрок 1', score: 0, board: null, ships: [] },
            2: { name: 'Игрок 2', score: 0, board: null, ships: [] }
        };
        this.setupPlayer = 1;
        this.draggedShip = null;
        this.shipOrientation = 'horizontal';
        this.diceResults = { 1: 0, 2: 0 };
        this.totalShots = 0;
        this.hitShots = 0;
        this.soundEnabled = true;
        this.shipCounts = { 1: 0, 2: 0, 3: 0, 4: 0 }; // Счетчик размещенных кораблей
        
        this.initializeGame();
        this.initializeAudio();
    }

    initializeGame() {
        this.bindEvents();
        this.showScreen('name-input');
    }

    bindEvents() {
        // Ввод имен
        document.getElementById('start-game-btn').addEventListener('click', () => this.startGame());
        
        // Расстановка кораблей
        document.getElementById('rotate-btn').addEventListener('click', () => this.rotateShip());
        document.getElementById('ready-btn').addEventListener('click', () => this.readySetup());
        
        // Кубик
        document.getElementById('roll-dice-btn').addEventListener('click', () => this.rollDice());
        document.getElementById('start-battle-btn').addEventListener('click', () => this.startBattle());
        
        // Битва
        document.getElementById('surrender-btn').addEventListener('click', () => this.surrender());
        
        // Победа
        document.getElementById('new-game-btn').addEventListener('click', () => this.newGame());
        
        // Звук
        document.getElementById('sound-toggle').addEventListener('click', () => this.toggleSound());
        
        // Модальное окно
        document.getElementById('close-error-btn').addEventListener('click', () => this.closeError());
        
        // Обработка клавиш
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }

    startGame() {
        const player1Name = document.getElementById('player1-input').value.trim();
        const player2Name = document.getElementById('player2-input').value.trim();
        
        if (!player1Name || !player2Name) {
            this.showError('Пожалуйста, введите имена обоих игроков');
            return;
        }
        
        this.players[1].name = player1Name;
        this.players[2].name = player2Name;
        
        document.getElementById('player1-name').textContent = player1Name;
        document.getElementById('player2-name').textContent = player2Name;
        
        this.startSetup();
    }

    startSetup() {
        this.gameState = 'setup';
        this.setupPlayer = 1;
        this.showScreen('setup');
        this.initializeSetup();
    }

    initializeSetup() {
        const board = document.getElementById('setup-board');
        board.innerHTML = '';
        this.createBoard(board, true);
        
        this.players[this.setupPlayer].board = this.createEmptyBoard();
        this.players[this.setupPlayer].ships = [];
        this.shipCounts = { 1: 0, 2: 0, 3: 0, 4: 0 }; // Сброс счетчика
        this.selectedShip = null; // Сброс выбранного корабля
        
        // Убираем выделение с кораблей
        document.querySelectorAll('.ship-item.selected').forEach(item => {
            item.classList.remove('selected');
        });
        
        this.updateSetupTitle();
        this.updateShipsList();
        this.initializeDragAndDrop();
    }

    createBoard(container, isSetup = false) {
        // Создаем координаты
        const letters = ['', 'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З', 'И', 'К'];
        const numbers = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
        
        // Создаем пустую ячейку в левом верхнем углу
        const emptyCell = document.createElement('div');
        emptyCell.className = 'cell coordinate';
        container.appendChild(emptyCell);
        
        // Создаем буквы сверху
        for (let i = 1; i <= 10; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell coordinate';
            cell.textContent = letters[i];
            container.appendChild(cell);
        }
        
        // Создаем строки с номерами и игровыми ячейками
        for (let row = 1; row <= 10; row++) {
            // Номер строки
            const numberCell = document.createElement('div');
            numberCell.className = 'cell coordinate';
            numberCell.textContent = numbers[row];
            container.appendChild(numberCell);
            
            // Игровые ячейки
            for (let col = 1; col <= 10; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                if (!isSetup) {
                    cell.addEventListener('click', (e) => this.handleBattleCellClick(e));
                }
                
                container.appendChild(cell);
            }
        }
    }

    createEmptyBoard() {
        const board = [];
        for (let row = 0; row < 10; row++) {
            board[row] = [];
            for (let col = 0; col < 10; col++) {
                board[row][col] = { ship: null, hit: false, miss: false };
            }
        }
        return board;
    }

    updateSetupTitle() {
        const title = document.getElementById('setup-title');
        title.textContent = `Расстановка кораблей - ${this.players[this.setupPlayer].name}`;
    }

    updateShipsList() {
        const shipsGrid = document.getElementById('ships-grid');
        const shipContainers = shipsGrid.querySelectorAll('.ship-container');
        
        // Счетчики для каждого размера
        const usedCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        
        shipContainers.forEach(container => {
            const size = parseInt(container.dataset.size);
            const count = parseInt(container.dataset.count);
            
            if (usedCounts[size] >= count) {
                container.classList.add('used');
                container.querySelector('.ship-item').draggable = false;
            } else {
                container.classList.remove('used');
                container.querySelector('.ship-item').draggable = true;
                usedCounts[size]++;
            }
            
            // Обновляем подписи
            const label = container.querySelector('.ship-label');
            const remaining = count - this.shipCounts[size];
            if (size === 1) {
                label.textContent = `1-палубные (${remaining}/${count})`;
            } else if (size === 2) {
                label.textContent = `2-палубные (${remaining}/${count})`;
            } else if (size === 3) {
                label.textContent = `3-палубные (${remaining}/${count})`;
            } else if (size === 4) {
                label.textContent = `4-палубный (${remaining}/${count})`;
            }
        });
    }

    initializeDragAndDrop() {
        // Удаляем старые обработчики
        const shipItems = document.querySelectorAll('.ship-item');
        const gameBoard = document.getElementById('setup-board');
        
        shipItems.forEach(item => {
            item.removeEventListener('click', this.handleShipClick);
            item.addEventListener('click', (e) => this.handleShipClick(e));
        });
        
        gameBoard.removeEventListener('click', this.handleBoardClick);
        gameBoard.addEventListener('click', (e) => this.handleBoardClick(e));
    }

    handleShipClick(e) {
        const shipItem = e.target.closest('.ship-item');
        const container = e.target.closest('.ship-container');
        
        if (container.classList.contains('used')) {
            return;
        }
        
        // Убираем выделение с других кораблей
        document.querySelectorAll('.ship-item.selected').forEach(item => {
            item.classList.remove('selected');
        });
        
        // Выделяем выбранный корабль
        shipItem.classList.add('selected');
        
        this.selectedShip = {
            size: parseInt(container.dataset.size),
            element: shipItem,
            container: container
        };
        
        this.showMessage(`Выбран ${this.selectedShip.size}-палубный корабль. Кликните на поле для размещения.`);
    }

    handleBoardClick(e) {
        if (!this.selectedShip) return;
        
        const cell = e.target;
        if (!cell.classList.contains('cell') || cell.classList.contains('coordinate')) {
            return;
        }
        
        // Проверяем, можно ли разместить корабль данного размера
        const maxCount = parseInt(this.selectedShip.container.dataset.count);
        const currentCount = this.shipCounts[this.selectedShip.size];
        
        if (currentCount >= maxCount) {
            this.showError(`Максимальное количество ${this.selectedShip.size}-палубных кораблей: ${maxCount}`);
            return;
        }
        
        const row = parseInt(cell.dataset.row) - 1;
        const col = parseInt(cell.dataset.col) - 1;
        
        if (this.canPlaceShip(row, col, this.selectedShip.size, this.shipOrientation)) {
            this.placeShip(row, col, this.selectedShip.size, this.shipOrientation);
            this.shipCounts[this.selectedShip.size]++;
            this.updateShipsList();
            this.updateReadyButton();
            
            // Убираем выделение
            this.selectedShip.element.classList.remove('selected');
            this.selectedShip = null;
            
            this.showMessage('Корабль размещен!');
        } else {
            this.showError('Корабль не может быть размещен здесь. Проверьте правила размещения.');
            this.highlightInvalidShip(row, col, this.selectedShip.size, this.shipOrientation);
        }
    }


    rotateShip() {
        this.shipOrientation = this.shipOrientation === 'horizontal' ? 'vertical' : 'horizontal';
        
        // Обновляем ориентацию кораблей в сетке
        document.querySelectorAll('.ship-item').forEach(shipItem => {
            if (this.shipOrientation === 'vertical') {
                shipItem.style.flexDirection = 'column';
            } else {
                shipItem.style.flexDirection = 'row';
            }
        });
    }


    canPlaceShip(row, col, size, orientation) {
        const board = this.players[this.setupPlayer].board;
        
        // Проверяем границы
        if (orientation === 'horizontal') {
            if (col + size > 10) return false;
        } else {
            if (row + size > 10) return false;
        }
        
        // Проверяем занятость ячеек и соседних ячеек
        for (let i = 0; i < size; i++) {
            let checkRow = row;
            let checkCol = col;
            
            if (orientation === 'horizontal') {
                checkCol = col + i;
            } else {
                checkRow = row + i;
            }
            
            // Проверяем саму ячейку
            if (board[checkRow][checkCol].ship) return false;
            
            // Проверяем соседние ячейки (включая диагонали)
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const newRow = checkRow + dr;
                    const newCol = checkCol + dc;
                    
                    if (newRow >= 0 && newRow < 10 && newCol >= 0 && newCol < 10) {
                        if (board[newRow][newCol].ship) return false;
                    }
                }
            }
        }
        
        return true;
    }

    placeShip(row, col, size, orientation) {
        const board = this.players[this.setupPlayer].board;
        const ship = {
            id: Date.now(),
            size: size,
            orientation: orientation,
            cells: [],
            hits: 0
        };
        
        for (let i = 0; i < size; i++) {
            let shipRow = row;
            let shipCol = col;
            
            if (orientation === 'horizontal') {
                shipCol = col + i;
            } else {
                shipRow = row + i;
            }
            
            board[shipRow][shipCol].ship = ship;
            ship.cells.push({ row: shipRow, col: shipCol });
            
            // Обновляем визуальное отображение
            const cellElement = document.querySelector(`[data-row="${shipRow + 1}"][data-col="${shipCol + 1}"]`);
            cellElement.classList.add('ship');
        }
        
        this.players[this.setupPlayer].ships.push(ship);
        
        // Воспроизводим звук размещения корабля
        this.playSound('place');
    }

    highlightInvalidShip(row, col, size, orientation) {
        // Подсвечиваем невалидные ячейки красным
        for (let i = 0; i < size; i++) {
            let checkRow = row;
            let checkCol = col;
            
            if (orientation === 'horizontal') {
                checkCol = col + i;
            } else {
                checkRow = row + i;
            }
            
            if (checkRow >= 0 && checkRow < 10 && checkCol >= 0 && checkCol < 10) {
                const cellElement = document.querySelector(`[data-row="${checkRow + 1}"][data-col="${checkCol + 1}"]`);
                if (cellElement) {
                    cellElement.classList.add('invalid');
                    setTimeout(() => {
                        cellElement.classList.remove('invalid');
                    }, 1000);
                }
            }
        }
    }

    updateReadyButton() {
        const readyBtn = document.getElementById('ready-btn');
        const totalShips = this.players[this.setupPlayer].ships.length;
        const requiredShips = 10; // 1+2+3+4 = 10 кораблей
        
        readyBtn.disabled = totalShips < requiredShips;
        
        if (totalShips === requiredShips) {
            readyBtn.textContent = 'Готов!';
            readyBtn.classList.add('btn-success');
        } else {
            readyBtn.textContent = `Готов (${totalShips}/${requiredShips})`;
            readyBtn.classList.remove('btn-success');
        }
    }

    readySetup() {
        if (this.players[this.setupPlayer].ships.length < 10) {
            this.showError('Не все корабли расставлены!');
            return;
        }
        
        if (this.setupPlayer === 1) {
            this.setupPlayer = 2;
            this.initializeSetup();
        } else {
            this.startDiceRoll();
        }
    }

    startDiceRoll() {
        this.gameState = 'dice';
        this.showScreen('dice');
        this.diceResults = { 1: 0, 2: 0 };
        this.currentDicePlayer = 1;
        this.updateDiceUI();
    }

    updateDiceUI() {
        const currentPlayer = document.getElementById('current-dice-player');
        const dice = document.getElementById('dice');
        const rollBtn = document.getElementById('roll-dice-btn');
        
        if (this.currentDicePlayer <= 2) {
            currentPlayer.textContent = `${this.players[this.currentDicePlayer].name} бросает кубик`;
            dice.querySelector('.dice-face').textContent = '?';
            rollBtn.style.display = 'block';
            rollBtn.disabled = false;
        } else {
            this.showDiceResults();
        }
    }

    rollDice() {
        const dice = document.getElementById('dice');
        const rollBtn = document.getElementById('roll-dice-btn');
        
        dice.classList.add('rolling');
        rollBtn.disabled = true;
        
        setTimeout(() => {
            const result = Math.floor(Math.random() * 6) + 1;
            this.diceResults[this.currentDicePlayer] = result;
            
            dice.querySelector('.dice-face').textContent = result;
            dice.classList.remove('rolling');
            
            // Воспроизводим звук кубика
            this.playSound('dice');
            
            // Показываем результат на 2 секунды
            setTimeout(() => {
                this.currentDicePlayer++;
                this.updateDiceUI();
            }, 2000);
        }, 1000);
    }

    showDiceResults() {
        const results = document.getElementById('dice-results');
        const startBtn = document.getElementById('start-battle-btn');
        const rollBtn = document.getElementById('roll-dice-btn');
        
        document.getElementById('player1-dice-result').textContent = this.diceResults[1];
        document.getElementById('player1-dice-name').textContent = this.players[1].name;
        document.getElementById('player2-dice-result').textContent = this.diceResults[2];
        document.getElementById('player2-dice-name').textContent = this.players[2].name;
        
        results.style.display = 'flex';
        startBtn.style.display = 'block';
        rollBtn.style.display = 'none';
        
        // Определяем первого игрока
        this.currentPlayer = this.diceResults[1] > this.diceResults[2] ? 1 : 2;
        
        // Обновляем UI для следующего экрана
        this.updateBattleUI();
    }

    startBattle() {
        this.gameState = 'battle';
        this.showScreen('battle');
        this.initializeBattle();
    }

    initializeBattle() {
        // Создаем поле для первого игрока (его выстрелы)
        const player1Board = document.getElementById('player1-battle-board');
        player1Board.innerHTML = '';
        this.createBoard(player1Board, false);
        
        // Создаем поле для второго игрока (выстрелы противника)
        const player2Board = document.getElementById('player2-battle-board');
        player2Board.innerHTML = '';
        this.createBoard(player2Board, false);
        
        this.updateBattleUI();
    }

    updateBattleUI() {
        const currentTurn = document.getElementById('current-turn');
        const currentPlayerName = document.getElementById('current-player-name');
        const opponentPlayerName = document.getElementById('opponent-player-name');
        
        currentTurn.textContent = `Ход: ${this.players[this.currentPlayer].name}`;
        currentPlayerName.textContent = this.players[this.currentPlayer].name;
        opponentPlayerName.textContent = this.players[this.currentPlayer === 1 ? 2 : 1].name;
        
        // Выделяем активное поле
        const player1Area = document.querySelector('.player-battle-area:first-child');
        const player2Area = document.querySelector('.player-battle-area:last-child');
        
        if (this.currentPlayer === 1) {
            player1Area.classList.add('active');
            player1Area.classList.remove('inactive');
            player2Area.classList.add('inactive');
            player2Area.classList.remove('active');
        } else {
            player2Area.classList.add('active');
            player2Area.classList.remove('inactive');
            player1Area.classList.add('inactive');
            player1Area.classList.remove('active');
        }
    }

    handleBattleCellClick(event) {
        const cell = event.target;
        const row = parseInt(cell.dataset.row) - 1;
        const col = parseInt(cell.dataset.col) - 1;
        
        // Определяем, на каком поле был клик
        const isPlayer1Board = cell.closest('#player1-battle-board');
        const isPlayer2Board = cell.closest('#player2-battle-board');
        
        if (!isPlayer1Board && !isPlayer2Board) return;
        
        // Проверяем, что клик по полю текущего игрока
        if (this.currentPlayer === 1 && !isPlayer1Board) return;
        if (this.currentPlayer === 2 && !isPlayer2Board) return;
        
        if (cell.classList.contains('hit') || cell.classList.contains('miss')) {
            return; // Уже стреляли в эту ячейку
        }
        
        this.totalShots++;
        const targetPlayer = this.currentPlayer === 1 ? 2 : 1;
        const targetBoard = this.players[targetPlayer].board;
        
        if (targetBoard[row][col].ship) {
            // Попадание
            this.hitShots++;
            cell.classList.add('hit');
            cell.textContent = '✕';
            targetBoard[row][col].hit = true;
            
            const ship = targetBoard[row][col].ship;
            ship.hits++;
            
            if (ship.hits === ship.size) {
                // Корабль потоплен
                this.sinkShip(ship, targetPlayer);
                this.showMessage(`Убил(а)! ${this.players[targetPlayer].name} потерял корабль!`);
                this.playSound('sink');
            } else {
                this.showMessage('Попал(а)!');
                this.playSound('hit');
            }
            
            // Проверяем победу
            if (this.checkVictory(targetPlayer)) {
                this.endGame(this.currentPlayer);
                return;
            }
        } else {
            // Промах
            cell.classList.add('miss');
            cell.textContent = '•';
            targetBoard[row][col].miss = true;
            this.showMessage('Мимо!');
            this.playSound('miss');
            this.switchPlayer();
        }
    }

    sinkShip(ship, player) {
        ship.cells.forEach(cell => {
            // Обновляем на поле текущего игрока (его выстрелы)
            const currentPlayerBoard = this.currentPlayer === 1 ? 
                document.getElementById('player1-battle-board') : 
                document.getElementById('player2-battle-board');
            
            const cellElement = currentPlayerBoard.querySelector(`[data-row="${cell.row + 1}"][data-col="${cell.col + 1}"]`);
            if (cellElement) {
                cellElement.classList.add('sunk');
                cellElement.textContent = '✕'; // Показываем попадание
            }
        });
    }

    checkVictory(player) {
        return this.players[player].ships.every(ship => ship.hits === ship.size);
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
        this.updateBattleUI();
    }


    endGame(winner) {
        this.gameState = 'victory';
        this.players[winner].score++;
        
        const accuracy = this.totalShots > 0 ? Math.round((this.hitShots / this.totalShots) * 100) : 0;
        
        document.getElementById('winner-name').textContent = `${this.players[winner].name} победил(а)!`;
        document.getElementById('total-shots').textContent = this.totalShots;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
        document.getElementById('player1-score').textContent = this.players[1].score;
        document.getElementById('player2-score').textContent = this.players[2].score;
        
        // Воспроизводим звук победы
        this.playSound('victory');
        
        this.showScreen('victory');
    }

    surrender() {
        const winner = this.currentPlayer === 1 ? 2 : 1;
        this.endGame(winner);
    }

    newGame() {
        // Сброс игры
        this.currentPlayer = 1;
        this.gameState = 'name-input';
        this.setupPlayer = 1;
        this.diceResults = { 1: 0, 2: 0 };
        this.totalShots = 0;
        this.hitShots = 0;
        
        // Очистка полей ввода
        document.getElementById('player1-input').value = '';
        document.getElementById('player2-input').value = '';
        
        this.showScreen('name-input');
    }

    showScreen(screenName) {
        const screens = ['name-input', 'setup', 'dice', 'battle', 'victory'];
        screens.forEach(screen => {
            const element = document.getElementById(`${screen}-screen`);
            if (element) {
                element.style.display = screen === screenName ? 'block' : 'none';
            }
        });
    }

    showMessage(message) {
        // Создаем уведомление с анимацией
        const notification = document.createElement('div');
        notification.className = 'game-notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 15px 30px;
            border-radius: 25px;
            font-size: 18px;
            font-weight: bold;
            z-index: 1000;
            animation: slideDown 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        // Удаляем уведомление через 2 секунды
        setTimeout(() => {
            notification.style.animation = 'slideUp 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 2000);
        
        // Воспроизводим звук
        this.playSound('message');
    }

    showError(message) {
        const modal = document.getElementById('error-modal');
        const errorMessage = document.getElementById('error-message');
        errorMessage.textContent = message;
        modal.style.display = 'block';
    }

    closeError() {
        document.getElementById('error-modal').style.display = 'none';
    }

    handleKeyPress(event) {
        if (event.key === 'Escape') {
            this.closeError();
        }
    }

    initializeAudio() {
        // Создаем аудио контекст для звуковых эффектов
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API не поддерживается');
            this.soundEnabled = false;
        }
    }

    playSound(type) {
        if (!this.soundEnabled || !this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        switch (type) {
            case 'hit':
                // Звук попадания
                oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(1200, this.audioContext.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.2);
                break;

            case 'miss':
                // Звук промаха
                oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.3);
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.3);
                break;

            case 'sink':
                // Звук потопления корабля
                oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.5);
                gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.5);
                break;

            case 'place':
                // Звук размещения корабля
                oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.1);
                break;

            case 'dice':
                // Звук броска кубика
                oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 0.1);
                oscillator.frequency.exponentialRampToValueAtTime(300, this.audioContext.currentTime + 0.2);
                gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.2);
                break;

            case 'message':
                // Звук уведомления
                oscillator.frequency.setValueAtTime(500, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(700, this.audioContext.currentTime + 0.05);
                gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.05);
                break;

            case 'victory':
                // Звук победы
                const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
                notes.forEach((freq, index) => {
                    setTimeout(() => {
                        const osc = this.audioContext.createOscillator();
                        const gain = this.audioContext.createGain();
                        osc.connect(gain);
                        gain.connect(this.audioContext.destination);
                        osc.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                        gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                        osc.start();
                        osc.stop(this.audioContext.currentTime + 0.3);
                    }, index * 200);
                });
                break;
        }
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        const soundButton = document.getElementById('sound-toggle');
        
        if (this.soundEnabled) {
            soundButton.textContent = '🔊';
            soundButton.title = 'Выключить звук';
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
        } else {
            soundButton.textContent = '🔇';
            soundButton.title = 'Включить звук';
        }
    }
}

// Инициализация игры при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new BattleshipGame();
});

// Регистрация Service Worker для PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
