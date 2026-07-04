import { useEffect } from "react";
import React from "react";

export default function Contact() {
	useEffect(() => {
		document.title = "CodeNote | Contact";
	}, []);

	return (
		<>
			<div className="container">
				<h1>Contact Us</h1>
				<p>
					Email:{" "}
					<a href="mailto:yizhoujiang11@gmail.com?subject=Contact%20CodeNote">
						yizhoujiang11@gmail.com
					</a>
				</p>
				<p>
					Outlook:{" "}
					<a href="mailto:yizhoujiang12@outlook.com?subject=Contact%20CodeNote">
						yizhoujiang12@outlook.com
					</a>
				</p>
				<p>
					Phone <a href="tel:+9710509677369">+971 050 967 7369</a>
				</p>
			</div>
		</>
	);
}
