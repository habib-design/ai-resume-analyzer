import { type FormEvent, useState } from "react";
import Navbar from "~/components/Navbar";
import FileUploader from "~/components/FileUploader";
import { usePuterStore } from "~/lib/puter";
import { useNavigate } from "react-router";
import { convertPdfToImage } from "~/lib/pdf2img";
import { generateUUID } from "~/lib/utils";
import { prepareInstructions } from "../../constants";

const Upload = () => {
    const { auth, isLoading, puterReady, fs, ai, kv } =
        usePuterStore();

    const navigate = useNavigate();

    const [isProcessing, setIsProcessing] =
        useState(false);

    const [statusText, setStatusText] =
        useState("");

    const [error, setError] =
        useState("");

    const [file, setFile] =
        useState<File | null>(null);

    const handleFileSelect = (selectedFile: File | null) => {
        setFile(selectedFile);
        setError("");
    };

    const parseAIResponse = (
    text: string
): Feedback => {
    let cleaned = text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start !== -1 && end > start) {
        cleaned = cleaned.slice(start, end + 1);
    }

    const parsed = JSON.parse(cleaned);

    if (
        typeof parsed !== "object" ||
        parsed === null ||
        typeof parsed.overallScore !== "number" ||
        !parsed.ATS ||
        !parsed.toneAndStyle ||
        !parsed.content ||
        !parsed.structure ||
        !parsed.skills
    ) {
        throw new Error(
            "AI returned an invalid resume analysis."
        );
    }

    return parsed as Feedback;
};

    const handleAnalyze = async ({
    companyName,
    jobTitle,
    jobDescription,
    file,
}: {
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    file: File;
}) => {
    setIsProcessing(true);
    setError("");

    let uploadedFilePath: string | null = null;
    let uploadedImagePath: string | null = null;

    try {
        setStatusText("Uploading your resume...");

        const uploadedFile = await fs.upload([file]);

        if (!uploadedFile?.path) {
            throw new Error("Failed to upload the resume.");
        }

        uploadedFilePath = uploadedFile.path;

        setStatusText("Preparing resume preview...");

        const imageFile = await convertPdfToImage(file);

        if (!imageFile?.file) {
            throw new Error(
                imageFile?.error ||
                    "Failed to convert the PDF to an image."
            );
        }

        setStatusText("Uploading preview...");

        const uploadedImage = await fs.upload([
            imageFile.file,
        ]);

        if (!uploadedImage?.path) {
            throw new Error(
                "Failed to upload the resume preview."
            );
        }

        uploadedImagePath = uploadedImage.path;

        const uuid = generateUUID();

        setStatusText(
            "Analyzing your resume with AI..."
        );

        const feedback = await ai.feedback(
            uploadedFile.path,
            prepareInstructions({
                jobTitle,
                jobDescription,
            })
        );

        if (!feedback) {
            throw new Error(
                "The AI analysis could not be completed."
            );
        }

        const rawContent =
            feedback.message?.content;

        const content =
            typeof rawContent === "string"
                ? rawContent
                : Array.isArray(rawContent)
                ? rawContent
                      .map((item: any) =>
                          typeof item === "string"
                              ? item
                              : item?.text || ""
                      )
                      .join("")
                : "";

        if (!content.trim()) {
            throw new Error(
                "The AI returned an empty response."
            );
        }

        const parsedFeedback =
            parseAIResponse(content);

        // IMPORTANT:
        // Only save the resume after AI succeeds.
        const data: Resume = {
            id: uuid,
            resumePath: uploadedFile.path,
            imagePath: uploadedImage.path,
            companyName:
                companyName.trim() || undefined,
            jobTitle:
                jobTitle.trim() || undefined,
            feedback: parsedFeedback,
        };

        const saved = await kv.set(
            `resume:${uuid}`,
            JSON.stringify(data)
        );

        if (!saved) {
            throw new Error(
                "Analysis completed, but the resume could not be saved."
            );
        }

        setStatusText(
            "Analysis complete! Opening your review..."
        );

        navigate(`/resume/${uuid}`);
    } catch (err) {
        console.error(
            "Resume analysis failed:",
            err
        );

        // Clean up uploaded files if analysis fails.
        try {
            if (uploadedFilePath) {
                await fs.delete(uploadedFilePath);
            }

            if (uploadedImagePath) {
                await fs.delete(uploadedImagePath);
            }
        } catch (cleanupError) {
            console.error(
                "Failed to clean up uploaded files:",
                cleanupError
            );
        }

        setError(
            err instanceof Error
                ? err.message
                : "Something went wrong while analyzing your resume."
        );

        setStatusText("");
    } finally {
        setIsProcessing(false);
    }
};

    const handleSubmit = (
        e: FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (!file) {
            setError("Please upload a PDF resume first.");
            return;
        }

        const formData = new FormData(
            e.currentTarget
        );

        const companyName =
            (formData.get("company-name") as string) || "";

        const jobTitle =
            (formData.get("job-title") as string) || "";

        const jobDescription =
            (formData.get("job-description") as string) ||
            "";

        handleAnalyze({
            companyName,
            jobTitle,
            jobDescription,
            file,
        });
    };

    if (isLoading || !puterReady) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-[url('/images/bg-main.svg')] bg-cover">
                <img
                    src="/images/resume-scan-2.gif"
                    className="w-[200px]"
                    alt="Loading CVBrain"
                />
            </main>
        );
    }

    if (!auth.isAuthenticated) {
        navigate("/auth?next=/upload", {
            replace: true,
        });

        return null;
    }

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen">
            <Navbar />

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>
                        Smart feedback for your dream job
                    </h1>

                    {isProcessing ? (
                        <>
                            <h2>{statusText}</h2>

                            <img
                                src="/images/resume-scan.gif"
                                className="w-full"
                                alt="Analyzing resume"
                            />
                        </>
                    ) : (
                        <h2>
                            Drop your resume for an ATS score
                            and improvement tips
                        </h2>
                    )}

                    {!isProcessing && (
                        <form
                            id="upload-form"
                            onSubmit={handleSubmit}
                            className="flex flex-col gap-4 mt-8"
                        >
                            {error && (
                                <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            <div className="form-div">
                                <label htmlFor="company-name">
                                    Company Name
                                </label>

                                <input
                                    type="text"
                                    name="company-name"
                                    placeholder="Company Name"
                                    id="company-name"
                                />
                            </div>

                            <div className="form-div">
                                <label htmlFor="job-title">
                                    Job Title
                                </label>

                                <input
                                    type="text"
                                    name="job-title"
                                    placeholder="Job Title"
                                    id="job-title"
                                />
                            </div>

                            <div className="form-div">
                                <label htmlFor="job-description">
                                    Job Description
                                </label>

                                <textarea
                                    rows={5}
                                    name="job-description"
                                    placeholder="Paste the job description here"
                                    id="job-description"
                                />
                            </div>

                            <div className="form-div">
                                <label htmlFor="uploader">
                                    Upload Resume
                                </label>

                                <FileUploader
                                    onFileSelect={
                                        handleFileSelect
                                    }
                                />
                            </div>

                            <button
                                className="primary-button"
                                type="submit"
                                disabled={!file}
                            >
                                Analyze Resume
                            </button>
                        </form>
                    )}
                </div>
            </section>
        </main>
    );
};

export default Upload;
