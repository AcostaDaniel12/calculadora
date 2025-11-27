"use strict";
console.log("TS cargado correctamente");
var TokenType;
(function (TokenType) {
    TokenType["Number"] = "Number";
    TokenType["Plus"] = "Plus";
    TokenType["Minus"] = "Minus";
    TokenType["Star"] = "Star";
    TokenType["Slash"] = "Slash";
    TokenType["LParen"] = "LParen";
    TokenType["RParen"] = "RParen";
    TokenType["EOF"] = "EOF";
})(TokenType || (TokenType = {}));
class Lexer {
    constructor(text) {
        var _a;
        this.pos = 0;
        this.text = text;
        this.currentChar = (_a = this.text[0]) !== null && _a !== void 0 ? _a : null;
    }
    advance() {
        var _a;
        this.pos++;
        this.currentChar = (_a = this.text[this.pos]) !== null && _a !== void 0 ? _a : null;
    }
    skipWhitespace() {
        while (this.currentChar !== null && /\s/.test(this.currentChar)) {
            this.advance();
        }
    }
    number() {
        let result = "";
        while (this.currentChar !== null && /[0-9.]/.test(this.currentChar)) {
            result += this.currentChar;
            this.advance();
        }
        if ((result.match(/\./g) || []).length > 1)
            throw new Error(`Número mal formado: ${result}`);
        return { type: TokenType.Number, value: parseFloat(result) };
    }
    getNextToken() {
        while (this.currentChar !== null) {
            if (/\s/.test(this.currentChar)) {
                this.skipWhitespace();
                continue;
            }
            if (/[0-9]/.test(this.currentChar)) {
                return this.number();
            }
            if (this.currentChar === "+") {
                this.advance();
                return { type: TokenType.Plus };
            }
            if (this.currentChar === "-") {
                this.advance();
                return { type: TokenType.Minus };
            }
            if (this.currentChar === "*") {
                this.advance();
                return { type: TokenType.Star };
            }
            if (this.currentChar === "/") {
                this.advance();
                return { type: TokenType.Slash };
            }
            if (this.currentChar === "(") {
                this.advance();
                return { type: TokenType.LParen };
            }
            if (this.currentChar === ")") {
                this.advance();
                return { type: TokenType.RParen };
            }
            throw new Error(`Carácter inválido: ${this.currentChar}`);
        }
        return { type: TokenType.EOF };
    }
}
class Parser {
    constructor(lexer) {
        this.lexer = lexer;
        this.currentToken = this.lexer.getNextToken();
    }
    eat(type) {
        if (this.currentToken.type === type)
            this.currentToken = this.lexer.getNextToken();
        else
            throw new Error(`Se esperaba ${type} y llegó ${this.currentToken.type}`);
    }
    factor() {
        const token = this.currentToken;
        if (token.type === TokenType.Number) {
            this.eat(TokenType.Number);
            return token.value;
        }
        if (token.type === TokenType.LParen) {
            this.eat(TokenType.LParen);
            const result = this.expr();
            this.eat(TokenType.RParen);
            return result;
        }
        if (token.type === TokenType.Plus) {
            this.eat(TokenType.Plus);
            return +this.factor();
        }
        if (token.type === TokenType.Minus) {
            this.eat(TokenType.Minus);
            return -this.factor();
        }
        throw new Error("Factor inválido");
    }
    term() {
        let result = this.factor();
        while (this.currentToken.type === TokenType.Star ||
            this.currentToken.type === TokenType.Slash) {
            if (this.currentToken.type === TokenType.Star) {
                this.eat(TokenType.Star);
                result *= this.factor();
            }
            else {
                this.eat(TokenType.Slash);
                const divisor = this.factor();
                if (divisor === 0)
                    throw new Error("División entre cero");
                result /= divisor;
            }
        }
        return result;
    }
    expr() {
        let result = this.term();
        while (this.currentToken.type === TokenType.Plus ||
            this.currentToken.type === TokenType.Minus) {
            if (this.currentToken.type === TokenType.Plus) {
                this.eat(TokenType.Plus);
                result += this.term();
            }
            else {
                this.eat(TokenType.Minus);
                result -= this.term();
            }
        }
        return result;
    }
    parse() {
        const result = this.expr();
        if (this.currentToken.type !== TokenType.EOF)
            throw new Error("Tokens sobrantes en la expresión.");
        return result;
    }
}
function evaluateExpression(text) {
    const lexer = new Lexer(text);
    const parser = new Parser(lexer);
    return parser.parse();
}
document.addEventListener("DOMContentLoaded", () => {
    console.log("Main.ts ejecutado y cargado correctamente");
    const input = document.getElementById("expression");
    const resultDiv = document.getElementById("result");
    const btn = document.getElementById("btn-calculate");
    btn.addEventListener("click", () => {
        const text = input.value.trim();
        try {
            const value = evaluateExpression(text);
            resultDiv.textContent = `Resultado: ${value}`;
            resultDiv.className = "result ok";
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : "Error desconocido";
            resultDiv.textContent = `Error: ${msg}`;
            resultDiv.className = "result error";
        }
    });
});
