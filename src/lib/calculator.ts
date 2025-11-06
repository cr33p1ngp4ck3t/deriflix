import nerdamer from "nerdamer";
import "nerdamer/all.min.js";

export interface CalcResult {
	success: boolean;
	result?: string | string[];
	error?: string;
}

function validateExpression(expr: string) {
	if (!expr || typeof expr !== "string") {
		throw new Error("Expression must be a non-empty string");
	}
	if (expr.includes("=")) {
		throw new Error("Use solve for equations");
	}
}

export function differentiate(expression: string): CalcResult {
	try {
		validateExpression(expression);
		const result = (nerdamer as any)(`diff(${expression}, x)`).toString();
		return { success: true, result };
	} catch (err) {
		return { success: false, error: err instanceof Error ? err.message : String(err) };
	}
}

export function integrate(expression: string): CalcResult {
	try {
		validateExpression(expression);
		const result = (nerdamer as any)(`integrate(${expression}, x)`).toString();
		return { success: true, result };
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
