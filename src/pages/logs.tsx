import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ProjectType } from "./projects";
import server from "../serverFuncs";

export default function Logs() {
	const { title } = useParams<{ title: string }>();
	const titleText = decodeURIComponent(title ?? "");
	const navigate = useNavigate();

	const [projects, setProjects] = useState<ProjectType[]>([]);
	const [project, setProject] = useState<ProjectType | undefined>(undefined);

	// UI state: search & sort for logs
	const [searchTerm, setSearchTerm] = useState("");
	const [sortCriteria, setSortCriteria] = useState<"date" | "message">(
		"date"
	);
	const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

	useEffect(() => {
		document.title = `CodeNote | Logs - ${titleText}`;
		if (!project) {
			// if projects haven't loaded yet, skip; else navigate back
			if (projects.length === 0) return;
			alert("Project not found!");
			navigate("/home/projects");
			return;
		}
	}, [project, titleText, projects.length, navigate]);

	useEffect(() => {
		(async () => {
			const raw = await server.getItem("projects");
			const loaded = JSON.parse(raw ?? "[]") as ProjectType[];
			setProjects(loaded);
			const found = loaded.find((p) => p.title === titleText);
			setProject(found);
		})();
	}, [titleText]);

	async function handleDeleteLog(key: string) {
		const confirmed = window.confirm(
			"Are you sure you want to delete this log entry?"
		);
		if (!confirmed) {
			alert("deletion canceled");
			return;
		}

		const raw = await server.getItem("projects");
		const projects = JSON.parse(raw ?? "[]") as ProjectType[];

		const projectIndex = projects.findIndex(
			(p: ProjectType) => p.title === titleText
		);
		if (projectIndex === -1) return;

		const proj = projects[projectIndex];
		if (!proj.logs) return;

		// remove the key
		const { [key]: _removed, ...remaining } = proj.logs;
		// If no logs remain, delete the logs property
		proj.logs = Object.keys(remaining).length > 0 ? remaining : undefined;

		projects[projectIndex] = proj;
		await server.setItem("projects", JSON.stringify(projects));
		alert("Log deleted");
		// reload to update UI (simple and reliable)
		window.location.reload();
	}

	return (
		<>
			<div className="container">
				<h1>{titleText} - Logs</h1>
				{project && project.logs ? (
					<>
						{Object.entries(project.logs).length === 0 ? (
							<p>No logs available for this project.</p>
						) : (
							<>
								<div className="controls-container">
									<input
										className="search-input"
										type="text"
										placeholder="Search logs..."
										value={searchTerm}
										onChange={(e) =>
											setSearchTerm(e.target.value)
										}
										aria-label="Search logs"
									/>
									<label
										className="controls-label"
										htmlFor="logs-sort"
									>
										Sort
									</label>
									<select
										id="logs-sort"
										className="sort-select"
										value={sortCriteria}
										onChange={(e) =>
											setSortCriteria(
												e.target.value as any
											)
										}
									>
										<option value="date">Date</option>
										<option value="message">Message</option>
									</select>
									<label
										className="controls-label"
										htmlFor="logs-sort-dir"
									>
										Dir
									</label>
									<select
										id="logs-sort-dir"
										className="sort-select"
										value={sortDir}
										onChange={(e) =>
											setSortDir(e.target.value as any)
										}
									>
										<option value="asc">Asc</option>
										<option value="desc">Desc</option>
									</select>
								</div>
								<ul className="detail-logs-ul">
									{(() => {
										const entries = Object.entries(
											project.logs ?? {}
										) as [string, string][];
										const mapped = entries.map(
											([k, v]) => ({
												key: k,
												value: v,
												date: Date.parse(k) || 0,
											})
										);
										const filtered = mapped.filter(
											(item) => {
												if (!searchTerm) return true;
												const s =
													searchTerm.toLowerCase();
												return (
													item.key
														.toLowerCase()
														.includes(s) ||
													item.value
														.toLowerCase()
														.includes(s)
												);
											}
										);
										const sorted = filtered.sort((a, b) => {
											let res = 0;
											if (sortCriteria === "date")
												res = a.date - b.date;
											else
												res = a.value.localeCompare(
													b.value
												);
											return sortDir === "asc"
												? res
												: -res;
										});
										return sorted.map((item) => (
											<li
												key={item.key}
												className="detail-log-li"
											>
												<strong>{item.key}:</strong>
												<br />
												<p className="word-break">
													{item.value}
												</p>
												<button
													className="delete-proj-btn"
													onClick={() => {
														handleDeleteLog(
															item.key
														);
													}}
												>
													delete
												</button>
											</li>
										));
									})()}
								</ul>
							</>
						)}
					</>
				) : (
					<p>No logs available for this project.</p>
				)}
			</div>
		</>
	);
}
