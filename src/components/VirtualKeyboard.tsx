"use client";

import React from "react";

type InsertKey = {
	display: string;
	value: string;
	caretOffset?: number; // negative means from end
};

type Props = {
	insertAtCursor: (text: string, caretOffset?: number) => void;
	backspace?: () => void;
	insertANS?: () => void;
	useUnicodeSuperscripts?: boolean;
};

const groups: { label?: string; keys: InsertKey[] }[] = [
	{
		keys: [
			{ display: "x", value: "x" },
			{ display: "y", value: "y" },
			{ display: "π", value: "pi" },
			{ display: "e", value: "e" },
			{ display: "ANS", value: "ans" },
		],
	},
	{
		keys: [
			{ display: "(", value: "(" },
			{ display: ")", value: ")" },
			{ display: "+", value: "+" },
			{ display: "-", value: "-" },
			{ display: "×", value: "*" },
			{ display: "÷", value: "/" },
		],
	},
	{
		label: "Powers",
		keys: [
			{ display: "^", value: "^" },
			{ display: "x²", value: "^2" },
			{ display: "x³", value: "^3" },
			{ display: "x^y", value: "^()", caretOffset: -1 },
		],
	},
	{
		label: "Functions",
		keys: [
			{ display: "sin", value: "sin()", caretOffset: -1 },
			{ display: "cos", value: "cos()", caretOffset: -1 },
			{ display: "tan", value: "tan()", caretOffset: -1 },
			{ display: "ln", value: "ln()", caretOffset: -1 },
			{ display: "log", value: "log()", caretOffset: -1 },
			{ display: "√", value: "sqrt()", caretOffset: -1 },
		],
	},
	{
		label: "Misc",
		keys: [
			{ display: "exp", value: "exp()", caretOffset: -1 },
			{ display: "|x|", value: "abs()", caretOffset: -1 },
			{ display: "π", value: "pi" },
			{ display: "e", value: "e" },
		],
	},
];

function toUnicodeSuperscript(s: string) {
	const map: Record<string, string> = {
		'0': '⁰',
		'1': '¹',
		'2': '²',
		'3': '³',
		'4': '⁴',
		'5': '⁵',
		'6': '⁶',
		'7': '⁷',
		'8': '⁸',
		'9': '⁹',
	};
	return s.split('').map(c => map[c] ?? c).join('');
}

export default function VirtualKeyboard({ insertAtCursor, backspace, insertANS, useUnicodeSuperscripts }: Props) {
	return (
		<div className="w-full bg-slate-50 rounded-lg p-3 shadow-sm border border-gray-100">
			{groups.map((g, gi) => (
				<div key={gi} className="mb-3">
					{g.label ? <div className="text-sm text-slate-500 mb-2">{g.label}</div> : null}
					<div className="grid grid-cols-6 gap-2">
									{g.keys.map((k, ki) => {
										const onClick = () => {
											let value = k.value;
											// if unicode superscripts requested and value is ^2, ^3 or ^()
											if (useUnicodeSuperscripts) {
												if (value === '^2') value = toUnicodeSuperscript('2');
												if (value === '^3') value = toUnicodeSuperscript('3');
												if (value === '^()') value = '⁽⁾';
											}
											insertAtCursor(value, k.caretOffset ?? 0);
										};

										return (
											<button
												key={ki}
												type="button"
												onClick={onClick}
												className="flex items-center justify-center px-2 py-2 bg-white border border-gray-200 rounded-md text-sm hover:bg-indigo-50 transition"
											>
												<span className="select-none">{k.display}</span>
											</button>
										);
									})}
					</div>
				</div>
			))}
						<div className="flex gap-2 mt-2">
							<button type="button" onClick={backspace} className="px-3 py-1 bg-white border border-gray-200 rounded-md hover:bg-red-50">⌫</button>
							<button type="button" onClick={insertANS} className="px-3 py-1 bg-white border border-gray-200 rounded-md hover:bg-gray-50">ANS</button>
						</div>
		</div>
	);
}
