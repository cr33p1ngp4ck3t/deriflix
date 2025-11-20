import nerdamer from "nerdamer";
import "nerdamer/all.min.js";

export interface CalcResult {
	success: boolean;
	// result may be a string, array of strings (solutions), or a map of variable->derivative
	result?: string | string[] | Record<string, string>;
	error?: string;
}

function isBalancedParens(s: string) {
	const stack: string[] = [];
	for (const ch of s) {
		if (ch === "(") stack.push(ch);
		if (ch === ")") {
			if (!stack.length) return false;
			stack.pop();
		}
	}
	return stack.length === 0;
}

function validateExpression(expr: string) {
	if (!expr || typeof expr !== "string") {
		throw new Error("Expression must be a non-empty string");
	}
	// forbid dangerous tokens that might indicate code injection attempts
	const forbidden = [
		"require\\b",
		"process\\b",
		"fs\\b",
		"window\\b",
		"document\\b",
		"eval\\b",
		"import\\b",
	];
	for (const f of forbidden) {
		const r = new RegExp(f, "i");
		if (r.test(expr)) throw new Error("Expression contains forbidden token");
	}
	if (!isBalancedParens(expr)) throw new Error("Unbalanced parentheses");
	// If it's an equation, prefer solve - caller may still decide
	if (expr.includes("=") && !/^[^=]+=\s*[^=]+$/.test(expr)) {
		throw new Error("Use solve for equations (provide a single =), e.g. x^2=4");
	}
}

// Detect candidate variables in an expression (simple heuristic)
export function detectVariables(expression: string): string[] {
	if (!expression || typeof expression !== "string") return [];
	// find function names (tokens followed by '(' ) to exclude
	const funcRe = /([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
	const funcs = new Set<string>();
	let m: RegExpExecArray | null;
	while ((m = funcRe.exec(expression))) {
		funcs.add(m[1]);
	}
	const tokens = expression.match(/[A-Za-z_][A-Za-z0-9_]*/g) || [];
	const exclude = new Set([...funcs, "pi", "e", "ans"]);
	const vars = new Set<string>();
	for (const t of tokens) {
		if (exclude.has(t)) continue;
		// skip if it's a known numeric-like token
		if (/^\d+$/.test(t)) continue;
		vars.add(t);
	}
	return Array.from(vars).sort();
}

export function differentiate(expression: string, variable?: string): CalcResult {
	try {
		validateExpression(expression);
		if (variable && variable !== "all") {
			const result = (nerdamer as any)(`diff(${expression}, ${variable})`).toString();
			return { success: true, result };
		}

		// if variable is 'all' or unspecified, compute partials for each detected variable
		const vars = detectVariables(expression);
		if (vars.length === 0) {
			// default to x
			const result = (nerdamer as any)(`diff(${expression}, x)`).toString();
			return { success: true, result };
		}

		const map: Record<string, string> = {};
		for (const v of vars) {
			try {
				map[v] = (nerdamer as any)(`diff(${expression}, ${v})`).toString();
			} catch (err) {
				map[v] = `error: ${err instanceof Error ? err.message : String(err)}`;
			}
		}
		return { success: true, result: map };
	} catch (err) {
		return { success: false, error: err instanceof Error ? err.message : String(err) };
	}
}

export function integrate(expression: string, variable: string | "all" = "x"): CalcResult {
	try {
		validateExpression(expression);
		if (variable && variable !== "all") {
			const result = (nerdamer as any)(`integrate(${expression}, ${variable})`).toString();
			return { success: true, result };
		}

		// integrate with respect to all detected variables (return map var->integral)
		const vars = detectVariables(expression);
		if (vars.length === 0) {
			const result = (nerdamer as any)(`integrate(${expression}, x)`).toString();
			return { success: true, result };
		}

		const map: Record<string, string> = {};
		for (const v of vars) {
			try {
				map[v] = (nerdamer as any)(`integrate(${expression}, ${v})`).toString();
			} catch (err) {
				map[v] = `error: ${err instanceof Error ? err.message : String(err)}`;
			}
		}
		return { success: true, result: map };
	} catch (err) {
		return { success: false, error: err instanceof Error ? err.message : String(err) };
	}
}

export function solve(equation: string, variable = "x"): CalcResult {
	try {
		if (!equation || typeof equation !== "string")
			throw new Error("Equation must be a non-empty string");
		if (!equation.includes("=")) equation = `${equation}=0`;
		const res = (nerdamer as any).solve(equation, variable);
		const solutions = res
			.toString()
			.replace(/\[|\]/g, "")
			.split(",")
			.map((s: string) => s.trim())
			.filter(Boolean);
		return { success: true, result: solutions };
	} catch (err) {
		return { success: false, error: err instanceof Error ? err.message : String(err) };
	}
}
