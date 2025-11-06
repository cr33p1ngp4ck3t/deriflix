"use client";

import React from "react";

export type Operation = "differentiate" | "integrate" | "solve";

interface SidebarProps {
	operation: Operation;
	setOperation: (op: Operation) => void;
}

export default function Sidebar({ operation, setOperation }: SidebarProps) {
	return (
		<aside className="w-72 bg-white border-r border-gray-200 shadow-sm h-full">
			<div className="p-6">
				<h2 className="text-2xl font-bold text-gray-900">Deriviflix</h2>
				<p className="text-sm text-gray-500 mt-1">Symbolic Math Calculator</p>

				<nav className="mt-8 flex flex-col space-y-2">
					<button
						className={`text-left px-4 py-3 rounded-lg font-medium transition-all ${
							operation === "differentiate"
								? "bg-indigo-600 text-white shadow-sm"
								: "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
						}`}
						onClick={() => setOperation("differentiate")}
					>
						<div className="font-semibold">Differentiate</div>
						<div
							className={`text-sm mt-0.5 ${
								operation === "differentiate" ? "text-indigo-100" : "text-gray-500"
							}`}
						>
							Find the derivative d/dx
						</div>
					</button>
					<button
						className={`text-left px-4 py-3 rounded-lg font-medium transition-all ${
							operation === "integrate"
								? "bg-indigo-600 text-white shadow-sm"
								: "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
						}`}
						onClick={() => setOperation("integrate")}
					>
						<div className="font-semibold">Integrate</div>
						<div
							className={`text-sm mt-0.5 ${
								operation === "integrate" ? "text-indigo-100" : "text-gray-500"
							}`}
						>
							Find the indefinite integral
						</div>
					</button>
					<button
						className={`text-left px-4 py-3 rounded-lg font-medium transition-all ${
							operation === "solve"
								? "bg-indigo-600 text-white shadow-sm"
								: "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
						}`}
						onClick={() => setOperation("solve")}
					>
						<div className="font-semibold">Solve</div>
						<div
							className={`text-sm mt-0.5 ${
								operation === "solve" ? "text-indigo-100" : "text-gray-500"
							}`}
						>
							Find equation roots
						</div>
					</button>
				</nav>

				<div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
					<h3 className="font-medium text-gray-900">Quick Help</h3>
					<ul className="mt-2 text-sm space-y-1 text-gray-600">
						<li>• Use x as the variable</li>
						<li>• Support for trig functions</li>
						<li>• Exponentials & logarithms</li>
					</ul>
				</div>
			</div>
		</aside>
	);
}
