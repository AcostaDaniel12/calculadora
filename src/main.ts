console.log("TS cargado correctamente");

enum TokenType {
    Number = "Number",
    Plus = "Plus",
    Minus = "Minus",
    Star = "Star",
    Slash = "Slash",
    LParen = "LParen",
    RParen = "RParen",
    EOF = "EOF"
}

interface Token {
    type: TokenType;
    value?: number | string;
}

class Lexer {
    private text: string;
    private pos: number = 0;
    private currentChar: string | null;

    constructor(text: string) {
        this.text = text;
        this.currentChar = this.text[0] ?? null;
    }

    private advance(): void {
        this.pos++;
        this.currentChar = this.text[this.pos] ?? null;
    }

    private skipWhitespace(): void {
        while (this.currentChar !== null && /\s/.test(this.currentChar)) {
            this.advance();
        }
    }

    private number(): Token {
        let result = "";
        while (this.currentChar !== null && /[0-9.]/.test(this.currentChar)) {
            result += this.currentChar;
            this.advance();
        }

        if ((result.match(/\./g) || []).length > 1)
            throw new Error(`Número mal formado: ${result}`);

        return { type: TokenType.Number, value: parseFloat(result) };
    }

    public getNextToken(): Token {
        while (this.currentChar !== null) {

            if (/\s/.test(this.currentChar)) {
                this.skipWhitespace();
                continue;
            }

            if (/[0-9]/.test(this.currentChar)) {
                return this.number();
            }

            if (this.currentChar === "+") { this.advance(); return { type: TokenType.Plus }; }
            if (this.currentChar === "-") { this.advance(); return { type: TokenType.Minus }; }
            if (this.currentChar === "*") { this.advance(); return { type: TokenType.Star }; }
            if (this.currentChar === "/") { this.advance(); return { type: TokenType.Slash }; }
            if (this.currentChar === "(") { this.advance(); return { type: TokenType.LParen }; }
            if (this.currentChar === ")") { this.advance(); return { type: TokenType.RParen }; }

            throw new Error(`Carácter inválido: ${this.currentChar}`);
        }

        return { type: TokenType.EOF };
    }
}

class Parser {
    private lexer: Lexer;
    private currentToken: Token;

    constructor(lexer: Lexer) {
        this.lexer = lexer;
        this.currentToken = this.lexer.getNextToken();
    }

    private eat(type: TokenType): void {
        if (this.currentToken.type === type)
            this.currentToken = this.lexer.getNextToken();
        else
            throw new Error(`Se esperaba ${type} y llegó ${this.currentToken.type}`);
    }

    private factor(): number {
        const token = this.currentToken;

        if (token.type === TokenType.Number) {
            this.eat(TokenType.Number);
            return token.value as number;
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

    private term(): number {
        let result = this.factor();

        while (
            this.currentToken.type === TokenType.Star ||
            this.currentToken.type === TokenType.Slash
        ) {
            if (this.currentToken.type === TokenType.Star) {
                this.eat(TokenType.Star);
                result *= this.factor();
            } else {
                this.eat(TokenType.Slash);
                const divisor = this.factor();
                if (divisor === 0) throw new Error("División entre cero");
                result /= divisor;
            }
        }

        return result;
    }

    private expr(): number {
        let result = this.term();

        while (
            this.currentToken.type === TokenType.Plus ||
            this.currentToken.type === TokenType.Minus
        ) {
            if (this.currentToken.type === TokenType.Plus) {
                this.eat(TokenType.Plus);
                result += this.term();
            } else {
                this.eat(TokenType.Minus);
                result -= this.term();
            }
        }

        return result;
    }

    public parse(): number {
        const result = this.expr();

        if (this.currentToken.type !== TokenType.EOF)
            throw new Error("Tokens sobrantes en la expresión.");

        return result;
    }
}

function evaluateExpression(text: string): number {
    const lexer = new Lexer(text);
    const parser = new Parser(lexer);
    return parser.parse();
}

document.addEventListener("DOMContentLoaded", () => {
    console.log("Main.ts ejecutado y cargado correctamente");

    const input = document.getElementById("expression") as HTMLInputElement;
    const resultDiv = document.getElementById("result") as HTMLDivElement;
    const btn = document.getElementById("btn-calculate") as HTMLButtonElement;

    btn.addEventListener("click", () => {
        const text = input.value.trim();

        try {
            const value = evaluateExpression(text);
            resultDiv.textContent = `Resultado: ${value}`;
            resultDiv.className = "result ok";
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Error desconocido";
            resultDiv.textContent = `Error: ${msg}`;
            resultDiv.className = "result error";
        }
    });
});
