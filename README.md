# Chess Game (Single-File HTML)

A self-contained chess game implemented in one `index.html` file with embedded CSS and JavaScript.

## Features
- Click-to-move piece selection with legal-move highlighting
- Check, checkmate, and stalemate detection
- 10-minute timers per side
- Captured pieces display
- Undo last move
- Reset game

## How To Run
1. Open `index.html` in any modern web browser.
2. Click a piece to see legal moves, then click a destination square.

## Controls
- `Reset` starts a new game
- `Undo` reverts the last move

## Rules Implemented
- Standard piece movement
- Check and checkmate detection
- Stalemate detection
- Automatic pawn promotion to queen

## Not Implemented
- Castling
- En passant
- Promotion choice (always queen)

## Files
- `index.html` - UI, styles, and game logic (single-file app)
- `chess.js` - Unused in the current `index.html`

## Notes
If you want to use `chess.js`, wire it into `index.html` or remove it to keep the project minimal.
