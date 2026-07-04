import React, { useEffect, useState } from "react";
import { ProjectType } from "./projects";
import server from "../serverFuncs";

interface User {
	username: string;
	name: string;
	password: string;
}

export default function Account(): React.JSX.Element {
	const [user, setUser] = useState({} as User);
	const [projects, setProjects] = useState([] as ProjectType[]);
	const [showPassword, setShowPassword] = useState(false);

	useEffect(() => {
		(async () => {
			const raw = await server.getItem("user");
			const jsonObject = JSON.parse(raw ?? "{}") as User;
			setUser(jsonObject);
		})();
	}, []);

	useEffect(() => {
		(async () => {
			const raw = await server.getItem("projects");
			const jsonObject = JSON.parse(raw ?? "[]") as ProjectType[];
			setProjects(jsonObject);
		})();
	}, []);

	return (
		<div className="container">
			<h1>Account</h1>
			<div id="acc-container">
				<div className="acc-info-p">
					<p id="username-p">Username: {user.username}</p>
					<p id="name-p">Name: {user.name}</p>
					<p id="password-p">
						Password: {showPassword ? user.password : "••••••••"}
					</p>
					<button
						id="hide-view-pswd-btn-acc-info"
						onClick={() => setShowPassword(!showPassword)}
					>
						{showPassword ? "hide" : "view"}
					</button>
				</div>
				<a href="/home/projects" id="view-all-projs-a">
					View All Projects
				</a>
				<div className="projects-info">
					<ul id="projs-info-ul">
						{projects.length === 0 ? (
							<li>
								No projects found.{" "}
								<a
									href="/home/projects/add"
									className="add-proj-a"
								>
									Add
								</a>{" "}
								a new project!
							</li>
						) : (
							projects.map((proj) => (
								<li
									key={proj.title}
									onClick={() => {
										window.location.href = `/home/projects/${encodeURIComponent(
											proj.title
										)}`;
									}}
								>
									<h2>{proj.title}</h2>
									<p>
										<b>{proj.description}</b>
									</p>
									{proj.tags && proj.tags.length > 0 && (
										<div className="proj-tags center-align">
											{proj.tags.map((tag) => (
												<span
													key={tag}
													className="proj-tag"
												>
													{tag}
												</span>
											))}
										</div>
									)}
									{proj.localLocation && (
										<p className="proj-local-location-p">
											<i>{proj.localLocation}</i>
										</p>
									)}
									<p className="proj-created-time-p">
										Created: {proj.createdTime}
									</p>
								</li>
							))
						)}
					</ul>
				</div>
			</div>
		</div>
	);
}
