
import OpenAI from "openai";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import multer from "multer";

dotenv.config();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const askAI = async (req, res) => {
  try {
    const prompt = req.body.message;
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content:
            "You are MediVista, a professional AI medical assistant used by doctors. Your response must always follow this structure:\n\n1. Diagnosis (clear and specific)\n2. Recommended Treatment (with reasoning)\n3. Prescribed Medicines (name, dosage, times per day, duration)\n4. Additional Recommendations (follow-up, diet, referrals, etc.)\n\nBe professional, clear, and concise. Respond in the same language used in the prompt.",
        },
        { role: "user", content: prompt },
      ],
    });
    const result = response.choices[0]?.message?.content;
    res.json({ message: result });
  } catch (error) {
    // console.error("AI Error:", error);
    res.status(500).json({ message: "🩺 ⚠️ Error getting AI response." });
  }
};

// File Upload Handler
const upload = multer({ 
  dest: "uploads/",
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['text/plain', 'application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed: PDF, TXT, JPG, PNG, WEBP'));
    }
  }
});

export const uploadFile = [
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "🩺 ⚠️ No file provided." });
      }

      const filePath = path.join("uploads", req.file.filename);
      let fileContent = "";

      // Handle text files
      if (req.file.mimetype === 'text/plain') {
        fileContent = fs.readFileSync(filePath, "utf8");
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content:
                "You are MediVista, an AI that reads medical test results (labs, scans, etc.) and responds in a structured format. Structure your reply as:\n\n1. Diagnosis\n2. Recommended Treatment\n3. Prescribed Medicines\n4. Additional Recommendations\n\nMake the response useful for a doctor.",
            },
            {
              role: "user",
              content: `Please analyze the following medical report:\n${fileContent}`,
            },
          ],
        });
        const result = response.choices[0]?.message?.content;
        fs.unlinkSync(filePath);
        return res.json({ message: result });
      } else if (req.file.mimetype.startsWith('image/')) {
        // For images, use vision capability
        const imageBase64 = fs.readFileSync(filePath).toString('base64');
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content:
                "You are MediVista, an AI that analyzes medical images and test results. Respond in a structured format:\n\n1. Diagnosis\n2. Recommended Treatment\n3. Prescribed Medicines\n4. Additional Recommendations\n\nBe professional and helpful.",
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Please analyze this medical image or test result:"
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${req.file.mimetype};base64,${imageBase64}`
                  }
                }
              ],
            },
          ],
        });
        const result = response.choices[0]?.message?.content;
        fs.unlinkSync(filePath);
        return res.json({ message: result });
      } else if (req.file.mimetype === 'application/pdf') {
        fileContent = "[PDF file received - please ensure it contains text or OCR]";
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content:
                "You are MediVista, an AI that reads medical test results (labs, scans, etc.) and responds in a structured format. Structure your reply as:\n\n1. Diagnosis\n2. Recommended Treatment\n3. Prescribed Medicines\n4. Additional Recommendations\n\nMake the response useful for a doctor.",
            },
            {
              role: "user",
              content: `Please analyze the following medical report:\n${fileContent}`,
            },
          ],
        });
        const result = response.choices[0]?.message?.content;
        fs.unlinkSync(filePath);
        return res.json({ message: result });
      }
    } catch (err) {
      // console.error("Upload Analysis Error:", err);
      if (req.file && fs.existsSync(path.join("uploads", req.file.filename))) {
        fs.unlinkSync(path.join("uploads", req.file.filename));
      }
      res.status(500).json({ message: "🩺 ⚠️ File upload failed. " + err.message });
    }
  },
];

