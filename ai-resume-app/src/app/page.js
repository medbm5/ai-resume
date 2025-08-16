"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Download, Edit } from "lucide-react";
import Link from "next/link";
import ModeToggle from "@/components/mode-toggle";

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [newJob, setNewJob] = useState({ name: "", company: "", link: "", description: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5; // number of jobs per page

  // Fetch jobs from API
  useEffect(() => {
    fetch("/api/jobs")
      .then((res) => res.json())
      .then(setJobs);
  }, []);

  const addJob = async () => {
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newJob),
    });
    const job = await res.json();
    setJobs([...jobs, job]);

    setTimeout(() => {
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, status: "ready" } : j))
      );
    }, 2000);

    setNewJob({ name: "", company: "", link: "", description: "" });
  };

  // Pagination calculations
  const totalPages = Math.ceil(jobs.length / pageSize);
  const paginatedJobs = jobs.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-background text-foreground pt-20">
      {/* Header */}
      <div className="flex justify-between items-center w-[50vw] mb-6">
        <h1 className="text-2xl font-bold">📄 AI Resume Generator</h1>
        <div className="flex gap-3">
          <ModeToggle />
          <Dialog>
            <DialogTrigger asChild>
              <Button>Generate New Resume</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Job Info</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <Input placeholder="Job Name" value={newJob.name} onChange={(e) => setNewJob({ ...newJob, name: e.target.value })} />
                <Input placeholder="Company" value={newJob.company} onChange={(e) => setNewJob({ ...newJob, company: e.target.value })} />
                <Input placeholder="Job Link" value={newJob.link} onChange={(e) => setNewJob({ ...newJob, link: e.target.value })} />
                <Textarea placeholder="Job Description" value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} />
                <Button onClick={addJob}>Generate</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="w-[50vw] border rounded-lg shadow-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="text-sm">
              <TableHead className="text-center">Job Name</TableHead>
              <TableHead className="text-center">Company</TableHead>
              <TableHead className="text-center">Date</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedJobs.map((job) => (
              <TableRow key={job.id} className="text-sm text-center">
                <TableCell className="text-center">{job.name}</TableCell>
                <TableCell className="text-center">{job.company}</TableCell>
                <TableCell className="text-center">{job.date}</TableCell>
                <TableCell className="text-center space-x-2">
                  {job.status === "loading" ? (
                    <Loader2 className="animate-spin inline w-4 h-4 text-muted-foreground" />
                  ) : (
                    <>
                      <Button size="sm" variant="outline">
                        <Download className="w-4 h-4" />
                      </Button>
                      <Link href={`/edit/${job.id}`}>
                        <Button size="sm" variant="outline">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-2 mt-6">
        <Button size="sm" variant="outline" onClick={() => goToPage(currentPage - 1)}>Previous</Button>
        {Array.from({ length: totalPages }, (_, i) => (
          <Button
            key={i + 1}
            size="sm"
            variant={currentPage === i + 1 ? "default" : "outline"}
            onClick={() => goToPage(i + 1)}
          >
            {i + 1}
          </Button>
        ))}
        <Button size="sm" variant="outline" onClick={() => goToPage(currentPage + 1)}>Next</Button>
      </div>
    </div>
  );
}
