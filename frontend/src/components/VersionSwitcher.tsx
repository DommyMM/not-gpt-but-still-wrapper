import React from 'react';

interface Version {
    model: string;
}

interface VersionSwitcherProps {
    versions: Version[];
    currentVersionIndex: number;
    onVersionChange: (index: number) => void;
}

const VersionSwitcher: React.FC<VersionSwitcherProps> = ({ versions, currentVersionIndex, onVersionChange }) => {
    if (!versions || versions.length <= 1) return null;
    return (
        <div className="mt-2 flex items-center gap-2">
        <div className="text-xs text-gray-400">Version:</div>
        <div className="flex gap-1">
            {versions.map((version, index) => (
            <button
                key={index}
                onClick={() => onVersionChange(index)}
                className={`px-2 py-1 text-xs rounded-md transition-all ${
                index === currentVersionIndex
                    ? 'bg-white/20 text-white'
                    : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
                }`}
            >
                {version.model}
            </button>
            ))}
        </div>
        </div>
    );
};

export default VersionSwitcher; 