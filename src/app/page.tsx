"use client";

import { useState, useRef, useEffect } from "react";
import Sidebar, { Operation } from "@/components/Sidebar";
import { differentiate, integrate, solve, detectVariables } from "@/lib/calculator";
import VirtualKeyboard from "@/components/VirtualKeyboard";
import VariableSelector from "@/components/VariableSelector";
import ResultDisplay from "@/components/ResultDisplay";

export default function Home() {
	const [operation, setOperation] = useState<Operation>("differentiate");
	const [input, setInput] = useState("x^2 + 2*x");
	const [output, setOutput] = useState<string | string[] | Record<string, string>>("");
	const [error, setError] = useState<string | null>(null);

	const textareaRef = useRef<HTMLTextAreaElement | null>(null);
	const [ansValue, setAnsValue] = useState<string>("");
	const [useUnicodeSuperscripts, setUseUnicodeSuperscripts] = useState<boolean>(false);
	const [flash, setFlash] = useState(false);

	// multi-variable support
	const [variables, setVariables] = useState<string[]>([]);
	const [selectedVar, setSelectedVar] = useState<string>("all");

	// update detected variables as user types (debounced)
	useEffect(() => {
		const t = setTimeout(() => setVariables(detectVariables(input)), 250);
		return () => clearTimeout(t);
	}, [input]);

	function run() {
		setError(null);
		if (operation === "differentiate") {
			const res = differentiate(input, selectedVar ?? "all");
			if (res.success) {
				setOutput(res.result ?? "");
				if (typeof res.result === "object")
					setAnsValue(Object.values(res.result).join(", "));
				else setAnsValue(String(res.result ?? ""));
			} else setError(res.error ?? "Error");
		} else if (operation === "integrate") {
			const res = integrate(input, selectedVar === "all" ? "x" : selectedVar);
			if (res.success) {
				setOutput(res.result ?? "");
				setAnsValue(String(res.result ?? ""));
			} else setError(res.error ?? "Error");
		} else if (operation === "solve") {
			const res = solve(input);
			if (res.success) {
				setOutput(res.result ?? []);
				setAnsValue(
					Array.isArray(res.result) ? res.result.join(", ") : String(res.result ?? "")
				);
			} else setError(res.error ?? "Error");
		}
	}

	const insertAtCursor = (text: string, caretOffset = 0) => {
		const el = textareaRef.current;
		if (!el) {
			setInput((v) => v + text);
			return;
		}
		const start = el.selectionStart ?? 0;
		const end = el.selectionEnd ?? 0;
		const before = input.slice(0, start);
		const after = input.slice(end);
		const newVal = before + text + after;
		setInput(newVal);

		let caretPos = start + text.length + caretOffset;
		if (caretOffset < 0) {
			caretPos = start + text.length + caretOffset;
		}
		if (caretPos < 0) caretPos = 0;

		requestAnimationFrame(() => {
			el.focus();
			try {
				el.setSelectionRange(caretPos, caretPos);
				setFlash(true);
				setTimeout(() => setFlash(false), 220);
			} catch (e) {
				// ignore
			}
		});
	};

	const backspace = () => {
		const el = textareaRef.current;
		if (!el) return;
		const start = el.selectionStart ?? 0;
		const end = el.selectionEnd ?? 0;
		if (start !== end) {
			const before = input.slice(0, start);
			const after = input.slice(end);
			setInput(before + after);
			requestAnimationFrame(() => el.setSelectionRange(start, start));
			return;
		}
		if (start === 0) return;
		const before = input.slice(0, start - 1);
		const after = input.slice(end);
		const newVal = before + after;
		setInput(newVal);
		requestAnimationFrame(() => el.setSelectionRange(start - 1, start - 1));
	};

	const insertANS = () => {
		if (!ansValue) return;
		insertAtCursor(ansValue);
	};

	// use ResultDisplay component to render results (array, map or string)

	return (
		<div className="min-h-screen flex bg-gray-50">
			<Sidebar operation={operation} setOperation={setOperation} />
			<main className="flex-1 p-8">
				<div className="max-w-4xl mx-auto">
					<h1 className="text-3xl font-bold mb-8 text-gray-900">Calculus Calculator</h1>

					<div className="space-y-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
						<div>
							<label className="block text-sm font-semibold text-gray-700 mb-2">
								Expression / Equation
							</label>
							<textarea
								value={input}
								onChange={(e) => setInput(e.target.value)}
								rows={3}
								className="w-full rounded-lg border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-colors font-mono p-3"
								placeholder="Enter your expression here..."
							/>

							{/* Virtual keyboard and options */}
							<div className="mt-3 flex items-center gap-4">
								<label className="inline-flex items-center gap-2 text-sm">
									<input
										type="checkbox"
										className="form-checkbox"
										checked={useUnicodeSuperscripts}
										onChange={(e) =>
											setUseUnicodeSuperscripts(e.target.checked)
										}
									/>
									<span>Use Unicode superscripts for powers</span>
								</label>
							</div>

							<VirtualKeyboard
								insertAtCursor={insertAtCursor}
								backspace={backspace}
								insertANS={insertANS}
								useUnicodeSuperscripts={useUnicodeSuperscripts}
							/>
						</div>

						<div className="mt-4 flex items-center justify-between gap-4">
							<div>
								<VariableSelector
									variables={variables}
									selected={selectedVar}
									setSelected={setSelectedVar}
								/>
							</div>
						</div>

						<div className="flex items-center justify-between">
							<button
								onClick={run}
								className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
							>
								Calculate
							</button>
							<div className="text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
								Mode: <strong className="text-indigo-700 ml-1">{operation}</strong>
							</div>
						</div>

						<div className="mt-6">
							<h2 className="text-lg font-semibold text-gray-900 mb-3">Result</h2>
							<div className="p-6 bg-gray-50 rounded-lg border border-gray-200 overflow-x-auto">
								<ResultDisplay output={output} error={error} />
							</div>
						</div>
					</div>

					<div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
						<h3 className="font-semibold text-gray-900 mb-3">Tips</h3>
						<ul className="space-y-2 text-gray-600">
							<li className="flex items-center">
								<span className="text-indigo-500 mr-2">•</span>
								Use variable x for calculus operations
							</li>
							<li className="flex items-center">
								<span className="text-indigo-500 mr-2">•</span>
								For solving equations, include = or it'll assume =0
							</li>
							<li className="flex items-center">
								<span className="text-indigo-500 mr-2">•</span>
								Examples: x^2 + 2*x, sin(x), exp(x)
							</li>
						</ul>
					</div>
				</div>
			</main>
		</div>
	);
}

