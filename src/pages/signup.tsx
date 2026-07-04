import React, { JSX, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import server from "../serverFuncs";

export default function SignUp(): JSX.Element {
	const navigate = useNavigate();

	useEffect(() => {
		document.title = "CodeNote | Sign Up";
	}, []);

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const formData = new FormData(e.currentTarget);
		const jsonObject = Object.fromEntries(formData.entries());

		if (
			jsonObject.password === jsonObject["confirm-password"] &&
			jsonObject.name &&
			jsonObject.username &&
			jsonObject.password
		) {
			delete jsonObject["confirm-password"];
			await server.setItem("user", JSON.stringify(jsonObject));
			await server.setItem("signedIn?", JSON.stringify(true));
			alert("Sign up successful!");
			navigate("/home");
		} else if (jsonObject.password !== jsonObject["confirm-password"]) {
			alert("Passwords do not match. Please try again.");
		} else {
			alert("Please fill in all fields.");
		}
	};

	return (
		<>
			<div className="container">
				<h2>Sign Up</h2>
				<form
					id="signup-form"
					className="account-form"
					onSubmit={handleSubmit}
				>
					<div className="form-input-group">
						<label htmlFor="signup-username-input">
							Username:{" "}
						</label>
						<input
							type="username"
							name="username"
							id="signup-username-input"
							placeholder="username..."
							required
						/>
					</div>
					<div className="form-input-group">
						<label htmlFor="signup-name-input">Name: </label>
						<input
							type="text"
							name="name"
							id="signup-name-input"
							placeholder="your name here..."
							required
						/>
					</div>
					<div className="form-input-group">
						<label htmlFor="signup-pswd-input">Password: </label>
						<input
							type="password"
							name="password"
							id="signup-pswd-input"
							placeholder="Your password..."
							required
						/>
					</div>
					<div className="form-input-group">
						<label htmlFor="signup-confirm-pswd-input">
							Confirm Password:{" "}
						</label>
						<input
							type="password"
							name="confirm-password"
							id="signup-confirm-pswd-input"
							placeholder="Your password..."
							required
						/>
					</div>
					<button type="submit" id="signup-submit-btn">
						Sign Up
					</button>
				</form>
			</div>
		</>
	);
}
