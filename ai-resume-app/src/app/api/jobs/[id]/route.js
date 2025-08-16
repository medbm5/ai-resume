import fs from "fs";
import path from "path";

export async function GET(request, { params }) {
  try {
    const filePath = path.join(process.cwd(), "data", "jobs.json");
    const fileData = fs.readFileSync(filePath, "utf-8");
    const jobs = JSON.parse(fileData);

    const job = jobs.find(j => j.id === params.id);

    if (!job) {
      return new Response(JSON.stringify({ error: "Job not found" }), {
        status: 404,
      });
    }

    return new Response(JSON.stringify(job), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Failed to load jobs" }), {
      status: 500,
    });
  }
}

