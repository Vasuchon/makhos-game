class MakhosGame {
    constructor() {
        this.board = Array(8).fill().map(() => Array(8).fill(null));
        this.currentPlayer = 'red'; // 'red' หรือ 'black'
        this.selectedPiece = null;
        this.mustCapture = false;
        this.captureSequence = false;
        this.firstBlood = false; // เพิ่มตัวแปรติดตาม First Blood
        this.isVsBot = false; // เพิ่มโหมดเล่นกับบอท
        this.botDifficulty = 'medium'; // easy, medium, hard
        
        this.initializeElements();
        this.bindEvents();
        this.showScreen('startScreen');
    }

    initializeElements() {
        // หน้าจอต่างๆ
        this.startScreen = document.getElementById('startScreen');
        this.instructionScreen = document.getElementById('instructionScreen');
        this.gameScreen = document.getElementById('gameScreen');
        this.resultScreen = document.getElementById('resultScreen');

        // ปุ่มต่างๆ
        this.startGameBtn = document.getElementById('startGame');
        this.startBotGameBtn = document.getElementById('startBotGame');
        this.howToPlayBtn = document.getElementById('howToPlay');
        this.backToMenuBtn = document.getElementById('backToMenu');
        this.backToStartBtn = document.getElementById('backToStart');
        this.backToMenu2Btn = document.getElementById('backToMenu2');
        this.resetGameBtn = document.getElementById('resetGame');
        this.playAgainBtn = document.getElementById('playAgain');

        // เกม
        this.gameBoardElement = document.getElementById('gameBoard');
        this.currentPlayerElement = document.getElementById('currentPlayer');
        this.resultTitle = document.getElementById('resultTitle');
        this.resultMessage = document.getElementById('resultMessage');
    }

    bindEvents() {
        // ปุ่มเมนู
        this.startGameBtn.addEventListener('click', () => this.startNewGame(false));
        this.startBotGameBtn.addEventListener('click', () => this.startNewGame(true));
        this.howToPlayBtn.addEventListener('click', () => this.showScreen('instructionScreen'));
        this.backToMenuBtn.addEventListener('click', () => this.showScreen('startScreen'));
        this.backToStartBtn.addEventListener('click', () => this.showScreen('startScreen'));
        this.backToMenu2Btn.addEventListener('click', () => this.showScreen('startScreen'));
        this.resetGameBtn.addEventListener('click', () => this.resetGame());
        this.playAgainBtn.addEventListener('click', () => this.startNewGame(this.isVsBot));
    }

    showScreen(screenId) {
        // ซ่อนหน้าจอทั้งหมด
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.add('hidden');
        });
        
        // แสดงหน้าจอที่ต้องการ
        document.getElementById(screenId).classList.remove('hidden');
    }

    startNewGame(vsBot = false) {
        this.isVsBot = vsBot;
        this.resetGame();
        this.setupBoard();
        this.createBoard();
        this.showScreen('gameScreen');
    }

    resetGame() {
        this.currentPlayer = 'red';
        this.selectedPiece = null;
        this.mustCapture = false;
        this.captureSequence = false;
        this.firstBlood = false; // รีเซ็ต First Blood
        this.board = Array(8).fill().map(() => Array(8).fill(null));
        this.updateCurrentPlayerDisplay();
    }

    setupBoard() {
        // วางหมากน้ำเงิน (บอท) 8 ตัว ด้านบน (แถว 0, 1)
        // แถว 0: ตำแหน่ง 1, 3, 5, 7
        for (let col = 1; col < 8; col += 2) {
            this.board[0][col] = { color: 'black', isKing: false };
        }
        // แถว 1: ตำแหน่ง 0, 2, 4, 6
        for (let col = 0; col < 8; col += 2) {
            this.board[1][col] = { color: 'black', isKing: false };
        }

        // วางหมากแดง (ผู้เล่น) 8 ตัว ด้านล่าง (แถว 6, 7)
        // แถว 6: ตำแหน่ง 1, 3, 5, 7
        for (let col = 1; col < 8; col += 2) {
            this.board[6][col] = { color: 'red', isKing: false };
        }
        // แถว 7: ตำแหน่ง 0, 2, 4, 6
        for (let col = 0; col < 8; col += 2) {
            this.board[7][col] = { color: 'red', isKing: false };
        }
    }

    createBoard() {
        this.gameBoardElement.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                // กำหนดสีช่อง
                if ((row + col) % 2 === 1) {
                    cell.classList.add('black', 'playable');
                } else {
                    cell.classList.add('white');
                }
                
                cell.addEventListener('click', () => this.handleCellClick(row, col));
                this.gameBoardElement.appendChild(cell);
            }
        }
        
        this.updateBoard();
    }

    updateBoard() {
        // ล้างกระดาน
        this.gameBoardElement.querySelectorAll('.cell').forEach(cell => {
            cell.innerHTML = '';
            cell.classList.remove('selected', 'possible-move', 'must-capture');
        });

        // วางหมาก
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece) {
                    const cell = this.getCellElement(row, col);
                    if (cell) {
                        if (piece.isKing) {
                            // King pieces with crown bottle cap
                            cell.innerHTML = `<div class="bottle-cap king ${piece.color}">
                                <div class="cap-top">
                                    <div class="cap-logo">♛</div>
                                    <div class="cap-text">KING</div>
                                </div>
                                <div class="cap-edge"></div>
                            </div>`;
                        } else {
                            // Regular bottle cap pieces
                            const logo = piece.color === 'red' ? '' : '';
                            cell.innerHTML = `<div class="bottle-cap ${piece.color}">
                                <div class="cap-top">
                                    <div class="cap-logo">${piece.color === 'red' ? '🔴' : '⚫'}</div>
                                    <div class="cap-text">${logo}</div>
                                </div>
                                <div class="cap-edge"></div>
                            </div>`;
                        }
                    }
                }
            }
        }

        // แสดงช่องที่เลือกและช่องที่เดินได้
        if (this.selectedPiece) {
            const selectedCell = this.getCellElement(this.selectedPiece.row, this.selectedPiece.col);
            if (selectedCell) {
                selectedCell.classList.add('selected');
            }

            // แสดงช่องที่เดินได้
            const possibleMoves = this.getPossibleMoves(this.selectedPiece.row, this.selectedPiece.col);
            possibleMoves.forEach(move => {
                const moveCell = this.getCellElement(move.row, move.col);
                if (moveCell) {
                    if (move.isCapture) {
                        moveCell.classList.add('must-capture');
                    } else {
                        moveCell.classList.add('possible-move');
                    }
                }
            });
        }

        // ตรวจสอบการกินบังคับ
        this.checkMustCapture();
    }

    getCellElement(row, col) {
        return this.gameBoardElement.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    }

    handleCellClick(row, col) {
        // ถ้าเป็นโหมดบอทและตาของบอท ไม่ให้คลิกได้
        if (this.isVsBot && this.currentPlayer === 'black') {
            return;
        }
        
        // ตรวจสอบว่าเป็นช่องสีดำหรือไม่
        if ((row + col) % 2 === 0) return;

        if (this.selectedPiece) {
            // ถ้ามีตัวหมากที่เลือกอยู่แล้ว
            const possibleMoves = this.getPossibleMoves(this.selectedPiece.row, this.selectedPiece.col);
            const validMove = possibleMoves.find(move => move.row === row && move.col === col);
            
            if (validMove) {
                // เดินหมาก
                this.movePiece(this.selectedPiece.row, this.selectedPiece.col, row, col, validMove);
                
                // ตรวจสอบผลลัพธ์
                if (this.checkGameEnd()) {
                    return;
                }
                
                // ถ้าไม่ใช่การกินต่อเนื่อง ให้เปลี่ยนผู้เล่น
                if (!this.captureSequence) {
                    this.currentPlayer = this.currentPlayer === 'red' ? 'black' : 'red';
                    this.updateCurrentPlayerDisplay();
                    
                    // ถ้าเป็นโหมดบอทและตาของบอท
                    if (this.isVsBot && this.currentPlayer === 'black') {
                        setTimeout(() => {
                            this.makeBotMove();
                        }, 1000); // หน่วงเวลา 1 วินาทีให้ดูเป็นธรรมชาติ
                    }
                }
                
                this.selectedPiece = null;
            } else {
                // เลือกตัวหมากใหม่
                this.selectPiece(row, col);
            }
        } else {
            // เลือกตัวหมาก
            this.selectPiece(row, col);
        }
        
        this.updateBoard();
    }

    selectPiece(row, col) {
        const piece = this.board[row][col];
        if (piece && piece.color === this.currentPlayer) {
            // ถ้าต้องกินบังคับ ตรวจสอบว่าตัวนี้กินได้หรือไม่
            if (this.mustCapture && !this.captureSequence) {
                const moves = this.getPossibleMoves(row, col);
                const canCapture = moves.some(move => move.isCapture);
                if (!canCapture) {
                    // แสดงข้อความเตือน
                    this.showCaptureWarning();
                    return; // ไม่สามารถเลือกตัวที่กินไม่ได้
                }
            }
            
            this.selectedPiece = { row, col };
        }
    }

    showCaptureWarning() {
        // แสดงข้อความเตือนชั่วคราว
        const playerText = this.currentPlayer === 'red' ? 'แดง' : 'ดำ';
        const originalText = this.currentPlayerElement.textContent;
        
        this.currentPlayerElement.textContent = `⚠️ ผู้เล่น${playerText} ต้องกินบังคับ!`;
        this.currentPlayerElement.style.color = '#FF4444';
        
        setTimeout(() => {
            this.currentPlayerElement.textContent = originalText;
            this.currentPlayerElement.style.color = '';
        }, 2000);
    }

    getPossibleMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];

        const moves = [];
        const captureMoves = [];
        const regularMoves = [];
        
        const directions = piece.isKing ? 
            [[-1, -1], [-1, 1], [1, -1], [1, 1]] : // King เดินได้ทุกทิศ
            piece.color === 'red' ? 
                [[-1, -1], [-1, 1]] : // Red เดินไปข้างหน้า (ขึ้น)
                [[1, -1], [1, 1]]; // Black เดินไปข้างหน้า (ลง)

        // ตรวจสอบการกิน
        directions.forEach(([dRow, dCol]) => {
            const captureRow = row + dRow;
            const captureCol = col + dCol;
            const landRow = row + (dRow * 2);
            const landCol = col + (dCol * 2);
            
            if (this.isValidPosition(captureRow, captureCol) && 
                this.isValidPosition(landRow, landCol) &&
                this.board[captureRow][captureCol] &&
                this.board[captureRow][captureCol].color !== piece.color &&
                !this.board[landRow][landCol]) {
                
                if (!piece.isKing) {
                    captureMoves.push({ 
                        row: landRow, 
                        col: landCol, 
                        isCapture: true,
                        capturedRow: captureRow,
                        capturedCol: captureCol
                    });
                } else {
                    // King สามารถกินและลงได้หลายช่อง
                    for (let i = 2; i < 8; i++) {
                        const kingRow = row + (dRow * i);
                        const kingCol = col + (dCol * i);
                        
                        if (!this.isValidPosition(kingRow, kingCol) || this.board[kingRow][kingCol]) {
                            break;
                        }
                        captureMoves.push({ 
                            row: kingRow, 
                            col: kingCol, 
                            isCapture: true,
                            capturedRow: captureRow,
                            capturedCol: captureCol
                        });
                    }
                }
            }
        });

        // ตรวจสอบการเดินธรรมดา (เฉพาะเมื่อไม่มีการกิน หรือกำลังกินต่อเนื่อง)
        if (!this.mustCapture || this.captureSequence) {
            directions.forEach(([dRow, dCol]) => {
                const newRow = row + dRow;
                const newCol = col + dCol;
                
                if (this.isValidPosition(newRow, newCol) && !this.board[newRow][newCol]) {
                    if (!piece.isKing) {
                        regularMoves.push({ row: newRow, col: newCol, isCapture: false });
                    } else {
                        // King สามารถเดินได้หลายช่อง
                        for (let i = 1; i < 8; i++) {
                            const kingRow = row + (dRow * i);
                            const kingCol = col + (dCol * i);
                            
                            if (!this.isValidPosition(kingRow, kingCol) || this.board[kingRow][kingCol]) {
                                break;
                            }
                            regularMoves.push({ row: kingRow, col: kingCol, isCapture: false });
                        }
                    }
                }
            });
        }

        // ถ้ามีการกินได้ ต้องกินเท่านั้น (การบังคับกิน)
        if (captureMoves.length > 0) {
            return captureMoves;
        }
        
        // ถ้าไม่มีการกิน ให้เดินธรรมดา
        return regularMoves;
    }

    isValidPosition(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8 && (row + col) % 2 === 1;
    }

    movePiece(fromRow, fromCol, toRow, toCol, moveInfo) {
        const piece = this.board[fromRow][fromCol];
        
        // เดินหมาก
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        // ถ้าเป็นการกิน
        if (moveInfo.isCapture) {
            // เพิ่มเอฟเฟกต์สะเก็ดเลือดที่ตำแหน่งที่ถูกกิน
            this.showCaptureBloodEffect(moveInfo.capturedRow, moveInfo.capturedCol);
            
            this.board[moveInfo.capturedRow][moveInfo.capturedCol] = null;
            
            // ตรวจสอบ First Blood
            if (!this.firstBlood) {
                this.firstBlood = true;
                setTimeout(() => {
                    this.showFirstBloodEffect();
                }, 500); // หน่วงเวลาให้เอฟเฟกต์ local เล่นก่อน
            }
            
            // ตรวจสอบการกินต่อเนื่อง
            this.selectedPiece = { row: toRow, col: toCol };
            const nextCaptures = this.getPossibleMoves(toRow, toCol).filter(move => move.isCapture);
            
            if (nextCaptures.length > 0) {
                this.captureSequence = true;
                return; // ยังไม่เปลี่ยนผู้เล่น
            } else {
                this.captureSequence = false;
            }
        }
        
        // ตรวจสอบการเลื่อนยศเป็น King
        if (!piece.isKing) {
            if ((piece.color === 'red' && toRow === 0) || 
                (piece.color === 'black' && toRow === 7)) {
                piece.isKing = true;
                this.showKingPromotionEffect(piece.color);
            }
        }
    }

    showFirstBloodEffect() {
        // สร้าง overlay สำหรับเอฟเฟกต์
        const overlay = document.createElement('div');
        overlay.className = 'first-blood-overlay';
        
        const effectText = document.createElement('div');
        effectText.className = 'first-blood-text';
        effectText.textContent = 'FIRST BLOOD!!!!';
        
        const subText = document.createElement('div');
        subText.className = 'first-blood-subtext';
        subText.textContent = '🩸 การกินครั้งแรก! 🩸';
        
        // สร้างสะเก็ดเลือด
        const bloodContainer = document.createElement('div');
        bloodContainer.className = 'blood-splatter-container';
        
        // สร้างสะเก็ดเลือดหลายๆ อัน
        for (let i = 0; i < 30; i++) {
            const splatter = document.createElement('div');
            splatter.className = 'blood-splatter';
            
            // สุ่มตำแหน่งและขนาด
            const size = Math.random() * 15 + 5; // 5-20px
            const x = Math.random() * 100; // 0-100%
            const y = Math.random() * 100; // 0-100%
            const delay = Math.random() * 0.5; // 0-0.5s delay
            const duration = Math.random() * 2 + 1; // 1-3s duration
            
            splatter.style.width = `${size}px`;
            splatter.style.height = `${size}px`;
            splatter.style.left = `${x}%`;
            splatter.style.top = `${y}%`;
            splatter.style.animationDelay = `${delay}s`;
            splatter.style.animationDuration = `${duration}s`;
            
            bloodContainer.appendChild(splatter);
        }
        
        // สร้างเลือดหยดใหญ่ๆ
        for (let i = 0; i < 10; i++) {
            const drop = document.createElement('div');
            drop.className = 'blood-drop';
            
            const x = Math.random() * 100;
            const delay = Math.random() * 1;
            const duration = Math.random() * 1.5 + 1.5;
            
            drop.style.left = `${x}%`;
            drop.style.animationDelay = `${delay}s`;
            drop.style.animationDuration = `${duration}s`;
            
            bloodContainer.appendChild(drop);
        }
        
        overlay.appendChild(bloodContainer);
        overlay.appendChild(effectText);
        overlay.appendChild(subText);
        document.body.appendChild(overlay);
        
        // เล่นเสียงเอฟเฟกต์ (ถ้ามี)
        this.playSound('firstblood');
        
        // เอาเอฟเฟกต์ออกหลัง 3 วินาที
        setTimeout(() => {
            overlay.remove();
        }, 3000);
    }

    showCaptureBloodEffect(row, col) {
        // หาตำแหน่งของช่องที่หมากถูกกิน
        const cell = this.getCellElement(row, col);
        if (!cell) return;
        
        const rect = cell.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // สร้างสะเก็ดเลือดที่ตำแหน่งการกิน
        for (let i = 0; i < 15; i++) {
            const splatter = document.createElement('div');
            splatter.className = 'capture-blood-splatter';
            
            // สุ่มทิศทางและระยะทาง
            const angle = (Math.PI * 2 * i) / 15 + (Math.random() - 0.5) * 0.5;
            const distance = Math.random() * 100 + 50;
            const size = Math.random() * 8 + 4;
            
            const endX = centerX + Math.cos(angle) * distance;
            const endY = centerY + Math.sin(angle) * distance;
            
            splatter.style.width = `${size}px`;
            splatter.style.height = `${size}px`;
            splatter.style.left = `${centerX}px`;
            splatter.style.top = `${centerY}px`;
            splatter.style.setProperty('--end-x', `${endX}px`);
            splatter.style.setProperty('--end-y', `${endY}px`);
            
            document.body.appendChild(splatter);
            
            // เอาออกหลัง animation จบ
            setTimeout(() => {
                if (splatter.parentNode) {
                    splatter.remove();
                }
            }, 1000);
        }
        
        // เพิ่มเอฟเฟกต์ระเบิดที่ตำแหน่งกิน
        const explosion = document.createElement('div');
        explosion.className = 'blood-explosion';
        explosion.style.left = `${centerX}px`;
        explosion.style.top = `${centerY}px`;
        
        document.body.appendChild(explosion);
        
        setTimeout(() => {
            if (explosion.parentNode) {
                explosion.remove();
            }
        }, 800);
    }

    showKingPromotionEffect(color) {
        // เอฟเฟกต์เมื่อเลื่อนยศเป็น King
        const overlay = document.createElement('div');
        overlay.className = 'king-promotion-overlay';
        
        const effectText = document.createElement('div');
        effectText.className = 'king-promotion-text';
        effectText.textContent = 'KING PROMOTION!';
        
        const subText = document.createElement('div');
        subText.className = 'king-promotion-subtext';
        const playerName = color === 'red' ? 'แดง' : 'ดำ';
        subText.textContent = `👑 ผู้เล่น${playerName} ได้ฮอส! 👑`;
        
        overlay.appendChild(effectText);
        overlay.appendChild(subText);
        document.body.appendChild(overlay);
        
        setTimeout(() => {
            overlay.remove();
        }, 2500);
    }

    playSound(type) {
        // ฟังก์ชันเล่นเสียง (สามารถเพิ่มไฟล์เสียงได้ในอนาคต)
        try {
            if (type === 'firstblood') {
                // สร้างเสียงแบบ beep ง่ายๆ
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.3);
                
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.3);
            }
        } catch (e) {
            // ไม่ต้องทำอะไรถ้าเล่นเสียงไม่ได้
        }
    }

    checkMustCapture() {
        // ตรวจสอบว่าผู้เล่นปัจจุบันต้องกินหรือไม่
        this.mustCapture = false;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === this.currentPlayer) {
                    const moves = this.getPossibleMoves(row, col);
                    if (moves.some(move => move.isCapture)) {
                        this.mustCapture = true;
                        return;
                    }
                }
            }
        }
    }

    checkGameEnd() {
        // นับจำนวนหมาก
        let redCount = 0;
        let blackCount = 0;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece) {
                    if (piece.color === 'red') {
                        redCount++;
                    } else {
                        blackCount++;
                    }
                }
            }
        }
        
        // เงื่อนไขชนะหลัก: กินหมากฝ่ายตรงข้ามให้หมด
        if (redCount === 0) {
            this.endGame(this.isVsBot ? 'บอทชนะ! 🤖 คุณแพ้แล้ว' : 'ผู้เล่นน้ำเงินชนะ! ○ กินหมากแดงหมดแล้ว');
            return true;
        }
        
        if (blackCount === 0) {
            this.endGame(this.isVsBot ? 'คุณชนะ! 🎉 เอาชนะบอทได้แล้ว' : 'ผู้เล่นแดงชนะ! ● กินหมากน้ำเงินหมดแล้ว');
            return true;
        }
        
        // เงื่อนไขชนะพิเศษ: เหลือหมากตัวเดียวและเดินไม่ได้
        if (redCount === 1) {
            let redCanMove = false;
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const piece = this.board[row][col];
                    if (piece && piece.color === 'red') {
                        const moves = this.getPossibleMoves(row, col);
                        if (moves.length > 0) {
                            redCanMove = true;
                            break;
                        }
                    }
                }
                if (redCanMove) break;
            }
            
            if (!redCanMove) {
                this.endGame(this.isVsBot ? 'บอทชนะ! 🤖 หมากของคุณตัวสุดท้ายเดินไม่ได้' : 'ผู้เล่นน้ำเงินชนะ! ○ หมากแดงตัวสุดท้ายเดินไม่ได้');
                return true;
            }
        }
        
        if (blackCount === 1) {
            let blackCanMove = false;
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const piece = this.board[row][col];
                    if (piece && piece.color === 'black') {
                        const moves = this.getPossibleMoves(row, col);
                        if (moves.length > 0) {
                            blackCanMove = true;
                            break;
                        }
                    }
                }
                if (blackCanMove) break;
            }
            
            if (!blackCanMove) {
                this.endGame(this.isVsBot ? 'คุณชนะ! 🎉 บอทตัวสุดท้ายเดินไม่ได้' : 'ผู้เล่นแดงชนะ! ● หมากน้ำเงินตัวสุดท้ายเดินไม่ได้');
                return true;
            }
        }
        
        return false;
    }

    updateCurrentPlayerDisplay() {
        let playerText;
        
        if (this.isVsBot) {
            playerText = this.currentPlayer === 'red' ? 
                'ตาของคุณ ● (ด้านล่าง)' : 'ตาของบอท 🤖 (ด้านบน)';
        } else {
            playerText = this.currentPlayer === 'red' ? 
                'ตาของผู้เล่นแดง ● (ด้านล่าง)' : 'ตาของผู้เล่นน้ำเงิน ○ (ด้านบน)';
        }
        
        // เพิ่มข้อความแจ้งเตือนการบังคับกิน
        if (this.mustCapture && !this.captureSequence) {
            this.currentPlayerElement.textContent = playerText + ' - ต้องกินบังคับ! ⚡';
            this.currentPlayerElement.style.color = '#FF6B6B';
        } else if (this.captureSequence) {
            this.currentPlayerElement.textContent = playerText + ' - กินต่อเนื่อง! 🔥';
            this.currentPlayerElement.style.color = '#FF8C00';
        } else {
            this.currentPlayerElement.textContent = playerText;
            this.currentPlayerElement.style.color = '';
        }
    }

    // ระบบ AI Bot
    makeBotMove() {
        if (!this.isVsBot || this.currentPlayer !== 'black') return;
        
        const allMoves = this.getAllPossibleMoves('black');
        if (allMoves.length === 0) return;
        
        let bestMove;
        
        switch (this.botDifficulty) {
            case 'easy':
                bestMove = this.getRandomMove(allMoves);
                break;
            case 'medium':
                bestMove = this.getMediumMove(allMoves);
                break;
            case 'hard':
                bestMove = this.getHardMove(allMoves);
                break;
            default:
                bestMove = this.getMediumMove(allMoves);
        }
        
        if (bestMove) {
            // แสดงการเลือกของบอท
            this.selectedPiece = { row: bestMove.fromRow, col: bestMove.fromCol };
            this.updateBoard();
            
            // หน่วงเวลาแล้วเดิน
            setTimeout(() => {
                this.movePiece(bestMove.fromRow, bestMove.fromCol, bestMove.toRow, bestMove.toCol, bestMove.moveInfo);
                
                // ตรวจสอบผลลัพธ์
                if (this.checkGameEnd()) {
                    return;
                }
                
                // เปลี่ยนผู้เล่น
                if (!this.captureSequence) {
                    this.currentPlayer = 'red';
                    this.updateCurrentPlayerDisplay();
                }
                
                this.selectedPiece = null;
                this.updateBoard();
                
                // ถ้ายังเป็นตาของบอท (กรณีกินต่อเนื่อง)
                if (this.captureSequence && this.currentPlayer === 'black') {
                    setTimeout(() => {
                        this.makeBotMove();
                    }, 800);
                }
            }, 500);
        }
    }

    getAllPossibleMoves(color) {
        const moves = [];
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const pieceMoves = this.getPossibleMoves(row, col);
                    pieceMoves.forEach(move => {
                        moves.push({
                            fromRow: row,
                            fromCol: col,
                            toRow: move.row,
                            toCol: move.col,
                            moveInfo: move,
                            piece: piece
                        });
                    });
                }
            }
        }
        
        return moves;
    }

    getRandomMove(moves) {
        return moves[Math.floor(Math.random() * moves.length)];
    }

    getMediumMove(moves) {
        // ลำดับความสำคัญ: กิน > เลื่อนยศ > ป้องกัน > เดินธรรมดา
        
        // 1. หาการกิน
        const captureMoves = moves.filter(move => move.moveInfo.isCapture);
        if (captureMoves.length > 0) {
            return this.getRandomMove(captureMoves);
        }
        
        // 2. หาการเลื่อนยศ
        const promotionMoves = moves.filter(move => 
            !move.piece.isKing && move.toRow === 7 // บอท (black) เลื่อนยศที่แถว 7
        );
        if (promotionMoves.length > 0) {
            return this.getRandomMove(promotionMoves);
        }
        
        // 3. เดินธรรมดา
        return this.getRandomMove(moves);
    }

    getHardMove(moves) {
        // AI ขั้นสูง: ประเมินคะแนนแต่ละการเดิน
        let bestScore = -Infinity;
        let bestMoves = [];
        
        moves.forEach(move => {
            let score = 0;
            
            // คะแนนการกิน
            if (move.moveInfo.isCapture) {
                score += 100;
                
                // กินหมาก King ได้คะแนนเพิ่ม
                const capturedPiece = this.board[move.moveInfo.capturedRow][move.moveInfo.capturedCol];
                if (capturedPiece && capturedPiece.isKing) {
                    score += 50;
                }
            }
            
            // คะแนนการเลื่อนยศ
            if (!move.piece.isKing && move.toRow === 7) { // บอท (black) เลื่อนยศที่แถว 7
                score += 80;
            }
            
            // คะแนนตำแหน่ง (บอทเดินลงข้างล่าง)
            score += move.toRow * 2;
            
            // คะแนนการป้องกัน (อยู่ตรงกลาง)
            const centerDistance = Math.abs(move.toCol - 3.5);
            score += (4 - centerDistance) * 3;
            
            // เก็บการเดินที่ดีที่สุด
            if (score > bestScore) {
                bestScore = score;
                bestMoves = [move];
            } else if (score === bestScore) {
                bestMoves.push(move);
            }
        });
        
        return bestMoves.length > 0 ? this.getRandomMove(bestMoves) : this.getRandomMove(moves);
    }

    endGame(message) {
        this.resultMessage.textContent = message;
        
        // แสดงผลลัพธ์หลังจาก delay เล็กน้อย
        setTimeout(() => {
            this.showScreen('resultScreen');
        }, 1500);
    }
}

// เริ่มเกมเมื่อโหลดหน้าเว็บเสร็จ
document.addEventListener('DOMContentLoaded', () => {
    new MakhosGame();
});
document.addEventListener('DOMContentLoaded', () => {
    new MakhosGame();
});