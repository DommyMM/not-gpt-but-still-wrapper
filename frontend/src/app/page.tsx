'use client';

import { useEffect } from 'react';

export default function Home() {
  useEffect(() => {
    const cards = document.querySelectorAll(".glow-card");
    const cardsContainer = document.querySelector(".cards-container");
    
    const handleMouseMove = (e: MouseEvent) => {
      cards.forEach((card) => {
        const cardElement = card as HTMLElement;
        const rect = cardElement.getBoundingClientRect();
        
        // Calculate distance from cursor to card center
        const cardCenterX = rect.left + rect.width / 2;
        const cardCenterY = rect.top + rect.height / 2;
        const distanceX = e.clientX - cardCenterX;
        const distanceY = e.clientY - cardCenterY;
        const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
        
        // Activation radius (adjust this to control when the glow appears)
        const activationRadius = 400;
        
        if (distance < activationRadius) {
          // Calculate angle for the glow effect
          const mouseX = e.clientX - rect.left - rect.width / 2;
          const mouseY = e.clientY - rect.top - rect.height / 2;
          let angle = Math.atan2(mouseY, mouseX) * (180 / Math.PI);
          angle = (angle + 360) % 360;
          
          // Calculate opacity based on distance (closer = brighter)
          const opacity = Math.max(0, (activationRadius - distance) / activationRadius);
          
          cardElement.style.setProperty("--start", (angle + 60).toString());
          cardElement.style.setProperty("--glow-opacity", opacity.toString());
          cardElement.classList.add("glow-active");
        } else {
          cardElement.style.setProperty("--glow-opacity", "0");
          cardElement.classList.remove("glow-active");
        }
      });
    };

    if (cardsContainer) {
      cardsContainer.addEventListener("mousemove", handleMouseMove as EventListener);
      cardsContainer.addEventListener("mouseleave", () => {
        cards.forEach((card) => {
          const cardElement = card as HTMLElement;
          cardElement.style.setProperty("--glow-opacity", "0");
          cardElement.classList.remove("glow-active");
        });
      });
    }

    return () => {
      if (cardsContainer) {
        cardsContainer.removeEventListener("mousemove", handleMouseMove as EventListener);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-cyan-500/20 rounded-full blur-2xl animate-bounce"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
          {/* Main Headline */}
          <div className="animate-fade-in-up">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
              Talk to AI
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 animate-gradient">
                with Different Models
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              Compare AI models with voice input, real-time translation, 
              and fast response speeds up to 2600+ tokens per second.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="animate-fade-in-up delay-300 flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <button className="group relative bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold py-4 px-8 rounded-full text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/25 min-w-[200px] select-none">
              <span className="relative z-10 flex items-center justify-center gap-3">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                </svg>
                Start Voice Chat
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-700 to-cyan-700 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
            
            <button className="group relative border-2 border-gray-400 text-gray-300 hover:text-white hover:border-white font-semibold py-4 px-8 rounded-full text-lg transition-all duration-300 hover:scale-105 hover:bg-white/10 min-w-[200px] select-none">
              <span className="flex items-center justify-center gap-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Start Text Chat
              </span>
            </button>
          </div>

          {/* Feature Cards with Glow Effect */}
          <div className="cards-container grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="glow-card animate-fade-in-up delay-500 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 transition-all duration-200 cursor-pointer relative overflow-hidden select-none">
              <div className="glow"></div>
              <div className="relative z-20">
                <h3 className="text-xl font-semibold text-white mb-3 transition-colors duration-200">Voice Conversations</h3>
                <p className="text-gray-300 transition-colors duration-200">Speak naturally and hear AI responses with speech-to-text and text-to-speech technology.</p>
              </div>
            </div>

            <div className="glow-card animate-fade-in-up delay-700 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 transition-all duration-200 cursor-pointer relative overflow-hidden select-none">
              <div className="glow"></div>
              <div className="relative z-20">
                <h3 className="text-xl font-semibold text-white mb-3 transition-colors duration-200">Multiple Models</h3>
                <p className="text-gray-300 transition-colors duration-200">Compare different AI models and see how they respond to the same questions.</p>
              </div>
            </div>

            <div className="glow-card animate-fade-in-up delay-900 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 transition-all duration-200 cursor-pointer relative overflow-hidden select-none">
              <div className="glow"></div>
              <div className="relative z-20">
                <h3 className="text-xl font-semibold text-white mb-3 transition-colors duration-200">Real-time Translation</h3>
                <p className="text-gray-300 transition-colors duration-200">Translate conversations across multiple languages to communicate globally.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Models Section */}
      <div className="relative bg-black/20 backdrop-blur-sm py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Compare AI Models
          </h2>
          <p className="text-gray-300 mb-12 text-lg">
            See how different language models perform
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "Llama 3.1 8B", speed: "2200", desc: "Fast & Balanced" },
              { name: "Llama 3.3 70B", speed: "2100", desc: "Most Powerful" },
              { name: "Qwen 3 32B", speed: "2100", desc: "Advanced Reasoning" },
              { name: "Llama 4 Scout", speed: "2600", desc: "Fastest Response" }
            ].map((model, index) => (
              <div key={model.name} className={`animate-fade-in-up delay-${(index + 1) * 200} bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300`}>
                <h3 className="text-white font-semibold mb-2">{model.name}</h3>
                <div className="text-2xl font-bold text-cyan-400 mb-1">{model.speed}</div>
                <div className="text-sm text-gray-400 mb-2">tokens/second</div>
                <p className="text-gray-300 text-sm">{model.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Demo Section */}
      <div className="relative py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-8">
            See It In Action
          </h2>
          
          <div className="bg-gradient-to-r from-purple-900/50 to-cyan-900/50 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
            <div className="flex items-center justify-center mb-6">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse delay-200"></div>
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse delay-400"></div>
              </div>
            </div>
            
            <div className="space-y-4 text-left max-w-2xl mx-auto">
              <div className="flex justify-end">
                <div className="bg-purple-600 text-white rounded-2xl rounded-tr-sm px-4 py-2 max-w-xs">
                  "Explain quantum computing in simple terms"
                </div>
              </div>
              
              <div className="flex justify-start">
                <div className="bg-gray-700 text-white rounded-2xl rounded-tl-sm px-4 py-2 max-w-xs">
                  "Quantum computing uses quantum mechanics to process information differently than traditional computers..."
                </div>
              </div>
              
              <div className="flex justify-center">
                <div className="text-cyan-400 text-sm animate-pulse">
                  Generated at 2,200 tokens/second
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative border-t border-gray-800 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            Built with Next.js, FastAPI, and Cerebras AI
            <span className="mx-1">•</span>
            <a href="https://github.com/DommyMM/ai-voice-chat-demo" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300 transition-colors">
              Open Source on GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}