import fs from "fs";
import path from "path";
import { nanoid } from "nanoid";
import OpenAI from "openai";
import { z } from "zod"; // Import Zod

// LangChain and OpenAI imports
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
// Load environment variables from .env file
import "dotenv/config"

import { JsonOutputParser } from "@langchain/core/output_parsers";
// Import the prompt from its new, separate file
import { promptTemplate } from "./prompt.js";

const filePath = path.join(process.cwd(), "data/jobs.json");
// Path to base resume PDF
const resumePath = path.join(process.cwd(), "data", "resume.pdf");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// 1. Define the desired JSON output structure using Zod
const resumeSchema = z.object({
  profile: z.string().describe("A 2-4 sentence professional summary, tailored to the job description."),
  experiences: z.array(z.object({
    title: z.string(),
    company: z.string(),
    location: z.string(),
    start_date: z.string(),
    end_date: z.string(),
    description: z.string().describe("Bulleted list of achievements, rewritten to highlight relevance to the job."),
  })).describe("Work experience, tailored to the job."),
  education: z.array(z.object({
    degree: z.string(),
    school: z.string(),
    start_date: z.string(),
    end_date: z.string(),
    description: z.string().optional(),
  })),
  skills: z.array(z.string()).describe("A list of key skills, prioritized based on the job description."),
  certifications: z.array(z.object({
    name: z.string(),
    date: z.string(),
  })).optional().describe("Relevant certifications."),
  projects: z.array(z.object({
    name: z.string(),
    description: z.string(),
  })).optional().describe("Relevant personal or professional projects."),
});



export async function GET() {
  const data = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf-8") : "[]";
  const jobs = JSON.parse(data);
  return new Response(JSON.stringify(jobs), {
    headers: { "Content-Type": "application/json" },
  });
}


export async function POST(req) {
  const newJob = await req.json();
  const jobDescription =newJob.description
  if (!jobDescription) {
      return new Response(JSON.stringify({ error: "Job description is required." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
  console.log("Received new job application:", newJob.company);
  // 2. Load the resume from the PDF file
    console.log("Loading resume from PDF...");
    const resumePath = path.join(process.cwd(), "data", "resume.pdf");
    const loader = new PDFLoader(resumePath);
    const docs = await loader.load();
    const resumeText = docs.map((doc) => doc.pageContent).join("\n\n");
    console.log("Resume loaded and parsed successfully.");

  

  // 3. Define the desired JSON output structure and create a parser
    const parser = new JsonOutputParser();

     // 4. Setup the LangChain model with the structured output schema
    const model = new ChatOpenAI({
      modelName: "gpt-4-turbo",
      temperature: 0.2,
    }).withStructuredOutput(resumeSchema); 



    // 5. Create a "chain" to link the prompt, model, and JSON parser
    const chain = promptTemplate.pipe(model);

    // 5. Call the OpenAI API by invoking the chain with our inputs
    console.log("Calling OpenAI API to generate tailored content...");
    const result = await chain.invoke({
      resume: resumeText,
      job_description: jobDescription,
    });
    console.log(result)
    const tailoredContent = result;
    console.log("Successfully received tailored content from OpenAI.");
    console.log(tailoredContent)
    // --- AI CUSTOMIZATION LOGIC ENDS HERE ---

    // 6. Augment the newJob object with the AI-generated data and metadata
    newJob.id = nanoid(); // a unique ID for the job application
    newJob.date = new Date().toISOString().split("T")[0];
    newJob.status = "success"; // Status is 'success' because the AI call completed
    newJob.resume = tailoredContent; // Add the AI content here

    // 7. Read the existing jobs, add the new one, and write back to the file
    const data = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf-8") : "[]";
    const jobs = JSON.parse(data);

    jobs.unshift(newJob); // Use unshift to add the new job to the top of the list
    fs.writeFileSync(filePath, JSON.stringify(jobs, null, 2));

    console.log("New job application saved successfully.");


  return new Response(JSON.stringify(newJob), {
    headers: { "Content-Type": "application/json" },
  });

//

}
