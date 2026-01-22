import React, { useState, useRef } from 'react';
import { FaCloudUploadAlt, FaFileExcel, FaTimes, FaCheckCircle } from 'react-icons/fa';

const FileUpload = ({ onNext, isProcessing }) => {
    const [files, setFiles] = useState([]);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState('');
    const inputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const validateFile = (file) => {
        const validTypes = ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
        // Also check by extension as backup
        const validExtensions = ['.xls', '.xlsx'];
        const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

        if (validTypes.includes(file.type) || validExtensions.includes(fileExtension)) {
            return true;
        }
        return false;
    };

    const handleFiles = (newFiles) => {
        setError('');
        const validFiles = [];
        let hasInvalidFile = false;

        Array.from(newFiles).forEach(file => {
            if (validateFile(file)) {
                // Check if file already exists
                if (!files.some(f => f.name === file.name)) {
                    validFiles.push(file);
                }
            } else {
                hasInvalidFile = true;
            }
        });

        if (hasInvalidFile) {
            setError('Only Excel files (.xlsx, .xls) are allowed.');
        }

        if (validFiles.length > 0) {
            setFiles(prevFiles => [...prevFiles, ...validFiles]);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFiles(e.target.files);
        }
    };

    const onButtonClick = () => {
        inputRef.current.click();
    };

    const removeFile = (fileName) => {
        setFiles(files.filter(file => file.name !== fileName));
    };

    const handleSubmit = () => {
        if (files.length > 0) {
            onNext(files);
        }
    };

    return (
        <div className="glass-panel p-8 max-w-2xl mx-auto my-12 animate-fade-in relative overflow-hidden">
            <h2 className="text-3xl font-bold mb-2 text-center text-gradient">Upload Data</h2>
            <p className="text-gray-400 text-center mb-6">Upload your ad performance reports (Excel format)</p>

            <form
                className={`relative w-full h-64 rounded-xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center text-center p-4
                    ${dragActive ? 'border-purple-500 bg-purple-500/10' : 'border-gray-600 hover:border-gray-500 bg-black/20'}
                    ${error ? 'border-red-500/50' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={onButtonClick}
            >
                <input
                    ref={inputRef}
                    type="file"
                    className="hidden"
                    multiple={true}
                    accept=".xlsx, .xls"
                    onChange={handleChange}
                />

                <FaCloudUploadAlt className={`text-6xl mb-4 transition-colors duration-300 ${dragActive ? 'text-purple-400' : 'text-gray-500'}`} />

                <p className="text-lg font-medium text-gray-300 mb-2">
                    Drag & Drop your files here
                </p>
                <p className="text-sm text-gray-500">
                    or <span className="text-purple-400 underline cursor-pointer">browse files</span>
                </p>
                <p className="text-xs text-gray-600 mt-4">
                    Supports .xlsx and .xls
                </p>

                {error && (
                    <div className="absolute bottom-4 left-0 w-full text-center">
                        <p className="text-red-400 text-sm bg-black/40 py-1 px-3 rounded-full inline-block backdrop-blur-sm border border-red-500/20">{error}</p>
                    </div>
                )}
            </form>

            {/* File List */}
            {files.length > 0 && (
                <div className="mt-8 space-y-3 animate-slide-up">
                    <h3 className="form-label uppercase tracking-wider">Uploaded Files</h3>
                    {files.map((file, index) => (
                        <div key={`${file.name}-${index}`} className="glass p-3 rounded-lg flex items-center justify-between group hover:bg-white/5 transition-colors">
                            <div className="flex items-center space-x-3 overflow-hidden">
                                <div className="p-2 bg-green-500/20 rounded-lg text-green-400">
                                    <FaFileExcel className="text-xl" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-white truncate max-w-xs">{file.name}</p>
                                    <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <span className="flex items-center text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-full border border-green-500/20">
                                    <FaCheckCircle className="mr-1" /> Ready
                                </span>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeFile(file.name);
                                    }}
                                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-all"
                                    title="Remove file"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                        </div>
                    ))}

                    <button
                        onClick={handleSubmit}
                        disabled={isProcessing}
                        className={`w-full btn-action mt-6 flex items-center justify-center space-x-2 ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <span>{isProcessing ? 'Analyzing...' : 'Process & Analyze'}</span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileUpload;
