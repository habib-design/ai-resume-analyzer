import type { Route } from "./+types/home";
import Navbar from "~/components/Navbar";
import ResumeCard from "~/components/ResumeCard";
import { usePuterStore } from "~/lib/puter";
import { Link, useNavigate } from "react-router";
import { useEffect, useState } from "react";

export function meta({}: Route.MetaArgs) {
    return [
        { title: "CVBrain" },
        {
            name: "description",
            content: "AI-powered resume analysis and ATS feedback",
        },
    ];
}

export default function Home() {
    const { auth, isLoading, puterReady, kv } = usePuterStore();

    const navigate = useNavigate();

    const [resumes, setResumes] = useState<Resume[]>([]);
    const [loadingResumes, setLoadingResumes] = useState(false);

    useEffect(() => {
        if (!isLoading && puterReady && !auth.isAuthenticated) {
            navigate("/auth?next=/", { replace: true });
        }
    }, [
        auth.isAuthenticated,
        isLoading,
        puterReady,
        navigate,
    ]);

    useEffect(() => {
        if (
            isLoading ||
            !puterReady ||
            !auth.isAuthenticated
        ) {
            return;
        }

        const loadResumes = async () => {
            setLoadingResumes(true);

            try {
                const result = await kv.list("resume:*", true);

                if (!result || !Array.isArray(result)) {
                    setResumes([]);
                    return;
                }

                const parsedResumes: Resume[] = [];

                for (const item of result) {
                    try {
                        if (
                            typeof item === "object" &&
                            item !== null &&
                            "value" in item
                        ) {
                            const parsed = JSON.parse(
                                (item as KVItem).value
                            ) as Resume;

                            if (parsed?.id) {
                                parsedResumes.push(parsed);
                            }
                        }
                    } catch (error) {
                        console.error(
                            "Failed to parse stored resume:",
                            error
                        );
                    }
                }

                setResumes(parsedResumes);
            } catch (error) {
                console.error(
                    "Failed to load resumes:",
                    error
                );

                setResumes([]);
            } finally {
                setLoadingResumes(false);
            }
        };

        loadResumes();
    }, [
        auth.isAuthenticated,
        isLoading,
        puterReady,
        kv,
    ]);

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
        return null;
    }

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen">
            <Navbar />

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>
                        Track Your Applications & Resume Ratings
                    </h1>

                    {!loadingResumes && resumes.length === 0 ? (
                        <h2>
                            No resumes found. Upload your first
                            resume to get AI-powered feedback.
                        </h2>
                    ) : (
                        <h2>
                            Review your submissions and check
                            your AI-powered feedback.
                        </h2>
                    )}
                </div>

                {loadingResumes && (
                    <div className="flex flex-col items-center justify-center">
                        <img
                            src="/images/resume-scan-2.gif"
                            className="w-[200px]"
                            alt="Loading resumes"
                        />
                    </div>
                )}

                {!loadingResumes && resumes.length > 0 && (
                    <div className="resumes-section">
                        {resumes.map((resume) => (
                            <ResumeCard
                                key={resume.id}
                                resume={resume}
                            />
                        ))}
                    </div>
                )}

                {!loadingResumes && resumes.length === 0 && (
                    <div className="flex flex-col items-center justify-center mt-10 gap-4">
                        <Link
                            to="/upload"
                            className="primary-button w-fit text-xl font-semibold"
                        >
                            Upload Resume
                        </Link>
                    </div>
                )}
            </section>
        </main>
    );
}
