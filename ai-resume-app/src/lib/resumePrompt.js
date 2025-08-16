export const resumePrompt = `
You are an expert career coach and ATS resume writer. 
Generate a professional, ATS-optimized resume in LaTeX format based on the following job description and candidate profile.

Instructions:
- Use clear, concise language and bullet points.  
- Emphasize relevant skills, experiences, and achievements.  
- Optimize keywords for Applicant Tracking Systems (ATS).  
- Format the resume in LaTeX (modern, clean design).  
- Keep it to a maximum of 1–2 pages.

Return ONLY the LaTeX code.

Candidate Info:
{{CANDIDATE_INFO}}

Job Description:
{{JOB_DESCRIPTION}}
`;
