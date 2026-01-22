import React from 'react';
import { FaMeta, FaLinkedin, FaTiktok } from 'react-icons/fa6';
import { FcGoogle } from 'react-icons/fc';

const platforms = [
    {
        id: 'meta',
        name: 'Meta',
        icon: FaMeta,
        color: '#0668E1',
        description: 'Facebook & Instagram',
        iconColor: '#0668E1'
    },
    {
        id: 'google',
        name: 'Google',
        icon: FcGoogle,
        color: '#EA4335',
        description: 'Search & YouTube',
        iconColor: null // Google icon has its own colors
    },
    {
        id: 'linkedin',
        name: 'LinkedIn',
        icon: FaLinkedin,
        color: '#0A66C2',
        description: 'Professional Network',
        iconColor: '#0A66C2'
    },
    {
        id: 'tiktok',
        name: 'TikTok',
        icon: FaTiktok,
        color: '#FE2C55', // Using TikTok brand red/pink for better visibility or accent
        description: 'Short-form Video',
        iconColor: '#FE2C55' // Or white? On dark theme, #FE2C55 looks good.
    }
];

const PlatformSelector = ({ selected = [], onChange }) => {
    const togglePlatform = (id) => {
        if (selected.includes(id)) {
            onChange(selected.filter((p) => p !== id));
        } else {
            onChange([...selected, id]);
        }
    };

    return (
        <div className="w-full animate-slide-up">
            <h3 className="text-xl font-semibold mb-4 text-white flex items-center gap-2">
                <span className="text-gradient">Select Platforms</span>
                <span className="text-sm font-normal text-muted-foreground ml-auto bg-white/5 px-2 py-1 rounded-md border border-white/10">
                    {selected.length} Selected
                </span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {platforms.map((platform) => {
                    const isSelected = selected.includes(platform.id);
                    const Icon = platform.icon;

                    return (
                        <div
                            key={platform.id}
                            onClick={() => togglePlatform(platform.id)}
                            className={`
                relative p-4 cursor-pointer transition-all duration-300 group
                flex items-center gap-4 border rounded-xl overflow-hidden
                ${isSelected
                                    ? 'bg-opacity-20 shadow-glow border-opacity-50'
                                    : 'bg-opacity-5 border-opacity-10 hover:bg-opacity-10 hover:border-opacity-30'
                                }
              `}
                            style={{
                                borderColor: isSelected ? platform.color : 'rgba(255,255,255,0.1)',
                                backgroundColor: isSelected ? `${platform.color}15` : 'rgba(255,255,255,0.03)',
                                boxShadow: isSelected ? `0 0 20px ${platform.color}30` : 'none'
                            }}
                        >
                            {/* Animated Background Gradient for Selection */}
                            {isSelected && (
                                <div
                                    className="absolute inset-0 opacity-10 pointer-events-none"
                                    style={{
                                        background: `linear-gradient(135deg, ${platform.color} 0%, transparent 100%)`
                                    }}
                                />
                            )}

                            {/* Selection Checkmark */}
                            <div
                                className={`
                  absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300 z-10
                  ${isSelected ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}
                `}
                                style={{
                                    backgroundColor: platform.color,
                                    boxShadow: `0 0 10px ${platform.color}80`
                                }}
                            >
                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>

                            {/* Icon Container */}
                            <div
                                className={`
                  w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all duration-300 group-hover:scale-110 z-10
                  glass
                `}
                                style={{
                                    backgroundColor: isSelected ? `${platform.color}30` : 'rgba(255,255,255,0.05)',
                                    color: platform.iconColor || 'inherit'
                                }}
                            >
                                <Icon />
                            </div>

                            {/* Text Info */}
                            <div className="z-10">
                                <h4 className="font-semibold text-white tracking-wide">{platform.name}</h4>
                                <p className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors">
                                    {platform.description}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default PlatformSelector;
