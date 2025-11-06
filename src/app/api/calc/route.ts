import nerdamer from "nerdamer";
import "nerdamer/all.min.js";

type CalcRequest = {
	expression: string;
	operation: "differentiate" | "integrate" | "solve";
	variable?: string;
};

async function differentiate(expression: string) {
	const result = (nerdamer as any)(`diff(${expression}, x)`).toString();
	return result;
}

async function integrate(expression: string) {
	const result = (nerdamer as any)(`integrate(${expression}, x)`).toString();
	return result;
}

async function solveExpression(equation: string, variable = "x") {
	if (!equation.includes("=")) equation = `${equation}=0`;
	const res = (nerdamer as any).solve(equation, variable);
	const solutions = res
		.toString()
		.replace(/\[|\]/g, "")
		.split(",")
		.map((s: string) => s.trim())
		.filter(Boolean);
	return solutions;
}

export async function POST(request: Request) {
	try {
		const body: CalcRequest = await request.json();
		const { expression, operation, variable } = body;
		if (!expression)
			return new Response(
				JSON.stringify({ success: false, error: "No expression provided" }),
				{ status: 400 }
			);

		switch (operation) {
			case "differentiate": {
				const result = await differentiate(expression);
				return new Response(JSON.stringify({ success: true, result }), { status: 200 });
			}
			case "integrate": {
				const result = await integrate(expression);
				return new Response(JSON.stringify({ success: true, result }), { status: 200 });
			}
			case "solve": {
				const result = await solveExpression(expression, variable);
				return new Response(JSON.stringify({ success: true, result }), { status: 200 });
			}
			default:
				return new Response(
					JSON.stringify({ success: false, error: "Invalid operation" }),
					{ status: 400 }
				);
		}
	} catch (err) {
		return new Response(
			JSON.stringify({
				success: false,
				error: err instanceof Error ? err.message : String(err),
			}),
			{ status: 500 }
		);
	}
}
