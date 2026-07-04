import React, { useState, useEffect } from "react";
import server from "../serverFuncs";
import {
	BrowserRouter,
	Routes,
	Route,
	Link,
	useLocation,
	useNavigate,
} from "react-router-dom";
import Home from "../pages/home";
import About from "../pages/about";
import Root from "../pages/root";
import Project from "../pages/projects";
import Login from "../pages/login";
import SignUp from "../pages/signup";
import AddProject from "../pages/addProject";
import Contact from "../pages/contact";
import LogPage from "../pages/log";
import Logs from "../pages/logs";
import Account from "../pages/account";

export default function Router({ id }: { id?: string }) {
	return (
		<BrowserRouter>
			<NavBar id={id} />
			<Routes>
				<Route path="/" element={<Root />} id="nav-root-link" />
				<Route path="/home" element={<Home />} id="nav-home-link" />
				<Route path="/about" element={<About />} id="nav-about-link" />
				<Route
					path="/home/projects"
					element={<Project />}
					id="nav-project-link"
				/>
				<Route path="/home/projects/:title" element={<Project />} />
				<Route path="/login" element={<Login />} />
				<Route path="/signup" element={<SignUp />} />
				<Route path="/home/projects/add" element={<AddProject />} />
				<Route path="/contact" element={<Contact />} />
				<Route path="/home/projects/log/:title" element={<LogPage />} />
				<Route path="/home/projects/logs/:title" element={<Logs />} />
				<Route path="/home/account" element={<Account />} />
			</Routes>
		</BrowserRouter>
	);
}

function NavBar({ id }: { id?: string }) {
	const location = useLocation();
	const navigate = useNavigate();
	const [isSignedIn, setIsSignedIn] = useState(false);
	const [hasAccount, setHasAccount] = useState(false);

	// Check authentication status whenever location changes
	useEffect(() => {
		(async () => {
			const signedRaw = await server.getItem("signedIn?");
			const signedIn = JSON.parse(signedRaw ?? "false");
			const userRaw = await server.getItem("user");
			setIsSignedIn(signedIn);
			setHasAccount(!!userRaw && userRaw !== "{}");
		})();
	}, [location.pathname]);

	const locationsToAddAccBtns: string[] = ["/"];
	const addAccBtns: boolean = locationsToAddAccBtns.includes(
		location.pathname
	);
	const deleteAccBtn: boolean = ["/home", "/account"].includes(
		location.pathname
	);

	const handleLogout = async () => {
		await server.setItem("signedIn?", JSON.stringify(false));
		setIsSignedIn(false);
		alert("Logged out successfully!");
		navigate("/");
	};

	const handleDeleteAccount = async () => {
		const confirmation = window.confirm(
			"Are you sure you want to delete your account? This action cannot be undone."
		);
		if (confirmation) {
			await server.removeItem("user");
			await server.setItem("projects", "[]");
			await server.setItem("signedIn?", JSON.stringify(false));
			setIsSignedIn(false);
			setHasAccount(false);
			alert("Account deleted successfully.");
			navigate("/");
		} else {
			alert("Account deletion cancelled.");
			return;
		}
	};

	return (
		<nav id={id} className="main-nav">
			<ul>
				<li>
					<Link to="/">Root</Link>
				</li>
				<li>
					<Link to="/home">Home</Link>
				</li>
				<li>
					<Link to="/about">About</Link>
				</li>
				<li>
					<Link to="/home/projects">Projects</Link>
				</li>
				<li>
					<Link to="/contact">Contact</Link>
				</li>
				<li>
					<Link to="/home/account">Account</Link>
				</li>
				{addAccBtns && !isSignedIn && (
					<li>
						<ul className="acc-btns" id="acc-btns-ul">
							{hasAccount && (
								<li>
									<button
										id="login-btn"
										type="button"
										onClick={() => navigate("/login")}
									>
										Login
									</button>
								</li>
							)}
							{!hasAccount && (
								<li>
									<button
										id="signup-btn"
										type="button"
										onClick={() => navigate("/signup")}
									>
										Sign Up
									</button>
								</li>
							)}
						</ul>
					</li>
				)}
				{isSignedIn && (
					<li>
						<button
							id="logout-btn"
							type="button"
							onClick={handleLogout}
							className="logout-btn"
						>
							Logout
						</button>
					</li>
				)}
				{deleteAccBtn && (
					<li>
						<button
							type="button"
							id="delete-acc-btn"
							className="delete-acc-btn"
							onClick={handleDeleteAccount}
						>
							Delete Account
						</button>
					</li>
				)}
			</ul>
		</nav>
	);
}
