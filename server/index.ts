import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, "data.json");

// Ensure the file exists and initialize as object
if (!fs.existsSync(DATA_FILE)) {
	fs.writeFileSync(DATA_FILE, "{}");
}

function readData() {
	try {
		return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
	} catch (e) {
		return {};
	}
}

function writeData(obj: any) {
	fs.writeFileSync(DATA_FILE, JSON.stringify(obj, null, 2));
}

// GET entire store
app.get("/api/data", (req, res) => {
	const data = readData();
	res.json(data);
});

// GET single key
app.get("/api/data/:key", (req, res) => {
	const key = req.params.key;
	const data = readData();
	if (Object.prototype.hasOwnProperty.call(data, key)) {
		res.json({ key, value: data[key] });
	} else {
		res.status(404).json({ error: "not found" });
	}
});

// SET key (create or update)
app.post("/api/data", (req, res) => {
	const { key, value } = req.body;
	if (typeof key === "undefined") {
		res.status(400).json({ error: "missing key" });
		return;
	}
	const data = readData();
	data[key] = value;
	writeData(data);
	res.json({ status: "ok" });
});

// DELETE key
app.delete("/api/data/:key", (req, res) => {
	const key = req.params.key;
	const data = readData();
	if (Object.prototype.hasOwnProperty.call(data, key)) {
		delete data[key];
		writeData(data);
	}
	res.json({ status: "ok" });
});

// Serve frontend (production build)
const FRONTEND = path.join(__dirname, "..", "build");

if (fs.existsSync(FRONTEND)) {
	app.use(express.static(FRONTEND));

	// Fallback: serve index.html for any unmatched route without registering
	// a path pattern (avoid path-to-regexp parsing issues).
	app.use((req, res) => {
		res.sendFile(path.join(FRONTEND, "index.html"));
	});
}

// Start server
app.listen(4000, "0.0.0.0", () => {
	console.log("Backend running on http://localhost:4000");
});
