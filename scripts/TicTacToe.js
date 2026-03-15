const TTT = Object.freeze({
    advisor: Object.freeze({
        xWon: "x_won",
        xWonComp: "x_won_comp",
        xTurn: "x_turn",
        xTurnSwitch: "x_turn_switch",
        xTurnComp: "x_turn_comp",
        oWon: "o_won",
        oWonComp: "o_won_comp",
        oTurn: "o_turn",
        oTurnComp: "o_turn_comp",
        draw: "draw",
    }),
    mode: Object.freeze({
        pvp: "pvp"
    }),
    player: Object.freeze({
        empty: "empty",
        cross: "cross",
        circle: "circle",
        random: "random",
        any: "any",
        notempty: "notempty",
    }),
    playerShort: Object.freeze({
        empty: ".",
        cross: "x",
        circle: "o",
        random: "r",
        any: "*",
        notempty: "?",
    }),
    stage: Object.freeze({
        win: "win",
        block: "block",
        fork: "fork",
        forkBlock: "fork_block",
        center: "center",
        oppositeCorner: "opposite_corner",
        emptyCorner: "empty_corner",
        emptySide: "empty_side",
    }),
    /**
     * Returns a number between min (including) and max (including).
     * @param {number} min The minimum.
     * @param {number} max The maximum.
     */
    rand: function (min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },
});

class TicTacToe {
    "use strict";

    /**
     * Contructs a new instance of TicTacToe.
     */
    constructor() {
        this.markedFields = []
        this.winConstellations = this.generateWinConstellations(5, 3);
        this.game = {
            activePlayer: TTT.player.empty,
            advisorElement: document.getElementById("tictactoe-advisor"),
            ctrl: {
                restartButton: document.getElementById("tttctrl__restart")
            },
            /** @type {HTMLElement[]} */
            field: [],
            /** @type {HTMLElement[]} */
            fieldElements: [],
            isRunning: false,
            mode: TTT.mode.pvp,
            stats: {
                cross: 0,
                crossElement: document.getElementById("ttts__x"),
                circle: 0,
                circleElement: document.getElementById("ttts__o"),
                draw: 0,
                drawElement: document.getElementById("ttts__draw")
            },
            tttElement: document.getElementById("tictactoe"),
            turnCount: 0,
        };
        this.game.tttElement.addEventListener("click", (e) => {
            this.handleClick(e);
        }, false);
        this.game.ctrl.restartButton.addEventListener("click", (e) => {
            this.restart();
        }, false);
        document.body.addEventListener("keypress", (e) => {
            let dialogElement = document.getElementById("show-help-dialog");
            if (e.key == "?") {
                dialogElement.checked = !dialogElement.checked;
            } else if (!dialogElement.checked) {
                if (["1", "2", "3", "4", "5", "6", "7", "8", "9"].includes(e.key)) {
                    this.handleKeyPress(parseInt(e.key, 10));
                    e.preventDefault();
                } else if (e.key == "r") {
                    this.restart();
                } else if (e.key == "R") {
                    this.resetWinStats();
                } else if (e.key == "0" || e.key == "o") {
                    if (this.game.turnCount == 0 &&
                        this.game.mode != TTT.mode.pvp
                    ) {
                        this.startGame();
                    }
                }
            }
        }, false);
    }

    generateWinConstellations(size = 5, winLength = 3) {
        const wins = [];

        for (let row = 0; row < size; row++) {
            for (let col = 0; col < size; col++) {

                let start = row * size + col + 1;

                // horizontal
                if (col <= size - winLength) {
                    let line = [];
                    for (let i = 0; i < winLength; i++) {
                        line.push(start + i);
                    }
                    wins.push(line);
                }

                // vertical
                if (row <= size - winLength) {
                    let line = [];
                    for (let i = 0; i < winLength; i++) {
                        line.push(start + i * size);
                    }
                    wins.push(line);
                }

                // diagonal \
                if (row <= size - winLength && col <= size - winLength) {
                    let line = [];
                    for (let i = 0; i < winLength; i++) {
                        line.push(start + i * (size + 1));
                    }
                    wins.push(line);
                }

                // diagonal /
                if (row <= size - winLength && col >= winLength - 1) {
                    let line = [];
                    for (let i = 0; i < winLength; i++) {
                        line.push(start + i * (size - 1));
                    }
                    wins.push(line);
                }
            }
        }

        return wins;
    }

    /**
     * Starts a new game.
     * @param {string} mode The mode of the game.
     * @param {boolean} [ignoreRunningGame] If starting game should ignore a
     *  running game.
     * @param {boolean} [compShouldBegin] If first placement of mark should be
     *  made by the computer.
     */
    startGame() {
        let tmpFields = this.game.tttElement.querySelectorAll("button[id^='tttf__']");
        for (let i = 0; i < tmpFields.length; i++) {
            let fieldNum = parseInt(tmpFields[i].id.split("tttf__")[1], 10);

            this.game.field = new Array(25).fill(TTT.player.empty);
            this.game.field[fieldNum - 1] = TTT.player.empty;
            this.game.fieldElements[fieldNum - 1] = tmpFields[i];

            tmpFields[i].dataset.state = TTT.player.empty;
            if (tmpFields[i].className != "ghost") {
                tmpFields[i].className = "";
            }
        }

        this.game.turnCount = 0;
        this.game.activePlayer = TTT.player.cross;

        this.game.tttElement.dataset.activePlayer = this.game.activePlayer;

        this.game.isRunning = true;
    }

    /**
     * Restarts the game.
     */
    restart() {
        location.reload()
    }

    /**
     * Handles a click on the main game field.
     * @param {Event} e The event data of the click on the main game field.
     */
    handleClick(e) {
        const button = e.target.closest("button[id^='tttf__']");
        if (!button) return;

        if (!this.game.isRunning || this.game.isCompTurn) {
            return;
        }
        if (e.target.id.startsWith("tttf__")) {
            let fieldState = e.target.dataset.state;
            let fieldNum = parseInt(e.target.id.split("tttf__")[1], 10);
            if (fieldState == TTT.player.empty) {
                this.placeMark(fieldNum);
            }
        }
    }

    /**
     * Handles a keypress on the main game field.
     * @param {number} fieldNum The field number to place the next mark.
     */
    handleKeyPress(fieldNum) {
        if (!this.game.isRunning || this.game.isCompTurn) {
            return;
        }
        this.placeMark(fieldNum);
    }

    /**
     * Places a mark on the given field number (as the current active player).
     * 
     * @param {number} fieldNum The field number to place the mark on.
     * 
     * @returns {number} The field number of the placed mark or a negative
     * error code:
     * * -1 -> The game is currently not running or it is a computer turn.
     * * -2 -> The given `fieldNum` is out of range.
     * * -3 -> The given `fieldNum` points to a non-empty field.
     */

    placeMark(fieldNum) {
        if (!this.canPlaceMark(fieldNum)) return 0;
        if (!this.game.isRunning) {
            console.error(
                "Error at TicTacToe.placeMark():\n" +
                "The game is currently not running."
            );
            return -1;
        } else if (fieldNum < 1 || fieldNum > 25) {
            console.error(
                "Error at TicTacToe.placeMark():\n" +
                "The given parameter fieldNum is out of range."
            );
            return -2;
        } else if (this.game.field[fieldNum - 1] != TTT.player.empty) {
            console.error(
                "Error at TicTacToe.placeMark():\n" +
                "The given fieldNum points to a non-empty field."
            );
            return -3;
        }

        this.markedFields.push(fieldNum);

        let tmpFields = this.game.tttElement.querySelectorAll("button[id^='tttf__']");
        tmpFields[fieldNum - 1].classList.remove("ghost");
        this._consoleLog(
            this.game.activePlayer + " placed on field #" + fieldNum
        );
        this.game.fieldElements[fieldNum - 1].dataset.state =
            this.game.activePlayer;
        this.game.field[fieldNum - 1] = this.game.activePlayer;
        ++this.game.turnCount;
        if (this.checkIfWonOrEnd()) {
            this.game.isRunning = false;
            this.game.tttElement.dataset.activePlayer = "empty";
            this.game.turnCount = 25;
            return fieldNum;
        }
        this.game.activePlayer = this.getOtherPlayer(this.game.activePlayer);

        this.game.tttElement.dataset.activePlayer = this.game.activePlayer;

        this.game.advisorElement.dataset.advisor =
            this.game.activePlayer == TTT.player.cross
                ? TTT.advisor.xTurn
                : TTT.advisor.oTurn;

        return fieldNum
    }

    canPlaceMark(fieldNum) {
        console.log("can place on " + fieldNum)
        let hiddenSlots = [1, 2, 3, 4, 5, 6, 10, 11, 15, 16, 20, 21, 22, 23, 24, 25];
        if (hiddenSlots.includes(fieldNum) && this.game.activePlayer != TTT.player.cross) return false;

        return true;
    }

    /**
     * Checks if a party has won or if the game ends with a draw.
     * @returns {boolean} True if the game has ended, else false.
     */
    checkIfWonOrEnd() {
        let f = this.game.field, i, j, c;
        for (i = 0; i < this.winConstellations.length; i++) {
            c = this.winConstellations[i];
            if (f[c[0] - 1] != TTT.player.empty &&
                f[c[0] - 1] == f[c[1] - 1] &&
                f[c[1] - 1] == f[c[2] - 1]
            ) {
                // win for either party
                //alert(f[c[0] - 1] + " has won!");
                if (this.game.isCompTurn) {
                    this._consoleLog(
                        "Game has ended. " + f[c[0] - 1] + " (comp) has won!"
                    );
                    this.game.advisorElement.dataset.advisor =
                        f[c[0] - 1] == TTT.player.cross
                            ? TTT.advisor.xWonComp : TTT.advisor.oWonComp;
                } else {
                    this._consoleLog(
                        "Game has ended. " + f[c[0] - 1] + " has won!"
                    );
                    this.game.advisorElement.dataset.advisor =
                        f[c[0] - 1] == TTT.player.cross
                            ? TTT.advisor.xWon : TTT.advisor.oWon;
                }
                for (j = 0; j < c.length; j++) {
                    this.game.fieldElements[c[j] - 1].classList.add("won");
                }
                // write stats
                if (f[c[0] - 1] == TTT.player.cross) {
                    this.game.stats.crossElement.dataset.value =
                        ++this.game.stats.cross;
                } else if (f[c[0] - 1] == TTT.player.circle) {
                    this.game.stats.circleElement.dataset.value =
                        ++this.game.stats.circle;
                }
                return true;
            }
        }
        console.log(this.markedFields)
        if (this.game.turnCount >= 25 || this.checkDraw()) {
            // draw
            //alert("draw!");
            this._consoleLog("Game has ended. It is a draw!");
            this.game.advisorElement.dataset.advisor = TTT.advisor.draw;
            this.game.stats.drawElement.dataset.value = ++this.game.stats.draw;
            return true;
        }
        return false;
    }
    
    checkDraw() {
        return this.markedFields.includes(7)
                && this.markedFields.includes(8)
                && this.markedFields.includes(9)
                && this.markedFields.includes(12)
                && this.markedFields.includes(13)
                && this.markedFields.includes(14)
                && this.markedFields.includes(17)
                && this.markedFields.includes(18)
                && this.markedFields.includes(19)
    }

    /**
     * Gets the other player from the given one.
     * @param {string} player The given player.
     * @returns {string}
     */
    getOtherPlayer(player) {
        return player == TTT.player.cross ?
            TTT.player.circle : TTT.player.cross;
    }

    /**
     * Resets the winning stats internal counter and updates the UI.
     */
    resetWinStats() {
        this.game.stats.cross = 0;
        this.game.stats.circle = 0;
        this.game.stats.draw = 0;
        this.game.stats.crossElement.dataset.value = 0;
        this.game.stats.circleElement.dataset.value = 0;
        this.game.stats.drawElement.dataset.value = 0;
        this._consoleLog("Resetting winning statistics.");
    }

    /**
     * Formats a string before outputting it.
     * @param {string} str The string to be formatted and outputted.
     */
    _consoleLog(str) {
        let prefix = ">> TicTacToe : ";
        console.log(
            prefix + str.replace(/\n/g, "\n" +
                " ".repeat(prefix.length) + "> ")
        );
    }
}
