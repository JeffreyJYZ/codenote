import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ProjectType } from "./projects";
import server from "../serverFuncs";

export default function LogPage() {
	const { title } = useParams<{ title: string }>();
	const hasChecked = useRef(false);
	const navigate = useNavigate();
	const [projects, setProjects] = useState<ProjectType[]>([]);
	const [selectedProject, setSelectedProject] = useState<ProjectType | null>(
		null
	);

	useEffect(() => {
		document.title = `CodeNote | Log - ${
			title ? decodeURIComponent(title) : ""
		}`;
	}, [title]);

	useEffect(() => {
		if (hasChecked.current) return;
		hasChecked.current = true;

		(async () => {
			const signedIn = await server.getItem("signedIn?");

			if (!signedIn || JSON.parse(signedIn) === false) {
				await server.setItem("signedIn?", JSON.stringify(false));
				alert(
					"You are not signed in! Please sign in to access the projects-page."
				);
				navigate("/");
			}
		})();
	}, [navigate]);

	useEffect(() => {
		(async () => {
			const raw = await server.getItem("projects");
			const loadedProjects = JSON.parse(raw ?? "[]") as ProjectType[];
			setProjects(loadedProjects);
		})();
	}, []);

	// Update selected project when route param or projects change
	useEffect(() => {
		if (!title) {
			setSelectedProject(null);
			return;
		}

		const decodedTitle = decodeURIComponent(title);
		const found = projects.find((p) => p.title === decodedTitle) ?? null;
		setSelectedProject(found);
	}, [title, projects]);

	const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		// Capture the form element reference because React pools SyntheticEvent
		const form = e.currentTarget as HTMLFormElement;
		if (!selectedProject) return;

		const formData = new FormData(e.currentTarget);
		const logContent = formData.get("log-content") as string;
		if (!logContent) {
			alert("Log content cannot be empty.");
			return;
		}

		// create updated project object with the new log entry
		const updatedProject = ((): ProjectType => {
			const updatedLogs = { ...(selectedProject.logs ?? {}) } as Record<
				string,
				string
			>;
			updatedLogs[new Date().toLocaleString()] = logContent.trim();
			return { ...selectedProject, logs: updatedLogs } as ProjectType;
		})();

		const newProjects = projects.map((proj) =>
			proj.title === selectedProject.title ? updatedProject : proj
		);

		setSelectedProject(updatedProject);
		setProjects(newProjects);
		await server.setItem("projects", JSON.stringify(newProjects));
		alert("Log added successfully!");
		form.reset();
		navigate("/home/projects/" + encodeURIComponent(updatedProject.title));
		return;
	};

	if (!selectedProject)
		return (
			<div className="container">
				<h1>Project not found</h1>
				<button type="button" onClick={() => navigate(-1)}>
					Back
				</button>
			</div>
		);
	else
		return (
			<>
				<div className="container">
					<h2>{selectedProject.title}</h2>
					<form onSubmit={handleFormSubmit}>
						<textarea
							name="log-content"
							id="log-content-txtarea"
							placeholder="Your log here..."
							className="log-textarea"
						></textarea>
						<button type="submit" className="form-submit-btn">
							Submit
						</button>
					</form>
				</div>
			</>
		);
}
