import React, { JSX, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import server from "../serverFuncs";

export default function Login(): JSX.Element {
	const navigate = useNavigate();

	useEffect(() => {
		document.title = "CodeNote | Login";
	}, []);

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const formData = new FormData(e.currentTarget);
		const jsonObject = Object.fromEntries(formData.entries());

		const raw = await server.getItem("user");
		const localStorageUser = JSON.parse(raw ?? "{}");

		if (
			jsonObject.username === localStorageUser.username &&
			jsonObject.password === localStorageUser.password
		) {
			await server.setItem("signedIn?", JSON.stringify(true));
			alert("Login successful!");
			navigate("/home");
		} else {
			alert("Invalid username or password. Please try again.");
		}
	};

	return (
		<>
			<div className="container" id="login-container">
				<h1>Login</h1>
				<form
					id="login-form"
					className="account-form"
					onSubmit={handleSubmit}
				>
					<div
						className="form-input-group"
						id="login-username-input-group"
					>
						<label htmlFor="login-username-input">Username: </label>
						<input
							type="username"
							placeholder="username..."
							name="username"
							id="login-username-input"
							required
						/>
					</div>
					<div className="form-input-group">
						<label htmlFor="login-pswd-input">Password: </label>
						<input
							type="password"
							placeholder="enter your password..."
							id="login-pswd-input"
							name="password"
							required
						/>
					</div>
					<button type="submit" id="login-submit-btn">
						Login
					</button>
				</form>
			</div>
		</>
	);
}
