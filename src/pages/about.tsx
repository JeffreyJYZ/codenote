import React, { useEffect } from "react";

export default function About() {
	useEffect(() => {
		document.title = "CodeNote | About";
	}, []);

	return (
		<>
			<div className="container">
				<h1>About:</h1>
			</div>
		</>
	);
}
