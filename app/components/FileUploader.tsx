import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { formatSize } from "../lib/utils";

interface FileUploaderProps {
    onFileSelect?: (file: File | null) => void;
}

const FileUploader = ({
    onFileSelect,
}: FileUploaderProps) => {
    const [rejectionError, setRejectionError] =
        useState("");

    const maxFileSize =
        20 * 1024 * 1024;

    const onDrop = useCallback(
        (
            acceptedFiles: File[],
            fileRejections: any[]
        ) => {
            if (fileRejections.length > 0) {
                setRejectionError(
                    "Please upload a valid PDF file under 20 MB."
                );

                onFileSelect?.(null);
                return;
            }

            const file =
                acceptedFiles[0] || null;

            setRejectionError("");

            onFileSelect?.(file);
        },
        [onFileSelect]
    );

    const {
        getRootProps,
        getInputProps,
        acceptedFiles,
    } = useDropzone({
        onDrop,
        multiple: false,
        accept: {
            "application/pdf": [".pdf"],
        },
        maxSize: maxFileSize,
    });

    const file =
        acceptedFiles[0] || null;

    return (
        <div className="w-full gradient-border">
            <div {...getRootProps()}>
                <input {...getInputProps()} />

                <div className="space-y-4 cursor-pointer">
                    {file ? (
                        <div
                            className="uploader-selected-file"
                            onClick={(e) =>
                                e.stopPropagation()
                            }
                        >
                            <img
                                src="/images/pdf.png"
                                alt="PDF"
                                className="size-10"
                            />

                            <div className="flex items-center space-x-3">
                                <div>
                                    <p className="text-sm font-medium text-gray-700 truncate max-w-xs">
                                        {file.name}
                                    </p>

                                    <p className="text-sm text-gray-500">
                                        {formatSize(
                                            file.size
                                        )}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="p-2 cursor-pointer"
                                onClick={(e) => {
                                    e.stopPropagation();

                                    onFileSelect?.(
                                        null
                                    );
                                }}
                            >
                                <img
                                    src="/icons/cross.svg"
                                    alt="Remove file"
                                    className="w-4 h-4"
                                />
                            </button>
                        </div>
                    ) : (
                        <div>
                            <div className="mx-auto w-16 h-16 flex items-center justify-center mb-2">
                                <img
                                    src="/icons/info.svg"
                                    alt="Upload"
                                    className="size-20"
                                />
                            </div>

                            <p className="text-lg text-gray-500">
                                <span className="font-semibold">
                                    Click to upload
                                </span>{" "}
                                or drag and drop
                            </p>

                            <p className="text-lg text-gray-500">
                                PDF (max{" "}
                                {formatSize(
                                    maxFileSize
                                )}
                                )
                            </p>
                        </div>
                    )}

                    {rejectionError && (
                        <p className="text-sm text-red-600 px-2 pb-2">
                            {rejectionError}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FileUploader;
