// app/api/html-resume/route.js
import { NextResponse } from 'next/server';

// Helper function to safely escape HTML characters
const escapeHtml = (unsafe) => {
    if (typeof unsafe !== 'string') return '';
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
};

// Main function to generate the HTML content
const createResumeHtml = (data) => {
    // --- Styles ---
    // Using inline CSS for simplicity and portability
    const styles = `
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f9f9f9;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 800px;
            margin: 2rem auto;
            padding: 2rem;
            background-color: #fff;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        h1 {
            font-size: 2.5rem;
            color: #1a1a1a;
            margin-bottom: 0.5rem;
            text-align: center;
        }
        h2 {
            font-size: 1.5rem;
            color: #333;
            border-bottom: 2px solid #eee;
            padding-bottom: 0.5rem;
            margin-top: 2rem;
        }
        .profile {
            text-align: justify;
            margin-top: 1rem;
            font-size: 1.05rem;
            color: #555;
        }
        .experience-item, .education-item {
            margin-bottom: 1.5rem;
        }
        .job-title {
            font-size: 1.2rem;
            font-weight: bold;
            color: #1a1a1a;
        }
        .company-info {
            font-style: italic;
            color: #666;
            margin-bottom: 0.5rem;
        }
        ul {
            padding-left: 20px;
            margin-top: 0.5rem;
        }
        li {
            margin-bottom: 0.5rem;
        }
        .skills-list {
            list-style-type: none;
            padding: 0;
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
        }
        .skill-item {
            background-color: #eef2f9;
            color: #365d9d;
            padding: 5px 12px;
            border-radius: 16px;
            font-size: 0.9rem;
            font-weight: 500;
        }
    `;

    // --- HTML Structure ---
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Resume</title>
            <style>${styles}</style>
        </head>
        <body>
            <div class="container">
                <h1>Your Name</h1> 
                
                <h2>Profile</h2>
                <p class="profile">${escapeHtml(data.profile || '')}</p>

                <h2>Work Experience</h2>
                ${(data.experiences || []).map(exp => `
                    <div class="experience-item">
                        <div class="job-title">${escapeHtml(exp.title)}</div>
                        <div class="company-info">
                            <strong>${escapeHtml(exp.company)}</strong> | ${escapeHtml(exp.location)} | ${escapeHtml(exp.start_date)} - ${escapeHtml(exp.end_date)}
                        </div>
                        <ul>
                            ${(exp.description || '').split('\n').map(line => `<li>${escapeHtml(line.replace('•', '').trim())}</li>`).join('')}
                        </ul>
                    </div>
                `).join('')}

                <h2>Education</h2>
                ${(data.education || []).map(edu => `
                    <div class="education-item">
                        <div class="job-title">${escapeHtml(edu.degree)}</div>
                        <div class="company-info">
                            <strong>${escapeHtml(edu.school)}</strong> | ${escapeHtml(edu.start_date)} - ${escapeHtml(edu.end_date)}
                        </div>
                        <p>${escapeHtml(edu.description || '')}</p>
                    </div>
                `).join('')}

                <h2>Skills</h2>
                <ul class="skills-list">
                    ${(data.skills || []).map(skill => `<li class="skill-item">${escapeHtml(skill)}</li>`).join('')}
                </ul>

            </div>
        </body>
        </html>
    `;
};

// Named export for the POST method
export async function POST(req) {
  try {
    const resumeData = await req.json();
    const htmlContent = createResumeHtml(resumeData);

    return new Response(htmlContent, {
      headers: {
        'Content-Type': 'text/html',
      },
    });

  } catch (error) {
    console.error('Error generating HTML resume:', error);
    return NextResponse.json({ error: 'Failed to generate HTML resume.', details: error.message }, { status: 500 });
  }
}
