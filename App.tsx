
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Screen, ChatMessage } from './types';
import { 
    HomeIcon, CalendarIcon, ChatIcon, SettingsIcon, AiSparkleIcon, BellIcon, ArrowRightIcon,
    MicIcon, ArrowLeftIcon, MenuIcon, PauseIcon, XIcon, PlusIcon, ChevronRightIcon,
    MoonIcon, TrashIcon, ShieldCheckIcon, FileTextIcon, SendIcon, CopyIcon, ShareIcon,
    ThumbsUpIcon, ThumbsDownIcon
} from './components/Icons';
import { ai } from './services/geminiService';
import { GoogleGenAI, LiveServerMessage, Modality, Blob, Chat, GenerateContentResponse } from '@google/genai';


// Helper audio functions for Voice Analysis Screen
function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
}

function createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] * 32768;
    }
    return {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
    };
}


// ----------- SCREENS -----------

const HomeScreen = ({ onNavigate }: { onNavigate: (screen: Screen) => void }) => {
    const topics = ["Daily life", "Business", "Health", "Development", "Science", "Technology"];
    const [activeTopic, setActiveTopic] = useState("Daily life");

    return (
        <div className="w-full max-w-md mx-auto p-6 pb-28 text-gray-800">
            <header className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-3">
                    <img src="https://picsum.photos/seed/alex/48/48" alt="User" className="w-12 h-12 rounded-full" />
                    <div>
                        <p className="text-sm text-gray-500">HI, Alex</p>
                        <p className="font-semibold">Welcome Back</p>
                    </div>
                </div>
                <div className="relative">
                    <BellIcon className="w-6 h-6 text-gray-600" />
                    <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white/80"></span>
                </div>
            </header>

            <h1 className="text-4xl font-bold mb-6 leading-tight">Good Morning<br />How can I help you?</h1>

            <div className="flex gap-4">
                <div className="w-1/2 bg-white/60 backdrop-blur-lg rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="w-12 h-12 rounded-full bg-purple-200 flex items-center justify-center mb-3">
                            <AiSparkleIcon className="w-6 h-6 text-purple-600" />
                        </div>
                        <h2 className="font-bold text-lg">Talk to AI assistant</h2>
                        <p className="text-sm text-gray-500">Let's try it now</p>
                    </div>
                    <button onClick={() => onNavigate(Screen.Voice)} className="mt-4 w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold py-3 rounded-full text-sm">
                        Start Talking
                    </button>
                </div>
                <div className="w-1/2 flex flex-col gap-4">
                    <div className="flex-1 bg-white/60 backdrop-blur-lg rounded-3xl p-4 shadow-sm flex items-center justify-between">
                        <div>
                            <h3 className="font-bold">Voice</h3>
                            <p className="text-xs text-gray-500">Voice to text</p>
                        </div>
                        <button onClick={() => onNavigate(Screen.Chat)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                            <ArrowRightIcon className="w-4 h-4 text-gray-600" />
                        </button>
                    </div>
                    <div className="flex-1 bg-white/60 backdrop-blur-lg rounded-3xl p-4 shadow-sm flex items-center justify-between">
                        <div>
                            <h3 className="font-bold">Image</h3>
                            <p className="text-xs text-gray-500">Image Generator</p>
                        </div>
                        <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                            <ArrowRightIcon className="w-4 h-4 text-gray-600" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Topics</h2>
                    <a href="#" className="text-sm text-purple-600 font-semibold">See All</a>
                </div>
                <div className="flex space-x-2 mb-4 overflow-x-auto whitespace-nowrap pb-2 -mb-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                    {topics.map(topic => (
                        <button key={topic} onClick={() => setActiveTopic(topic)} className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors flex-shrink-0 ${activeTopic === topic ? 'bg-gray-800 text-white' : 'bg-white/60'}`}>
                            {topic}
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/60 backdrop-blur-lg rounded-3xl p-5">
                        <h3 className="font-bold mb-1">What is blood pressure?</h3>
                        <p className="text-xs text-gray-500 mb-3">Blood pressure measures the force of blood...</p>
                        <button className="text-purple-600 font-semibold text-sm">Discover</button>
                    </div>
                    <div className="bg-white/60 backdrop-blur-lg rounded-3xl p-5">
                        <h3 className="font-bold mb-1">Why is sleep important?</h3>
                        <p className="text-xs text-gray-500 mb-3">Quality sleep helps repair the body....</p>
                        <button className="text-purple-600 font-semibold text-sm">Discover</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const VoiceAnalysisScreen = ({ onNavigate }: { onNavigate: (screen: Screen) => void }) => {
    const [status, setStatus] = useState('Idle');
    const [transcription, setTranscription] = useState('');
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    
    const outputAudioContextRef = useRef(new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 }));
    const outputNodeRef = useRef(outputAudioContextRef.current.createGain());
    const nextStartTimeRef = useRef(0);
    const sourcesRef = useRef(new Set<AudioBufferSourceNode>());
    
    const startConversation = useCallback(async () => {
        setStatus('Connecting...');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            
            const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            audioContextRef.current = inputAudioContext;
            
            outputNodeRef.current.connect(outputAudioContextRef.current.destination);

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        setStatus('Listening...');
                        const source = inputAudioContext.createMediaStreamSource(stream);
                        const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                        processorRef.current = scriptProcessor;

                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContext.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        if (message.serverContent?.outputTranscription) {
                            setTranscription(prev => prev + message.serverContent.outputTranscription.text);
                        }
                        if (message.serverContent?.turnComplete) {
                            // Can add turn complete logic here
                        }
                        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (base64Audio) {
                            const outputAudioContext = outputAudioContextRef.current;
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
                            const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
                            const source = outputAudioContext.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputNodeRef.current);
                            source.addEventListener('ended', () => sourcesRef.current.delete(source));
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                            sourcesRef.current.add(source);
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('API Error:', e);
                        setStatus('Error. Please try again.');
                    },
                    onclose: (e: CloseEvent) => {
                        setStatus('Connection closed.');
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    outputAudioTranscription: {},
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                },
            });

        } catch (error) {
            console.error('Failed to get media devices.', error);
            setStatus('Microphone access denied.');
        }
    }, []);

    const stopConversation = useCallback(() => {
        streamRef.current?.getTracks().forEach(track => track.stop());
        processorRef.current?.disconnect();
        audioContextRef.current?.close();
        
        sourcesRef.current.forEach(source => source.stop());
        sourcesRef.current.clear();
        
        sessionPromiseRef.current?.then(session => session.close());
        
        setStatus('Idle');
        setTranscription('');
    }, []);

    useEffect(() => {
        return () => {
            stopConversation();
        };
    }, [stopConversation]);

    return (
        <div className="h-full flex flex-col p-6 text-gray-800 max-w-md mx-auto">
            <header className="flex justify-between items-center mb-8 flex-shrink-0">
                <button onClick={() => onNavigate(Screen.Home)} className="p-2 -ml-2"><ArrowLeftIcon className="w-6 h-6" /></button>
                <h1 className="text-xl font-bold">Voice Analysis</h1>
                <button className="p-2 -mr-2"><MenuIcon className="w-6 h-6" /></button>
            </header>
            <div className="flex-grow flex flex-col items-center justify-center text-center">
                <p className="text-purple-600 font-semibold mb-4">{status}</p>
                <div className="w-64 h-64 rounded-full bg-gradient-to-br from-purple-300 to-indigo-300 flex items-center justify-center animate-pulse shadow-2xl shadow-purple-200">
                    <img src="https://i.imgur.com/4KLgT61.png" alt="AI Orb" className="w-full h-full object-cover rounded-full mix-blend-screen opacity-90"/>
                </div>
                 <p className="mt-8 text-2xl font-semibold max-w-md mx-auto h-20">
                    {transcription || (status === 'Idle' ? "Tap the mic to start" : "...")}
                </p>
            </div>
            <footer className="flex-shrink-0 flex items-center justify-center space-x-8 pb-8">
                 <button className="w-16 h-16 rounded-full bg-white/80 backdrop-blur-lg flex items-center justify-center shadow-md">
                    <PauseIcon className="w-8 h-8 text-gray-700" />
                </button>
                <button onClick={status === 'Listening...' ? stopConversation : startConversation} className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-300">
                    <MicIcon className="w-10 h-10 text-white" />
                </button>
                <button onClick={() => onNavigate(Screen.Home)} className="w-16 h-16 rounded-full bg-white/80 backdrop-blur-lg flex items-center justify-center shadow-md">
                    <XIcon className="w-8 h-8 text-gray-700" />
                </button>
            </footer>
        </div>
    );
};

const ChatScreen = ({ onNavigate }: { onNavigate: (screen: Screen) => void }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', author: 'ai', text: 'Hi! How can I assist you today? 😊' },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const chatSessionRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const recognitionRef = useRef<any>(null);
    const [feedback, setFeedback] = useState<{ [key: string]: 'like' | 'dislike' | null }>({});
    const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);


    useEffect(() => {
        chatSessionRef.current = ai.chats.create({ model: 'gemini-2.5-flash' });
    }, []);
    
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn("Speech Recognition is not supported by this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onresult = (event: any) => {
            let transcript = '';
            for (let i = 0; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            setInput(transcript);
        };

        recognition.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    const handleVoiceInput = () => {
        if (isListening) {
            recognitionRef.current?.stop();
        } else {
            setInput('');
            recognitionRef.current?.start();
        }
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = { id: Date.now().toString(), author: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            if (chatSessionRef.current) {
                const response: GenerateContentResponse = await chatSessionRef.current.sendMessage({ message: input });
                const aiMessage: ChatMessage = { id: (Date.now() + 1).toString(), author: 'ai', text: response.text };
                setMessages(prev => [...prev, aiMessage]);
            }
        } catch (error) {
            console.error("Error sending message:", error);
            const errorMessage: ChatMessage = { id: (Date.now() + 1).toString(), author: 'ai', text: "Sorry, I encountered an error. Please try again." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopy = (text: string, id: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopiedMessageId(id);
            setTimeout(() => setCopiedMessageId(null), 2000);
        });
    };

    const handleShare = async (text: string) => {
        if (navigator.share) {
            try {
                await navigator.share({ title: 'AI Chat Response', text });
            } catch (error) {
                console.error('Share failed:', error);
            }
        } else {
            navigator.clipboard.writeText(text);
            alert('Share not supported, copied to clipboard.');
        }
    };

    const handleFeedback = (id: string, newFeedback: 'like' | 'dislike') => {
        setFeedback(prev => ({
            ...prev,
            [id]: prev[id] === newFeedback ? null : newFeedback,
        }));
    };
    
    return (
        <div className="h-full flex flex-col max-w-md mx-auto w-full">
            <header className="flex justify-between items-center mb-4 flex-shrink-0 px-6 pt-6">
                <button onClick={() => onNavigate(Screen.Home)} className="p-2 -ml-2"><ArrowLeftIcon className="w-6 h-6" /></button>
                <h1 className="text-xl font-bold">Smart Chat</h1>
                <button className="p-2 -mr-2"><MenuIcon className="w-6 h-6" /></button>
            </header>
            <div className="flex-grow overflow-y-auto mb-4 space-y-4 px-6 pr-8">
                {messages.map((msg, index) => (
                    <div key={msg.id}>
                        <div className={`flex items-start gap-3 ${msg.author === 'user' ? 'justify-end' : ''}`}>
                            {msg.author === 'ai' && (
                                <div className="w-10 h-10 flex-shrink-0">
                                    {index === 0 && (
                                        <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center">
                                            <AiSparkleIcon className="w-6 h-6 text-white" />
                                        </div>
                                    )}
                                </div>
                            )}
                            <div className={`max-w-xs md:max-w-md p-4 rounded-3xl ${msg.author === 'user' ? 'bg-gray-800 text-white rounded-br-lg' : 'bg-white/80 backdrop-blur-lg rounded-bl-lg'}`}>
                                <p className="text-base leading-normal">{msg.text}</p>
                            </div>
                        </div>
                        {msg.author === 'ai' && (
                            <div className="pl-14 pt-2">
                                <div className="flex items-center gap-3">
                                    <button onClick={() => handleCopy(msg.text, msg.id)} className="relative p-1 text-gray-500 hover:text-gray-800 transition-colors">
                                        <CopyIcon className="w-4 h-4" />
                                        {copiedMessageId === msg.id && (
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-gray-800 text-white text-xs px-2 py-1 rounded-md">
                                                Copied!
                                            </div>
                                        )}
                                    </button>
                                    <button onClick={() => handleShare(msg.text)} className="p-1 text-gray-500 hover:text-gray-800 transition-colors">
                                        <ShareIcon className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleFeedback(msg.id, 'like')} className={`p-1 transition-colors ${feedback[msg.id] === 'like' ? 'text-purple-600' : 'text-gray-500 hover:text-purple-600'}`}>
                                        <ThumbsUpIcon className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleFeedback(msg.id, 'dislike')} className={`p-1 transition-colors ${feedback[msg.id] === 'dislike' ? 'text-gray-800' : 'text-gray-500 hover:text-gray-800'}`}>
                                        <ThumbsDownIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
                {isLoading && (
                    <div className="flex items-start gap-3">
                         <div className="w-10 h-10 flex-shrink-0"></div>
                        <div className="max-w-xs md:max-w-md p-4 rounded-3xl bg-white/80 backdrop-blur-lg rounded-bl-lg">
                           <div className="flex items-center space-x-1">
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
                           </div>
                        </div>
                    </div>
                )}
                 <div ref={messagesEndRef} />
            </div>
            <footer className="flex-shrink-0 px-4 pb-6 pt-2">
                <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="w-full flex items-center p-1.5 bg-white/70 backdrop-blur-xl rounded-full border border-white/30 gap-2">
                    <button type="button" className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm flex-shrink-0 hover:bg-gray-100 transition-colors">
                        <PlusIcon className="w-6 h-6 text-black"/>
                    </button>
                    <input 
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={isListening ? "Listening..." : "Type a message"}
                        className="w-full h-10 px-2 bg-transparent border-none focus:outline-none focus:ring-0 text-gray-800 placeholder-gray-500 flex-grow"
                        disabled={isListening}
                        aria-label="Type a message"
                    />
                    {input.trim() ? (
                        <button type="submit" className="w-10 h-10 rounded-full bg-[#B5A6F8] flex items-center justify-center text-white flex-shrink-0 shadow-sm hover:bg-[#A392F3] transition-colors" disabled={isLoading}>
                            <SendIcon className="w-5 h-5"/>
                        </button>
                    ) : (
                        <button type="button" onClick={handleVoiceInput} className={`w-10 h-10 rounded-full bg-[#B5A6F8] flex items-center justify-center text-white flex-shrink-0 shadow-sm ${isListening ? 'animate-pulse' : ''} hover:bg-[#A392F3] transition-colors`}>
                            <MicIcon className="w-5 h-5"/>
                        </button>
                    )}
                </form>
            </footer>
        </div>
    );
};

const ToggleSwitch = ({ enabled, onChange }: { enabled: boolean, onChange: (enabled: boolean) => void }) => {
    return (
        <button
            onClick={() => onChange(!enabled)}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 ease-in-out ${enabled ? 'bg-purple-600' : 'bg-gray-300'}`}
        >
            <span
                className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ease-in-out ${enabled ? 'translate-x-6' : 'translate-x-1'}`}
            />
        </button>
    );
};

const SettingsItem = ({ icon, label, children, isDestructive = false }: { icon: React.ReactNode, label: string, children?: React.ReactNode, isDestructive?: boolean }) => (
    <div className={`flex items-center justify-between py-3 ${isDestructive ? 'text-red-500' : ''}`}>
        <div className="flex items-center gap-4">
            {icon}
            <span className="font-medium">{label}</span>
        </div>
        <div>
            {children}
        </div>
    </div>
);


const SettingsScreen = ({ onNavigate }: { onNavigate: (screen: Screen) => void }) => {
    const [notifications, setNotifications] = useState({ push: true, email: false, inApp: true });
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [speechRate, setSpeechRate] = useState(1);
    const [selectedVoice, setSelectedVoice] = useState('Zephyr');

    return (
        <div className="w-full max-w-md mx-auto p-6 pb-28 text-gray-800">
            <header className="flex justify-between items-center mb-8">
                <button onClick={() => onNavigate(Screen.Home)} className="p-2 -ml-2"><ArrowLeftIcon className="w-6 h-6" /></button>
                <h1 className="text-xl font-bold">Settings</h1>
                <div className="w-6 h-6"></div> {/* Placeholder for alignment */}
            </header>

            {/* Profile Section */}
            <div className="flex items-center gap-4 mb-8">
                <img src="https://picsum.photos/seed/alex/64/64" alt="User" className="w-16 h-16 rounded-full" />
                <div>
                    <p className="text-lg font-bold">Alex</p>
                    <p className="text-sm text-gray-500">alex@example.com</p>
                </div>
            </div>

            {/* Settings Groups */}
            <div className="space-y-8">
                <div className="bg-white/60 backdrop-blur-lg rounded-3xl p-6">
                    <h2 className="uppercase tracking-wider font-semibold mb-3 text-gray-400 text-xs">VOICE</h2>
                    <SettingsItem icon={<MicIcon className="w-5 h-5 text-gray-500" />} label="AI Voice">
                        <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                            {selectedVoice} <ChevronRightIcon className="w-4 h-4"/>
                        </div>
                    </SettingsItem>
                    <div className="pt-2">
                        <label className="font-medium text-gray-800">Speech Rate</label>
                        <input
                            type="range"
                            min="0.5"
                            max="2"
                            step="0.1"
                            value={speechRate}
                            onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer mt-2 accent-purple-600"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>Slow</span>
                            <span>Normal</span>
                            <span>Fast</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white/60 backdrop-blur-lg rounded-3xl p-6">
                    <h2 className="uppercase tracking-wider font-semibold mb-3 text-gray-400 text-xs">NOTIFICATIONS</h2>
                    <SettingsItem icon={<BellIcon className="w-5 h-5 text-gray-500" />} label="Push Notifications">
                        <ToggleSwitch enabled={notifications.push} onChange={(val) => setNotifications(p => ({...p, push: val}))} />
                    </SettingsItem>
                    <hr className="border-gray-200/50 my-1"/>
                    <SettingsItem icon={<ChatIcon className="w-5 h-5 text-gray-500" />} label="In-app Banners">
                        <ToggleSwitch enabled={notifications.inApp} onChange={(val) => setNotifications(p => ({...p, inApp: val}))} />
                    </SettingsItem>
                </div>
                
                <div className="bg-white/60 backdrop-blur-lg rounded-3xl p-6">
                    <h2 className="uppercase tracking-wider font-semibold mb-3 text-gray-400 text-xs">GENERAL</h2>
                    <SettingsItem icon={<MoonIcon className="w-5 h-5 text-gray-500" />} label="Dark Mode">
                        <ToggleSwitch enabled={isDarkMode} onChange={setIsDarkMode} />
                    </SettingsItem>
                    <hr className="border-gray-200/50 my-1"/>
                    <SettingsItem icon={<TrashIcon className="w-5 h-5 text-red-500" />} label="Clear Chat History" isDestructive>
                        <button><ChevronRightIcon className="w-5 h-5"/></button>
                    </SettingsItem>
                </div>

                <div className="bg-white/60 backdrop-blur-lg rounded-3xl p-6">
                     <SettingsItem icon={<ShieldCheckIcon className="w-5 h-5 text-gray-500" />} label="Privacy Policy">
                        <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                    </SettingsItem>
                    <hr className="border-gray-200/50 my-1"/>
                    <SettingsItem icon={<FileTextIcon className="w-5 h-5 text-gray-500" />} label="Terms of Service">
                        <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                    </SettingsItem>
                </div>

                <div className="text-center text-gray-400 text-xs py-4">
                    App Version 1.0.0
                </div>
            </div>
        </div>
    );
};

// ----------- NAVIGATION -----------

const BottomNavBar = ({ currentScreen, onNavigate }: { currentScreen: Screen; onNavigate: (screen: Screen) => void; }) => {
    const navItems = [
        { screen: Screen.Home, Icon: HomeIcon },
        { screen: Screen.Calendar, Icon: CalendarIcon },
        { screen: Screen.Voice, Icon: AiSparkleIcon, isCentral: true },
        { screen: Screen.Chat, Icon: ChatIcon },
        { screen: Screen.Settings, Icon: SettingsIcon },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 p-3 z-50">
            <div className="max-w-sm mx-auto bg-white/60 backdrop-blur-xl rounded-full flex justify-around items-center h-16 shadow-md">
                {navItems.map(({ screen, Icon, isCentral }) => {
                    const isActive = currentScreen === screen;
                    if (isCentral) {
                        return (
                            <button
                                key={screen}
                                onClick={() => onNavigate(screen)}
                                className="w-16 h-16 -mt-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-300"
                            >
                                <Icon className={`w-8 h-8 text-white`} />
                            </button>
                        );
                    }
                    return (
                        <button key={screen} onClick={() => onNavigate(screen)} className="p-2">
                            <Icon className={`w-6 h-6 transition-colors ${isActive ? 'text-gray-900' : 'text-gray-400'}`} />
                        </button>
                    );
                })}
            </div>
        </div>
    );
};


// ----------- MAIN APP COMPONENT -----------

export default function App() {
    const [screen, setScreen] = useState<Screen>(Screen.Home);

    const renderScreen = () => {
        switch (screen) {
            case Screen.Home:
                return <HomeScreen onNavigate={setScreen} />;
            case Screen.Voice:
                return <VoiceAnalysisScreen onNavigate={setScreen} />;
            case Screen.Chat:
                return <ChatScreen onNavigate={setScreen} />;
            case Screen.Settings:
                return <SettingsScreen onNavigate={setScreen} />;
            // Placeholder for other screens
            case Screen.Calendar:
            default:
                return <HomeScreen onNavigate={setScreen} />;
        }
    };

    return (
        <main className="relative w-full min-h-screen bg-gradient-to-b from-[#f0eaff] via-[#fdf2f2] to-[#fff3e0]">
             <div className="w-full h-full min-h-screen overflow-y-auto bg-white/20">
                {renderScreen()}
             </div>
            {screen !== Screen.Voice && screen !== Screen.Chat && <BottomNavBar currentScreen={screen} onNavigate={setScreen} />}
        </main>
    );
}