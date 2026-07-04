import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import server from "../serverFuncs";

export interface ProjectType {
	title: string;
	description: string;
	logs?: Record<string, string>;
	tags?: string[];
	localLocation?: string;
	createdTime: string;
}

export default function Project() {
	const navigate = useNavigate();
	const { title } = useParams<{ title?: string }>();
	const hasChecked = useRef(false);
	const [projects, setProjects] = useState<ProjectType[]>([]);
	const [selectedProject, setSelectedProject] = useState<ProjectType | null>(
		null
	);
	const [tagFilter, setTagFilter] = useState<string | null>(null);
	const [showDescription, setShowDescription] = useState(false);
	const [showLocalLocation, setShowLocalLocation] = useState(false);
	const [showEditTags, setShowEditTags] = useState(false);

	// UI state: search & sort
	const [searchTerm, setSearchTerm] = useState("");
	const [sortCriteria, setSortCriteria] = useState<"title" | "date">("title");
	const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

	// Load projects from server
	useEffect(() => {
		(async () => {
			if (hasChecked.current) return;
			hasChecked.current = true;

			try {
				const raw = await server.getItem("projects");
				const allProjects = JSON.parse(raw ?? "[]") as ProjectType[];

				// Normalize projects to ensure tags array exists
				const normalized = allProjects.map((p) => ({
					...p,
					tags: p.tags ?? [],
				}));

				setProjects(normalized);

				// If viewing a specific project, find and select it
				if (title) {
					const decodedTitle = decodeURIComponent(title);
					const found = normalized.find(
						(p) => p.title === decodedTitle
					);
					setSelectedProject(found ?? null);
				}
			} catch (err) {
				console.error("Failed to load projects:", err);
			}
		})();
	}, [title]);

	// Delete a project
	const handleDeleteProj = async (projectTitle: string) => {
		const confirmed = window.confirm(
			`Are you sure you want to delete "${projectTitle}"?`
		);
		if (!confirmed) return;

		const raw = await server.getItem("projects");
		const existingProjects = JSON.parse(raw ?? "[]") as ProjectType[];

		const updatedProjects = existingProjects.filter(
			(proj) => proj.title !== projectTitle
		);

		await server.setItem("projects", JSON.stringify(updatedProjects));
		setProjects(updatedProjects);
	};

	// Submit updated description
	const handleSubmitDescription = async (
		e: React.FormEvent<HTMLFormElement>
	) => {
		e.preventDefault();
		if (!selectedProject) return;
		const fd = new FormData(e.currentTarget as HTMLFormElement);
		const newDescription =
			(fd.get("newDescription") as string | null) ?? "";

		const updatedProject: ProjectType = {
			...selectedProject,
			description: newDescription.trim(),
		};

		const newProjects = projects.map((p) =>
			p.title === selectedProject.title ? updatedProject : p
		);

		setProjects(newProjects);
		setSelectedProject(updatedProject);
		await server.setItem("projects", JSON.stringify(newProjects));
		alert("Description updated");
		setShowDescription(false);
	};

	// Submit updated local location
	const handleSubmitLocalLocation = async (
		e: React.FormEvent<HTMLFormElement>
	) => {
		e.preventDefault();
		if (!selectedProject) return;
		const fd = new FormData(e.currentTarget as HTMLFormElement);
		const newLocal = (fd.get("newLocalLocation") as string | null) ?? "";

		const updatedProject: ProjectType = {
			...selectedProject,
			localLocation: newLocal.trim() || undefined,
		};

		const newProjects = projects.map((p) =>
			p.title === selectedProject.title ? updatedProject : p
		);

		setProjects(newProjects);
		setSelectedProject(updatedProject);
		await server.setItem("projects", JSON.stringify(newProjects));
		alert("Local location updated");
		setShowLocalLocation(false);
	};

	// Submit updated tags
	const handleSubmitTags = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!selectedProject) return;
		const confirmed = window.confirm(
			"Update tags for " + selectedProject!.title + "?"
		);
		if (!confirmed) return;
		const fd = new FormData(e.currentTarget as HTMLFormElement);
		const raw = (fd.get("newTags") as string | null) ?? "";
		const tags = raw
			.split(",")
			.map((t) => t.trim())
			.filter((t) => t.length > 0);

		const updatedProject: ProjectType = {
			...selectedProject,
			tags,
		};

		const newProjects = projects.map((p) =>
			p.title === selectedProject.title ? updatedProject : p
		);

		setProjects(newProjects);
		setSelectedProject(updatedProject);
		await server.setItem("projects", JSON.stringify(newProjects));
		alert("Tags updated");
		setShowEditTags(false);
	};

	// If a title param is present, render the project detail view
	if (title) {
		if (!selectedProject) {
			return (
				<div className="container">
					<h1>Project not found</h1>
					<button type="button" onClick={() => navigate(-1)}>
						Back
					</button>
				</div>
			);
		}

		return (
			<div className="container left-align">
				<h1 id="proj-title" className="word-break">
					{selectedProject.title}
				</h1>
				{selectedProject.tags && selectedProject.tags.length > 0 && (
					<div className="proj-tags">
						{selectedProject.tags.map((tag) => (
							<span key={tag} className="proj-tag">
								{tag}
							</span>
						))}
					</div>
				)}
				<hr />
				<p id="proj-description" className="word-break">
					{selectedProject.description}
				</p>
				<br />
				<hr />
				{selectedProject.localLocation && (
					<p className="proj-local-location-p">
						Stored in: {selectedProject.localLocation}
					</p>
				)}
				<p className="proj-created-time-p">
					Created: {selectedProject.createdTime}
				</p>
				<hr />
				{selectedProject.logs &&
					(function () {
						document.title = `CodeNote ${
							selectedProject.title.toLowerCase() === "codenote"
								? ""
								: `| ${selectedProject.title}`
						}`;
						return (
							<div>
								<br />
								<h2 className="logs-heading">
									<a
										href={`/home/projects/logs/${encodeURIComponent(
											selectedProject.title
										)}`}
										className="log-a"
									>
										Logs
									</a>
								</h2>
								<ul className="detail-logs-ul">
									{Object.entries(selectedProject.logs)
										.reverse()
										.map(([k, v]) => (
											<li
												key={k}
												className="detail-log-li"
											>
												<strong>{k}:</strong>
												<br />
												<p className="word-break">
													{v}
												</p>
											</li>
										))}
								</ul>
							</div>
						);
					})()}
				<div className="proj-btns">
					<button
						type="button"
						className="project-btns"
						onClick={() => {
							handleDeleteProj(selectedProject.title);
							navigate("/home/projects");
						}}
					>
						Delete
					</button>
					<button
						className="project-btns"
						type="button"
						onClick={() => navigate(-1)}
					>
						Back
					</button>
					<button
						type="button"
						className="project-btns"
						onClick={() =>
							navigate(
								`/home/projects/log/${encodeURIComponent(
									selectedProject.title
								)}`
							)
						}
					>
						Log Progress
					</button>
					<button
						type="button"
						className="project-btns"
						onClick={() => {
							setShowDescription(true);
							setShowLocalLocation(false);
						}}
					>
						Edit Description
					</button>
					<button
						type="button"
						className="project-btns"
						onClick={() => {
							setShowLocalLocation(true);
							setShowDescription(false);
						}}
					>
						Edit Local Location
					</button>
					<button
						type="button"
						className="project-btns"
						onClick={async () => {
							const newTitle = prompt(
								"What would you like to be your new title?"
							);
							if (!newTitle || !newTitle.trim()) {
								alert("Title cannot be empty");
								return;
							}

							const trimmedTitle = newTitle.trim();

							// Check for duplicates
							const duplicate = projects.some(
								(p) =>
									p.title.toLowerCase() ===
										trimmedTitle.toLowerCase() &&
									p.title !== selectedProject.title
							);

							if (duplicate) {
								alert(
									"A project with this title already exists"
								);
								return;
							}

							const updatedProject: ProjectType = {
								...selectedProject,
								title: trimmedTitle,
							};

							const newProjects = projects.map((p) =>
								p.title === selectedProject.title
									? updatedProject
									: p
							);

							setProjects(newProjects);
							setSelectedProject(updatedProject);
							await server.setItem(
								"projects",
								JSON.stringify(newProjects)
							);
							alert("Project title updated");
							navigate(
								`/home/projects/${encodeURIComponent(
									trimmedTitle
								)}`
							);
						}}
					>
						Edit title
					</button>
					<button
						type="button"
						className="project-btns"
						onClick={() => {
							setShowEditTags(true);
							setShowDescription(false);
							setShowLocalLocation(false);
						}}
					>
						Edit Tags
					</button>
				</div>
				{showDescription && (
					<form
						className="account-form"
						id="edit-description-form"
						onSubmit={handleSubmitDescription}
					>
						<textarea
							name="newDescription"
							placeholder="Description..."
							defaultValue={selectedProject?.description ?? ""}
							autoFocus
						></textarea>
						<div id="submit-description-div">
							<button type="submit">Submit</button>
							<button
								type="button"
								onClick={() => setShowDescription(false)}
							>
								Close
							</button>
						</div>
					</form>
				)}
				{showLocalLocation && (
					<form
						className="account-form"
						id="edit-localLocation-form"
						onSubmit={handleSubmitLocalLocation}
					>
						<input
							type="text"
							name="newLocalLocation"
							placeholder="local location..."
							defaultValue={selectedProject?.localLocation ?? ""}
							autoFocus
						/>
						<div id="submit-locallocation-div">
							<button type="submit">Submit</button>
							<button
								type="button"
								onClick={() => setShowLocalLocation(false)}
							>
								Close
							</button>
						</div>
					</form>
				)}
				{showEditTags && (
					<form
						className="account-form"
						id="edit-tags-form"
						onSubmit={handleSubmitTags}
					>
						<input
							type="text"
							name="newTags"
							placeholder="comma-separated tags"
							defaultValue={
								selectedProject?.tags?.join(", ") ?? ""
							}
							autoFocus
						/>
						<div id="submit-tags-div">
							<button type="submit">Submit</button>
							<button
								type="button"
								onClick={() => setShowEditTags(false)}
							>
								Close
							</button>
						</div>
					</form>
				)}
			</div>
		);
	}

	// ... (keep all the state and handlers above)

	// Default: render project list
	return (
		<div className="container">
			<h1>Projects</h1>
			{projects.length > 1 && (
				<div className="controls-container">
					{/* Search bar on its own line at the top */}
					<input
						className="search-input"
						type="text"
						placeholder="Search projects by title..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						aria-label="Search projects by title"
						id="search-projs-bar"
					/>

					<div className="control-row">
						<label
							className="controls-label"
							htmlFor="tag-search-input"
						>
							Tag
						</label>
						<input
							id="tag-search-input"
							className="search-input"
							type="text"
							placeholder="Search tags..."
							value={tagFilter ?? ""}
							onChange={(e) =>
								setTagFilter(
									e.target.value.trim()
										? e.target.value
										: null
								)
							}
							aria-label="Search tags"
						/>
					</div>

					<div className="control-row">
						<label className="controls-label" htmlFor="proj-sort">
							Sort
						</label>
						<select
							id="proj-sort"
							className="sort-select"
							aria-label="Sort projects"
							value={sortCriteria}
							onChange={(e) =>
								setSortCriteria(e.target.value as any)
							}
						>
							<option value="title">Title</option>
							<option value="date">Created Date</option>
						</select>
						<label
							className="controls-label"
							htmlFor="proj-sort-dir"
						>
							Direction
						</label>
						<select
							id="proj-sort-dir"
							className="sort-select"
							aria-label="Sort direction"
							value={sortDir}
							onChange={(e) =>
								setSortDir(e.target.value as "asc" | "desc")
							}
						>
							<option value="asc">Asc</option>
							<option value="desc">Desc</option>
						</select>
						<button
							type="button"
							className="sort-toggle"
							onClick={() =>
								setSortDir(sortDir === "asc" ? "desc" : "asc")
							}
							aria-label="Toggle sort direction"
						>
							{sortDir === "asc" ? "↑" : "↓"}
						</button>
					</div>

					{tagFilter && (
						<div className="tag-filter">
							Showing tag: <strong>{tagFilter}</strong>
							<button
								type="button"
								onClick={() => setTagFilter(null)}
							>
								Clear
							</button>
						</div>
					)}
				</div>
			)}

			{/* ... rest of the component remains the same ... */}
			<ul id="projects-ul">
				{projects.length === 0 ? (
					<li>No projects found. Add a new project!</li>
				) : (
					// Updated filter: only searches title, not description
					projects
						.filter((proj) => {
							if (tagFilter) {
								const tag = tagFilter.toLowerCase();
								if (
									!proj.tags ||
									!proj.tags.some(
										(t) => t.toLowerCase() === tag
									)
								)
									return false;
							}
							if (!searchTerm) return true;
							const s = searchTerm.toLowerCase();
							return proj.title.toLowerCase().includes(s);
						})
						.sort((a, b) => {
							let res = 0;
							if (sortCriteria === "title")
								res = a.title.localeCompare(b.title);
							else if (sortCriteria === "date")
								res =
									new Date(a.createdTime).getTime() -
									new Date(b.createdTime).getTime();
							return sortDir === "asc" ? res : -res;
						})
						.map((proj) => (
							<li key={proj.title}>
								<h2>{proj.title}</h2>
								<p>
									<b>{proj.description}</b>
								</p>
								{proj.tags && proj.tags.length > 0 && (
									<p className="proj-tags">
										{proj.tags.map((tag) => (
											<button
												key={tag}
												type="button"
												className="proj-tag"
												onClick={(e) => {
													e.stopPropagation();
													setTagFilter(tag);
												}}
											>
												{tag}
											</button>
										))}
									</p>
								)}
								{proj.localLocation && (
									<p className="proj-local-location-p">
										<i>{proj.localLocation}</i>
									</p>
								)}
								<p className="proj-created-time-p">
									Created: {proj.createdTime}
								</p>
								<button
									type="button"
									onClick={() => handleDeleteProj(proj.title)}
									id="delete-proj-btn"
								>
									delete
								</button>
								<button
									type="button"
									onClick={() =>
										navigate(
											`/home/projects/${encodeURIComponent(
												proj.title
											)}`
										)
									}
								>
									view
								</button>
								<button
									type="button"
									className="btn-margin-left"
									onClick={() =>
										navigate(
											`/home/projects/log/${encodeURIComponent(
												proj.title
											)}`
										)
									}
								>
									Log Progress
								</button>
							</li>
						))
				)}
			</ul>
			<button
				type="button"
				id="add-proj-btn"
				onClick={() => navigate("/home/projects/add")}
			>
				Add Project
			</button>
		</div>
	);
}
