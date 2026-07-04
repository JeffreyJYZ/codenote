import React from "react";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ProjectType } from "./projects";
import server from "../serverFuncs";

export default function AddProject() {
	const navigate = useNavigate();
	const hasChecked = useRef(false);

	useEffect(() => {
		document.title = "CodeNote | Add Project";
	}, []);

	useEffect(() => {
		if (hasChecked.current) return; // Prevent double execution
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

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();

		const entries = Object.fromEntries(
			new FormData(e.currentTarget).entries()
		) as Record<string, unknown>;

		const title = (entries.title as string | undefined)?.trim() ?? "";
		const description =
			(entries.description as string | undefined)?.trim() ?? "";
		const localLocation =
			(entries.localLocation as string | undefined)?.trim() ?? undefined;

		if (!title) {
			alert("Title is required");
			return;
		}

		const raw = await server.getItem("projects");
		const existingProjects = JSON.parse(raw ?? "[]") as ProjectType[];

		const normalizedTitle = title
			.normalize("NFC")
			.replace(/\s+/g, " ")
			.trim()
			.toLocaleLowerCase();

		const duplicate = existingProjects.some((proj) => {
			const existingTitle = (proj.title ?? "").toString();
			const normalizedExisting = existingTitle
				.normalize("NFC")
				.replace(/\s+/g, " ")
				.trim()
				.toLocaleLowerCase();
			return normalizedExisting === normalizedTitle;
		});

		if (duplicate) {
			alert("This project already exists!");
			navigate("/home/projects");
			return;
		}

		const newProject: ProjectType = {
			title,
			description,
			localLocation,
			createdTime: new Date().toDateString(),
		};

		// parse tags from form entries (optional)
		const tagsRaw = (entries.tags as string | undefined) ?? "";
		const tags = tagsRaw
			.split(",")
			.map((t) => t.trim())
			.filter((t) => t.length > 0);
		if (tags.length > 0) newProject.tags = tags;

		existingProjects.push(newProject);
		await server.setItem("projects", JSON.stringify(existingProjects));
		alert("Project added successfully!");
		navigate("/home/projects");
	}

	return (
		<>
			<div className="container">
				<h1>Add Project</h1>
				<form
					onSubmit={handleSubmit}
					id="add-proj-form"
					className="account-form"
				>
					<div className="form-input-group">
						<label htmlFor="add-proj-title-input">Title: </label>
						<input
							type="text"
							placeholder="title"
							id="add-proj-title-input"
							name="title"
							required
						/>
					</div>
					<div className="form-input-group">
						<label htmlFor="add-proj-description-txtarea">
							Description:{" "}
						</label>
						<textarea
							placeholder="description"
							id="add-proj-description-txtarea"
							name="description"
							required
						></textarea>
					</div>
					<div className="form-input-group">
						<label htmlFor="add-proj-local-location-input">
							Local Location (optional!):{" "}
						</label>
						<input
							type="text"
							placeholder="local location"
							name="localLocation"
						/>
					</div>
					<div className="form-input-group">
						<label htmlFor="add-proj-tags-input">
							Tags (comma-separated):{" "}
						</label>
						<input
							type="text"
							placeholder="tag1, tag2"
							id="add-proj-tags-input"
							name="tags"
						/>
					</div>
					<button type="submit" id="add-proj-btn">
						Add Project
					</button>
				</form>
			</div>
		</>
	);
}
