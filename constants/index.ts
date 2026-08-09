export const resumes: Resume[] = [
    {
        id: "1",
        companyName: "Google",
        jobTitle: "Frontend Developer",
        imagePath: "/images/resume_01.png",
        resumePath: "/resumes/resume-1.pdf",
        feedback: {
            overallScore: 85,
            ATS: {
                score: 90,
                tips: [],
            },
            toneAndStyle: {
                score: 90,
                tips: [],
            },
            content: {
                score: 90,
                tips: [],
            },
            structure: {
                score: 90,
                tips: [],
            },
            skills: {
                score: 90,
                tips: [],
            },
        },
    },
];

export const AIResponseFormat = `
{
  "overallScore": number,
  "ATS": {
    "score": number,
    "tips": [
      {
        "type": "good" | "improve",
        "tip": "short actionable feedback"
      }
    ]
  },
  "toneAndStyle": {
    "score": number,
    "tips": [
      {
        "type": "good" | "improve",
        "tip": "short title",
        "explanation": "detailed explanation"
      }
    ]
  },
  "content": {
    "score": number,
    "tips": [
      {
        "type": "good" | "improve",
        "tip": "short title",
        "explanation": "detailed explanation"
      }
    ]
  },
  "structure": {
    "score": number,
    "tips": [
      {
        "type": "good" | "improve",
        "tip": "short title",
        "explanation": "detailed explanation"
      }
    ]
  },
  "skills": {
    "score": number,
    "tips": [
      {
        "type": "good" | "improve",
        "tip": "short title",
        "explanation": "detailed explanation"
      }
    ]
  }
}
`;

export const prepareInstructions = ({
    jobTitle,
    jobDescription,
}: {
    jobTitle: string;
    jobDescription: string;
}) => `
You are an expert ATS resume reviewer and career coach.

Analyze the uploaded resume carefully.

Evaluate it based on:
1. ATS compatibility
2. Tone and professional writing
3. Resume content and achievements
4. Structure and readability
5. Skills and relevance to the target position

Target job title:
${jobTitle || "Not provided"}

Target job description:
${jobDescription || "Not provided"}

Important rules:

- Be honest and specific.
- Give lower scores when there are meaningful problems.
- Give practical improvement suggestions.
- Consider the target job description when provided.
- Do not invent experience, education, skills, or achievements.
- Do not make assumptions about information that is not visible in the resume.
- Keep each tip useful and actionable.
- Return ONLY valid JSON.
- Do NOT use markdown.
- Do NOT wrap the JSON in \`\`\`.
- Do NOT include any introduction or explanation outside the JSON.

Return exactly this structure:

${AIResponseFormat}
`;
