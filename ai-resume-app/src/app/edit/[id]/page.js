"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Eye } from "lucide-react"; // Changed icon from Download to Eye
import { useParams, useRouter } from "next/navigation";

export default function EditResume() {
  const params = useParams();
  const router = useRouter();
  const [job, setJob] = useState(null);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false); // State for the button

  // Fetch job dynamically from API
  useEffect(() => {
    if (!params.id) return;
    const fetchJob = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/jobs/${params.id}`);
        if (!res.ok) throw new Error("Job not found");
        const data = await res.json();
        setJob(data);
        setResume(data.resume);
      } catch (err) {
        console.error(err);
        router.push("/"); // redirect if job not found
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [params.id, router]);

  if (loading) return <div className="p-10 text-center">Loading...</div>;
  if (!resume) return <div className="p-10 text-center">Job or Resume data not found.</div>;

  // Update field helper
  const updateField = (section, index, field, value) => {
    if (section === "profile") {
      setResume(prev => ({ ...prev, profile: value }));
    } else {
      setResume(prev => {
        const newSection = [...prev[section]];
        newSection[index] = { ...newSection[index], [field]: value };
        return { ...prev, [section]: newSection };
      });
    }
  };

  // This function now calls the HTML resume endpoint
  const viewHtmlResume = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/resume', { // Changed endpoint
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(resume),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Server error:', errorData);
        throw new Error(errorData.error || 'Failed to generate HTML resume.');
      }

      // The server responds with HTML text
      const html = await response.text();
      const blob = new Blob([html], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);

      // Open the generated HTML in a new tab
      window.open(url, '_blank');
      
      // Clean up the URL object
      setTimeout(() => window.URL.revokeObjectURL(url), 100);

    } catch (error) {
      console.error('Error viewing the resume:', error);
      // You could show an error message to the user here
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen pt-10 bg-background text-foreground">
      {/* Back button + header */}
      <div className="flex items-center w-[90vw] justify-between mb-6">
        <Button onClick={() => router.push("/")} variant="outline">
          ← Back
        </Button>
        <h1 className="text-2xl font-bold text-center">Edit Resume: {job.name}</h1>
      </div>

      {/* Two-column layout */}
      <div className="flex flex-col md:flex-row w-[90vw] gap-6">
        {/* Left column: Form */}
        <div className="flex-1 space-y-4">
          {/* Profile */}
          <div>
            <h2 className="font-semibold mb-1">Profile</h2>
            <Textarea
              value={resume.profile || ''}
              onChange={e => updateField("profile", null, null, e.target.value)}
              className="w-full h-24"
            />
          </div>

          {/* Experiences */}
          <div>
            <h2 className="font-semibold mb-1">Experiences</h2>
            {resume.experiences?.map((exp, i) => (
              <div key={i} className="mb-2 border p-2 rounded">
                <Input
                  value={exp.title || ''}
                  placeholder="Title"
                  onChange={e => updateField("experiences", i, "title", e.target.value)}
                  className="mb-1 w-full"
                />
                <Input
                  value={exp.company || ''}
                  placeholder="Company"
                  onChange={e => updateField("experiences", i, "company", e.target.value)}
                  className="mb-1 w-full"
                />
                <Textarea
                  value={exp.description || ''}
                  placeholder="Description"
                  onChange={e => updateField("experiences", i, "description", e.target.value)}
                  className="w-full h-16"
                />
              </div>
            ))}
          </div>

          {/* Education */}
          <div>
            <h2 className="font-semibold mb-1">Education</h2>
            {resume.education?.map((edu, i) => (
              <div key={i} className="mb-2 border p-2 rounded">
                <Input
                  value={edu.degree || ''}
                  placeholder="Degree"
                  onChange={e => updateField("education", i, "degree", e.target.value)}
                  className="mb-1 w-full"
                />
                <Input
                  value={edu.school || ''}
                  placeholder="School"
                  onChange={e => updateField("education", i, "school", e.target.value)}
                  className="mb-1 w-full"
                />
                <Textarea
                  value={edu.description || ''}
                  placeholder="Description"
                  onChange={e => updateField("education", i, "description", e.target.value)}
                  className="w-full h-16"
                />
              </div>
            ))}
          </div>

          {/* Skills */}
          <div>
            <h2 className="font-semibold mb-1">Skills</h2>
            <Input
              value={resume.skills?.join(", ") || ''}
              onChange={e =>
                setResume(prev => ({ ...prev, skills: e.target.value.split(",").map(s => s.trim()) }))
              }
            />
          </div>

          {/* View Button */}
          <Button onClick={viewHtmlResume} disabled={isGenerating} className="mt-4">
            <Eye className="w-4 h-4 mr-2" /> 
            {isGenerating ? 'Generating...' : 'View Resume'}
          </Button>
        </div>

        {/* Right column: Live resume preview */}
        <div className="flex-1 border p-4 rounded bg-gray-100 dark:bg-gray-800 overflow-auto max-h-[80vh]">
          <h2 className="font-semibold mb-4 text-center">Live Resume Preview</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold">Profile</h3>
              <p className="whitespace-pre-wrap">{resume.profile}</p>
            </div>
            <div>
              <h3 className="font-semibold">Experiences</h3>
              {resume.experiences?.map((exp, i) => (
                <div key={i} className="mb-2">
                  <p className="font-medium">{exp.title} @ {exp.company}</p>
                  <p className="text-sm text-gray-500">{exp.start_date || "N/A"} - {exp.end_date || "N/A"}</p>
                  <p className="whitespace-pre-wrap">{exp.description}</p>
                </div>
              ))}
            </div>
            <div>
              <h3 className="font-semibold">Education</h3>
              {resume.education?.map((edu, i) => (
                <div key={i} className="mb-2">
                  <p className="font-medium">{edu.degree} @ {edu.school}</p>
                  <p className="text-sm text-gray-500">{edu.start_date || "N/A"} - {edu.end_date || "N/A"}</p>
                  <p className="whitespace-pre-wrap">{edu.description}</p>
                </div>
              ))}
            </div>
            {resume.skills?.length > 0 && (
              <div>
                <h3 className="font-semibold">Skills</h3>
                <p>{resume.skills.join(", ")}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
