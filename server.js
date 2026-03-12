require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

const GROQ_API_KEY = process.env.GROQ_API_KEY;

app.post("/generate-resume", async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      location,
      linkedin,
      portfolio,
      summary,
      education,
      skills,
      experience,
      projects,
      certifications,
      internships,
      achievements
    } = req.body;

    const prompt = `
You are an expert resume writer and career coach.

Generate a professional ATS-friendly resume.

IMPORTANT:
Return ONLY valid JSON.
Do NOT include markdown like \`\`\`json.
Do NOT include explanations or comments.

User Data:
Name: ${name}
Email: ${email}
Phone: ${phone}
Location: ${location}
LinkedIn: ${linkedin}
Portfolio: ${portfolio}

Summary:
${summary}

Education:
${education}

Skills:
${skills}

Experience:
${experience}

Projects:
${projects}

Certifications:
${certifications}

Internships:
${internships}

Achievements:
${achievements}

Return JSON in this format:

{
"name":"",
"contact":{
"email":"",
"phone":"",
"location":"",
"linkedin":"",
"portfolio":""
},
"summary":"",
"skills":[],
"education":[
{
"degree":"",
"institution":"",
"year":""
}
],
"experience":[
{
"role":"",
"company":"",
"duration":"",
"description":[]
}
],
"projects":[
{
"title":"",
"description":[]
}
],
"certifications":[],
"achievements":[]
}
`;

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    let result = response.data.choices[0].message.content;

    // Remove markdown formatting if present
    result = result.replace(/```json|```/g, "").trim();

    let resumeJSON;

    try {
      resumeJSON = JSON.parse(result);
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "AI returned invalid JSON",
        raw: result
      });
    }

    res.json({
      success: true,
      resume: resumeJSON
    });

  } catch (error) {
    console.error("API Error:", error.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: "Resume generation failed"
    });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});