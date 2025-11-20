"use client";

import React from "react";

type Props = {
	variables: string[];
	selected: string;
	setSelected: (v: string) => void;
};

export default function VariableSelector({ variables, selected, setSelected }: Props) {
	return (
		<div className="flex items-center gap-3">
			<label className="text-sm text-gray-600">Variable:</label>
			<select
				value={selected}
				onChange={(e) => setSelected(e.target.value)}
				className="rounded-md border-gray-200 bg-white text-sm p-2"
			>
				<option value="all">All (partials)</option>
				{variables.length === 0 ? (
					<option value="x">x</option>
				) : (
					variables.map((v) => (
						<option key={v} value={v}>
							{v}
						</option>
					))
				)}
			</select>
		</div>
	);
}
