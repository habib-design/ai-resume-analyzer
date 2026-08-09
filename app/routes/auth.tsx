import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { usePuterStore } from "~/lib/puter";

export const meta = () => [
    { title: "CVBrain | Auth" },
    {
        name: "description",
        content: "Sign in to analyze and manage your resumes",
    },
];

const Auth = () => {
    const { isLoading, auth, error, clearError } = usePuterStore();
    const location = useLocation();
    const navigate = useNavigate();

    const params = new URLSearchParams(location.search);
    const next = params.get("next") || "/";

    // Only allow internal routes.
    const safeNext =
        next.startsWith("/") && !next.startsWith("//") ? next : "/";

    useEffect(() => {
        if (!isLoading && auth.isAuthenticated) {
            navigate(safeNext, { replace: true });
        }
    }, [auth.isAuthenticated, isLoading, navigate, safeNext]);

    return (
        <main className="bg-[url('/images/bg-auth.svg')] bg-cover min-h-screen flex items-center justify-center px-4">
            <div className="gradient-border shadow-lg w-full max-w-md">
                <section className="flex flex-col gap-8 bg-white rounded-2xl p-10">
                    <div className="flex flex-col items-center gap-2 text-center">
                        <h1>Welcome to CVBrain</h1>
                        <h2>
                            Sign in to continue your resume analysis
                        </h2>
                    </div>

                    {error && (
                        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                            <p>{error}</p>

                            <button
                                type="button"
                                onClick={clearError}
                                className="mt-1 underline cursor-pointer"
                            >
                                Dismiss
                            </button>
                        </div>
                    )}

                    {isLoading ? (
                        <button
                            className="auth-button animate-pulse"
                            disabled
                        >
                            <p>Checking your session...</p>
                        </button>
                    ) : auth.isAuthenticated ? (
                        <button
                            className="auth-button"
                            onClick={auth.signOut}
                        >
                            <p>Log Out</p>
                        </button>
                    ) : (
                        <button
                            className="auth-button"
                            onClick={auth.signIn}
                        >
                            <p>Sign In with Puter</p>
                        </button>
                    )}
                </section>
            </div>
        </main>
    );
};

export default Auth;
