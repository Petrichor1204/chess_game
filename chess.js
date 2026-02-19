const ChessGame = {
    // Piece Unicode symbols
    pieces: {
        'wp': '♙', 'wn': '♘', 'wb': '♗', 'wr': '♖', 'wq': '♕', 'wk': '♔',
        'bp': '♟', 'bn': '♞', 'bb': '♝', 'br': '♜', 'bq': '♛', 'bk': '♚'
    },

    // Board state: 8x8 array with piece notation (color + type)
    board: [
        ['br', 'bn', 'bb', 'bq', 'bk', 'bb', 'bn', 'br'],
        ['bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp'],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        ['wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp'],
        ['wr', 'wn', 'wb', 'wq', 'wk', 'wb', 'wn', 'wr']
    ],

    selectedSquare: null,
    validMoves: [],
    currentPlayer: 'white',
    moveHistory: [],

    init() {
        this.renderBoard();
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());
        this.attachEventListeners();
    },

    renderBoard() {
        const gameDiv = document.getElementById('game');
        gameDiv.innerHTML = '';

        // Row numbers
        for (let row = 8; row >= 1; row--) {
            const label = document.createElement('div');
            label.className = 'cellprefix';
            label.textContent = row;
            gameDiv.appendChild(label);

            for (let col = 1; col <= 8; col++) {
                const cell = document.createElement('div');
                const isGrey = (col + row) % 2 === 0;
                cell.className = `gamecell${isGrey ? ' grey' : ''}`;
                cell.id = `${col}_${row}`;

                const piece = this.board[8 - row][col - 1];
                if (piece) {
                    cell.textContent = this.pieces[piece];
                    cell.style.color = piece[0] === 'w' ? 'white' : 'black';
                }

                gameDiv.appendChild(cell);
            }
        }

        // Column letters
        const emptyLabel = document.createElement('div');
        emptyLabel.className = 'cellprefix';
        gameDiv.appendChild(emptyLabel);

        for (let col = 0; col < 8; col++) {
            const label = document.createElement('div');
            label.className = 'cellprefix';
            label.textContent = String.fromCharCode(97 + col);
            gameDiv.appendChild(label);
        }

        // Turn indicator
        const turnDiv = document.createElement('div');
        turnDiv.id = 'turn';
        turnDiv.textContent = `It's ${this.currentPlayer === 'white' ? 'White' : 'Black'}'s Turn!`;
        gameDiv.appendChild(turnDiv);
    },

    attachEventListeners() {
        for (let col = 1; col <= 8; col++) {
            for (let row = 1; row <= 8; row++) {
                const cell = document.getElementById(`${col}_${row}`);
                if (cell) {
                    cell.addEventListener('click', () => this.handleCellClick(col, row));
                }
            }
        }
    },

    handleCellClick(col, row) {
        const piece = this.board[8 - row][col - 1];
        const isWhitePiece = piece && piece[0] === 'w';
        const isBlackPiece = piece && piece[0] === 'b';

        if (this.selectedSquare === null) {
            // Select a piece
            if ((this.currentPlayer === 'white' && isWhitePiece) || (this.currentPlayer === 'black' && isBlackPiece)) {
                this.selectedSquare = { col, row };
                this.validMoves = this.getValidMoves(col, row);
                this.highlightSquares();
            }
        } else {
            // Try to move
            const { col: fromCol, row: fromRow } = this.selectedSquare;

            if (col === fromCol && row === fromRow) {
                // Deselect
                this.clearSelection();
            } else if (this.validMoves.some(m => m.col === col && m.row === row)) {
                // Make move
                this.movePiece(fromCol, fromRow, col, row);
                this.clearSelection();
                this.switchTurn();
            } else {
                // Select different piece
                this.clearSelection();
                if ((this.currentPlayer === 'white' && isWhitePiece) || (this.currentPlayer === 'black' && isBlackPiece)) {
                    this.selectedSquare = { col, row };
                    this.validMoves = this.getValidMoves(col, row);
                    this.highlightSquares();
                }
            }
        }
    },

    getValidMoves(col, row) {
        const piece = this.board[8 - row][col - 1];
        if (!piece) return [];

        const type = piece[1];
        const moves = [];

        const isPathClear = (fromCol, fromRow, toCol, toRow) => {
            const dx = Math.sign(toCol - fromCol);
            const dy = Math.sign(toRow - fromRow);
            let x = fromCol + dx, y = fromRow + dy;

            while (x !== toCol || y !== toRow) {
                if (this.board[8 - y][x - 1]) return false;
                x += dx;
                y += dy;
            }
            return true;
        };

        const addMove = (c, r) => {
            if (c >= 1 && c <= 8 && r >= 1 && r <= 8) {
                const target = this.board[8 - r][c - 1];
                if (!target || target[0] !== piece[0]) {
                    moves.push({ col: c, row: r });
                }
            }
        };

        if (type === 'p') {
            const dir = piece[0] === 'w' ? 1 : -1;
            const startRow = piece[0] === 'w' ? 2 : 7;
            if (!this.board[8 - (row + dir)][col - 1]) {
                addMove(col, row + dir);
                if (row === startRow && !this.board[8 - (row + 2 * dir)][col - 1]) {
                    addMove(col, row + 2 * dir);
                }
            }
            if (col > 1 && this.board[8 - (row + dir)][col - 2]?.[0] !== piece[0]) addMove(col - 1, row + dir);
            if (col < 8 && this.board[8 - (row + dir)][col]?.[0] !== piece[0]) addMove(col + 1, row + dir);
        } else if (type === 'n') {
            [[2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1]].forEach(([dx, dy]) => {
                addMove(col + dx, row + dy);
            });
        } else if (type === 'b' || type === 'r' || type === 'q') {
            const directions = type === 'r' ? [[0, 1], [1, 0], [0, -1], [-1, 0]] :
                type === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] :
                [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];

            directions.forEach(([dx, dy]) => {
                for (let i = 1; i < 8; i++) {
                    const nc = col + dx * i, nr = row + dy * i;
                    if (nc < 1 || nc > 8 || nr < 1 || nr > 8) break;
                    const target = this.board[8 - nr][nc - 1];
                    if (target) {
                        if (target[0] !== piece[0]) addMove(nc, nr);
                        break;
                    }
                    addMove(nc, nr);
                }
            });
        } else if (type === 'k') {
            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    if (dx !== 0 || dy !== 0) addMove(col + dx, row + dy);
                }
            }
        }

        return moves;
    },

    movePiece(fromCol, fromRow, toCol, toRow) {
        const piece = this.board[8 - fromRow][fromCol - 1];
        this.board[8 - toRow][toCol - 1] = piece;
        this.board[8 - fromRow][fromCol - 1] = null;

        // Pawn promotion
        if (piece[1] === 'p' && (toRow === 8 || toRow === 1)) {
            this.board[8 - toRow][toCol - 1] = piece[0] + 'q';
        }

        this.moveHistory.push({ piece, fromCol, fromRow, toCol, toRow });
    },

    highlightSquares() {
        this.clearHighlights();
        const { col, row } = this.selectedSquare;
        document.getElementById(`${col}_${row}`).classList.add('selected');
        this.validMoves.forEach(m => {
            document.getElementById(`${m.col}_${m.row}`).classList.add('valid-move');
        });
    },

    clearSelection() {
        this.selectedSquare = null;
        this.validMoves = [];
        this.clearHighlights();
    },

    clearHighlights() {
        document.querySelectorAll('.selected, .valid-move').forEach(el => {
            el.classList.remove('selected', 'valid-move');
        });
    },

    switchTurn() {
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.renderBoard();
    },

    reset() {
        this.board = [
            ['br', 'bn', 'bb', 'bq', 'bk', 'bb', 'bn', 'br'],
            ['bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp'],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            ['wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp'],
            ['wr', 'wn', 'wb', 'wq', 'wk', 'wb', 'wn', 'wr']
        ];
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.validMoves = [];
        this.moveHistory = [];
        this.renderBoard();
    }
};

document.addEventListener('DOMContentLoaded', () => ChessGame.init());
