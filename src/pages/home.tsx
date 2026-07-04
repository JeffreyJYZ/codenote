import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import server from "../serverFuncs";

export default function Home() {
	const navigate = useNavigate();
	const hasChecked = useRef(false);

	useEffect(() => {
		if (hasChecked.current) return; // Prevent double execution
		hasChecked.current = true;

		(async () => {
			const signedIn = await server.getItem("signedIn?");

			if (!signedIn || JSON.parse(signedIn) === false) {
				await server.setItem("signedIn?", JSON.stringify(false));
				alert(
					"You are not signed in! Please sign in to access the homepage."
				);
				navigate("/");
			}
		})();
	}, [navigate]);

	useEffect(() => {
		document.title = "CodeNote | Home";
	}, []);

	return (
		<>
			<div className="container">
				<h1>Home</h1>
			</div>
		</>
	);
}
