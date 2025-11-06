"use client";

import { useState } from "react";
import Sidebar, { Operation } from "@/components/Sidebar";
import { differentiate, integrate, solve } from "@/lib/calculator";
import { BlockMath } from "react-katex";

export default function Home() {
	const [operation, setOperation] = useState<Operation>("differentiate");
	const [input, setInput] = useState("x^2 + 2*x");
	const [output, setOutput] = useState<string | string[]>("");
	const [error, setError] = useState<string | null>(null);

	function run() {
		setError(null);
		if (operation === "differentiate") {
			const res = differentiate(input);
			if (res.success) setOutput(res.result ?? "");
			else setError(res.error ?? "Error");
		} else if (operation === "integrate") {
			const res = integrate(input);
			if (res.success) setOutput(res.result ?? "");
			else setError(res.error ?? "Error");
		} else if (operation === "solve") {
			const res = solve(input);
			if (res.success) setOutput(res.result ?? []);
			else setError(res.error ?? "Error");
		}
	}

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
							{error ? (
								<div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-100">
									{error}
								</div>
							) : (
								<div className="p-6 bg-gray-50 rounded-lg border border-gray-200 overflow-x-auto">
									{Array.isArray(output)
										? output.map((sol, i) => (
												<div key={i} className="py-2 first:pt-0 last:pb-0">
													<BlockMath>{sol}</BlockMath>
												</div>
										  ))
										: output && <BlockMath>{output}</BlockMath>}
								</div>
							)}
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

