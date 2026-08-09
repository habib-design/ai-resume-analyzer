import { Link, useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import { usePuterStore } from "~/lib/puter";
import Summary from "~/components/Summary";
import ATS from "~/components/ATS";
import Details from "~/components/Details";

export const meta = () => [
    {
        title: "CVBrain | Resume Review",
    },
    {
        name: "description",
        content: "Detailed AI-powered resume analysis",
    },
];

const Resume = () => {
    const {
        auth,
        isLoading,
        puterReady,
        fs,
        kv,
    } = usePuterStore();

    const { id } = useParams();

    const navigate = useNavigate();

    const [imageUrl, setImageUrl] =
        useState("");

    const [resumeUrl, setResumeUrl] =
        useState("");

    const [feedback, setFeedback] =
        useState<Feedback | null>(null);

    const [error, setError] =
        useState("");

    useEffect(() => {
        if (
            !isLoading &&
            puterReady &&
            !auth.isAuthenticated
        ) {
            navigate(
                `/auth?next=/resume/${id}`,
                { replace: true }
            );
        }
    }, [
        auth.isAuthenticated,
        id,
        isLoading,
        navigate,
        puterReady,
    ]);

    useEffect(() => {
        if (
            isLoading ||
            !puterReady ||
            !auth.isAuthenticated ||
            !id
        ) {
            return;
        }

        let objectUrls: string[] = [];

        const loadResume = async () => {
            try {
                setError("");

                const storedResume =
                    await kv.get(`resume:${id}`);

                if (!storedResume) {
                    throw new Error(
                        "Resume not found."
                    );
                }

                const data =
                    JSON.parse(
                        storedResume
                    ) as Resume;

                if (
                    !data.resumePath ||
                    !data.imagePath
                ) {
                    throw new Error(
                        "Resume files are missing."
                    );
                }

                const resumeBlob =
                    await fs.read(
                        data.resumePath
                    );

                if (!resumeBlob) {
                    throw new Error(
                        "Could not load the original resume."
                    );
                }

                const pdfBlob = new Blob(
                    [resumeBlob],
                    {
                        type: "application/pdf",
                    }
                );

                const pdfUrl =
                    URL.createObjectURL(
                        pdfBlob
                    );

                objectUrls.push(pdfUrl);

                setResumeUrl(pdfUrl);

                const imageBlob =
                    await fs.read(
                        data.imagePath
                    );

                if (!imageBlob) {
                    throw new Error(
                        "Could not load the resume preview."
                    );
                }

                const previewUrl =
                    URL.createObjectURL(
                        imageBlob
                    );

                objectUrls.push(
                    previewUrl
                );

                setImageUrl(previewUrl);
                setFeedback(
                    data.feedback
                );
            } catch (err) {
                console.error(
                    "Failed to load resume:",
                    err
                );

                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load this resume."
                );
            }
        };

        loadResume();

        return () => {
            objectUrls.forEach((url) =>
                URL.revokeObjectURL(url)
            );
        };
    }, [
        auth.isAuthenticated,
        fs,
        id,
        isLoading,
        kv,
        puterReady,
    ]);

    if (isLoading || !puterReady) {
        return (
            <main className="min-h-screen flex items-center justify-center">
                <img
                    src="/images/resume-scan-2.gif"
                    className="w-[200px]"
                    alt="Loading resume"
                />
            </main>
        );
    }

    if (!auth.isAuthenticated) {
        return null;
    }

    return (
        <main className="!pt-0">
            <nav className="resume-nav">
                <Link
                    to="/"
                    className="back-button"
                >
                    <img
                        src="/icons/back.svg"
                        alt=""
                        className="w-2.5 h-2.5"
                    />

                    <span className="text-gray-800 text-sm font-semibold">
                        Back to Homepage
                    </span>
                </Link>
            </nav>

            <div className="flex flex-row w-full max-lg:flex-col-reverse">
                <section className="feedback-section bg-[url('/images/bg-small.svg')] bg-cover h-[100vh] sticky top-0 items-center justify-center">
                    {imageUrl && resumeUrl && (
                        <div className="animate-in fade-in duration-1000 gradient-border max-sm:m-0 h-[90%] max-w-xl:h-fit w-fit">
                            <a
                                href={resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <img
                                    src={imageUrl}
                                    className="w-full h-full object-contain rounded-2xl"
                                    title="Resume preview"
                                    alt="Uploaded resume"
                                />
                            </a>
                        </div>
                    )}
                </section>

                <section className="feedback-section">
                    <h2 className="text-4xl !text-black font-bold">
                        Resume Review
                    </h2>

                    {error ? (
                        <div className="rounded-lg bg-red-50 px-4 py-3 text-red-700">
                            {error}
                        </div>
                    ) : feedback ? (
                        <div className="flex flex-col gap-8 animate-in fade-in duration-1000">
                            <Summary
                                feedback={feedback}
                            />

                            <ATS
                                score={
                                    feedback.ATS?.score ||
                                    0
                                }
                                suggestions={
                                    feedback.ATS?.tips ||
                                    []
                                }
                            />

                            <Details
                                feedback={feedback}
                            />
                        </div>
                    ) : (
                        <img
                            src="/images/resume-scan-2.gif"
                            className="w-full"
                            alt="Analyzing resume"
                        />
                    )}
                </section>
            </div>
        </main>
    );
};

export default Resume;
