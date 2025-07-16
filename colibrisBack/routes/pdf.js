const express = require("express");
const router = express.Router();
const { exec } = require("child_process");
const fs = require("fs").promises;
const path = require("path");
const util = require("util");
const jwt = require("jsonwebtoken");

// Promisify exec for async/await
const execPromise = util.promisify(exec);

// Middleware to verify JWT token (same as your existing auth middleware)
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ msg: "No token provided" });
  }
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your_jwt_secret"
    );
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ msg: "Invalid token" });
  }
};

// Endpoint to generate PDF from LaTeX content
router.post("/generate-pdf", authMiddleware, async (req, res) => {
  const { latexContent, filename } = req.body;

  if (!latexContent || !filename) {
    return res
      .status(400)
      .json({ msg: "LaTeX content and filename are required" });
  }

  const tempDir = path.join(__dirname, "../temp");
  const texFilePath = path.join(tempDir, `${filename}.tex`);
  const pdfFilePath = path.join(tempDir, `${filename}.pdf`);
  const auxDir = path.join(tempDir, "aux_files");

  try {
    // Ensure temp directory exists
    await fs.mkdir(tempDir, { recursive: true });
    await fs.mkdir(auxDir, { recursive: true });

    // Write LaTeX content to temporary .tex file
    await fs.writeFile(texFilePath, latexContent);

    // Run latexmk to compile the LaTeX file to PDF
    await execPromise(
      `latexmk -pdf -pdflatex="pdflatex -interaction=nonstopmode" -outdir="${auxDir}" "${texFilePath}"`
    );

    // Read the generated PDF
    const pdfBuffer = await fs.readFile(path.join(auxDir, `${filename}.pdf`));

    // Set headers for PDF download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${filename}.pdf`
    );

    // Send the PDF
    res.send(pdfBuffer);

    // Clean up temporary files
    await fs.unlink(texFilePath).catch(() => {});
    const auxFiles = await fs.readdir(auxDir);
    for (const file of auxFiles) {
      await fs.unlink(path.join(auxDir, file)).catch(() => {});
    }
    await fs.rmdir(auxDir).catch(() => {});
  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).json({ msg: "Error generating PDF", error: error.message });
  }
});

module.exports = router;
