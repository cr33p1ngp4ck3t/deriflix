"use client";

import React from "react";
import "katex/dist/katex.min.css";
import { BlockMath } from "react-katex";

type Props = {
	output?: string | string[] | Record<string, string>;
	error?: string | null;
};

function convertToTeX(expr: string) {
	if (!expr) return "";
	let s = expr;
	s = s.replace(/\*\*/g, "^");
	s = s.replace(/\*/g, " \\cdot ");
	s = s.replace(/\b(sin|cos|tan|sec|csc|cot|arcsin|arccos|arctan|log|ln|exp|sqrt)\b/g, "\\\\$1");
	s = s.replace(/\\sqrt\(([^)]+)\)/g, "\\\\sqrt{$1}");
	s = s.replace(/\^\(([^)]+)\)/g, "^{$1}");
	s = s.replace(/\^([a-zA-Z0-9]+)/g, "^{$1}");
	s = s.replace(/d\/dx\s*([A-Za-z0-9\^\+\-\*\/]+)/g, "\\\\frac{d}{dx} $1");
	s = s.replace(
		/∂\/∂([a-z])\s*([A-Za-z0-9\^\+\-\*\/]+)/g,
		"\\\\frac{\\\\partial}{\\\\partial $1} $2"
	);
	s = s.replace(/∫\s*([A-Za-z0-9\^\+\-\*\/]+)\s*dx/g, "\\\\int $1 \\\\, dx");

	return s;
}

export default function ResultDisplay({ output, error }: Props) {
	if (error) {
		return (
			<div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-100">
				{error}
			</div>
		);
	}

	if (!output) return <div className="text-sm text-gray-500">No result yet</div>;

	if (Array.isArray(output)) {
		return (
			<div className="space-y-2">
				{output.map((s, i) => (
					<div key={i} className="p-2 bg-white border rounded">
						<BlockMath>{convertToTeX(s)}</BlockMath>
					</div>
				))}
			</div>
		);
	}

	if (typeof output === "object") {
		return (
			<div className="space-y-3">
				{Object.entries(output).map(([v, expr]) => (
					<div key={v}>
						<div className="text-sm font-semibold">{v}:</div>
						<div className="p-2 bg-white border rounded">
							<BlockMath>{convertToTeX(expr)}</BlockMath>
						</div>
					</div>
				))}
			</div>
		);
	}

	return (
		<div className="p-2 bg-white border rounded">
			<BlockMath>{convertToTeX(output)}</BlockMath>
		</div>
	);
}
