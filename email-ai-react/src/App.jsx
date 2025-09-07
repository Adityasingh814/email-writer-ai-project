// import { useState } from 'react';
// import { Container, TextField, Typography, Box, FormControl, InputLabel, Select, MenuItem, Button, CircularProgress } from '@mui/material';
// import axios from 'axios';
// function App() {
//   const [emailContent, setEmailContent] = useState('');
//   const [tone, setTone] = useState('');
//   const [generatedReply, setGeneratedReply] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
 
//   const handleSubmit=async()=>{
//     setLoading(true)
//     setError('');
//     try{
//      const response = await axios.post("http://localhost:8080/api/email/generate",{
//       emailContent,tone
//      });
//      setGeneratedReply(typeof response.data === 'string' ? response.data : JSON.stringify(response.data))
//     }catch(error){
//       setError('Failed to generate the email reply.Please try again.')
//       console.log(error);
//     }finally{
//       setLoading(false);
//     }

//   };
//   return (
//     <Container maxWidth="md" sx={{ py: 4 }}>
//       <Typography variant="h3" component="h1" gutterBottom>
//         Email AI Assistant
//       </Typography>

//       <Box sx={{ mx: 3}}>
//         <TextField
//           fullWidth
//           multiline
//           rows={6}
//           variant="outlined"
//           label="Original Email Content"
//           value={emailContent}
//           onChange={(e) => setEmailContent(e.target.value)}
//           sx={{ mb: 2 }}
//         />
     

//       <FormControl fullWidth sx={{ mb: 2 }}>
//         <InputLabel>Tone (Optional)</InputLabel>
//         <Select
//           value={tone}
//           label="Tone (Optional)"
//           onChange={(e) => setTone(e.target.value)}
//         >
//           <MenuItem value="">None</MenuItem>
//           <MenuItem value="professional">Professional</MenuItem>
//           <MenuItem value="casual">Casual</MenuItem>
//           <MenuItem value="friendly">Friendly</MenuItem> {/* ✅ Corrected spelling */}
//         </Select>
//       </FormControl>
//       <Button
//       variant='contained'
//       onClick={handleSubmit}
//       disabled={!emailContent || loading}
//       fullWidth>
//       {loading?<CircularProgress size={24}/> : "Generate AI Reply"}
//       </Button>
//       </Box>
//       {error && (
//            <Typography color='error' sx={{mb:2}}>
//            {error}
//          </Typography>
//       )}
//       {generatedReply&&(
//             <Box sx={{mt:3}}>
//               <Typography variant='h6' gutterBottom>
//                   Generated Reply :
//               </Typography>
//               <TextField fullWidth multiline rows={6} variant='outlined' value={generatedReply || ''} InputProps={{readOnly:true}}/>
//               <Button variant='outlined' sx={{mt:2}} onClick={()=>navigator.clipboard.writeText(generatedReply)}>
//                 Copy to clipboard
//               </Button>
                
//             </Box>
//       )}
//     </Container>

//   );
// }

// export default App;

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

// --- SVG Icons ---
// Using inline SVGs to keep everything in one file and avoid external dependencies.

const SparklesIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m12 3-1.9 5.8-5.8 1.9 5.8 1.9 1.9 5.8 1.9-5.8 5.8-1.9-5.8-1.9Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
  </svg>
);

const CopyIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
  </svg>
);

const CheckIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M20 6 9 17l-5-5"/>
    </svg>
);

// --- Particle Background Component ---
// This creates the cool, dynamic background visualization.
const ParticleBackground = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        let particlesArray = [];
        const numberOfParticles = 80;

        class Particle {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 1 - 0.5;
                this.speedY = Math.random() * 1 - 0.5;
                this.color = 'rgba(192, 132, 252, 0.5)'; // A nice purple color
            }
            update() {
                if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
                if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
                this.x += this.speedX;
                this.y += this.speedY;
            }
            draw() {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const init = () => {
            particlesArray = [];
            for (let i = 0; i < numberOfParticles; i++) {
                let x = Math.random() * canvas.width;
                let y = Math.random() * canvas.height;
                particlesArray.push(new Particle(x, y));
            }
        };

        const connect = () => {
            let opacityValue = 1;
            for (let a = 0; a < particlesArray.length; a++) {
                for (let b = a; b < particlesArray.length; b++) {
                    let distance = Math.sqrt(
                        (particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x) +
                        (particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y)
                    );
                    if (distance < 120) {
                        opacityValue = 1 - (distance / 120);
                        ctx.strokeStyle = `rgba(192, 132, 252, ${opacityValue})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                        ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                        ctx.stroke();
                    }
                }
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particlesArray.length; i++) {
                particlesArray[i].update();
                particlesArray[i].draw();
            }
            connect();
            animationFrameId = requestAnimationFrame(animate);
        };

        init();
        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full -z-10" />;
};


// --- Main App Component ---
function App() {
  const [emailContent, setEmailContent] = useState('');
  const [tone, setTone] = useState('');
  const [generatedReply, setGeneratedReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copyText, setCopyText] = useState('Copy to Clipboard');

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    setGeneratedReply('');
    setCopyText('Copy to Clipboard');
    try {
      // --- IMPORTANT ---
      // Replace with your actual backend API endpoint.
      // The example uses a localhost URL as in your original code.
      const response = await axios.post("http://localhost:8080/api/email/generate", {
        emailContent,
        tone
      });

      setGeneratedReply(typeof response.data === 'string' ? response.data : JSON.stringify(response.data));

    } catch (error) {
      setError('Failed to generate email reply. Please check your connection or API endpoint and try again.');
      console.error("API Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    // This method is more robust for environments like iframes
    const textArea = document.createElement("textarea");
    textArea.value = generatedReply;
    textArea.style.position = "fixed"; // prevent scrolling to bottom
    textArea.style.left = "-9999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      setCopyText('Copied!');
      setTimeout(() => setCopyText('Copy to Clipboard'), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
      setCopyText('Failed to copy');
       setTimeout(() => setCopyText('Copy to Clipboard'), 2000);
    }
    document.body.removeChild(textArea);
  };


  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-4 flex flex-col items-center justify-center relative overflow-hidden">
        <ParticleBackground />

        <main className="w-full max-w-4xl bg-slate-900/50 backdrop-blur-lg border border-slate-700 rounded-2xl shadow-2xl shadow-purple-500/10 z-10">
            <div className="p-6 md:p-8">
                <div className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 to-sky-400 text-transparent bg-clip-text">
                        Email AI Assistant
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Paste any email below and let AI craft the perfect reply for you.
                    </p>
                </div>

                <div className="space-y-6">
                    <div>
                        <label htmlFor="emailContent" className="block text-sm font-medium text-slate-300 mb-2">Original Email Content</label>
                        <textarea
                            id="emailContent"
                            rows={8}
                            className="w-full bg-slate-800/80 border border-slate-600 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-shadow duration-300"
                            placeholder="Paste the email you received here..."
                            value={emailContent}
                            onChange={(e) => setEmailContent(e.target.value)}
                        />
                    </div>
                    
                    <div>
                         <label htmlFor="tone" className="block text-sm font-medium text-slate-300 mb-2">Response Tone (Optional)</label>
                        <select
                            id="tone"
                            value={tone}
                            onChange={(e) => setTone(e.target.value)}
                            className="w-full bg-slate-800/80 border border-slate-600 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-shadow duration-300 appearance-none"
                            style={{ background: 'url(\'data:image/svg+xml;utf8,<svg fill="rgb(148, 163, 184)" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M7 10l5 5 5-5z"/></svg>\') no-repeat right 12px center', backgroundSize: '20px' }}
                        >
                            <option value="">Default</option>
                            <option value="professional">Professional</option>
                            <option value="casual">Casual</option>
                            <option value="friendly">Friendly</option>
                            <option value="formal">Formal</option>
                            <option value="humorous">Humorous</option>
                        </select>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={!emailContent || loading}
                        className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-purple-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-purple-500 shadow-lg shadow-purple-500/30"
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Generating...
                            </>
                        ) : (
                            <>
                                <SparklesIcon className="w-5 h-5" />
                                Generate AI Reply
                            </>
                        )}
                    </button>
                </div>

                {error && (
                    <div className="mt-6 p-4 bg-red-500/20 border border-red-500/50 text-red-300 rounded-lg">
                        <p className="font-semibold">Error</p>
                        <p>{error}</p>
                    </div>
                )}
                
                {(loading || generatedReply) && (
                     <div className="mt-8 pt-6 border-t border-slate-700">
                        <h2 className="text-xl font-semibold text-slate-200 mb-4">Generated Reply</h2>
                         <div className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 min-h-[210px] text-slate-300 whitespace-pre-wrap">
                            {loading ? "Crafting the perfect response..." : generatedReply}
                         </div>
                         
                         {!loading && generatedReply && (
                             <button
                                 onClick={handleCopy}
                                 className="mt-4 flex items-center justify-center gap-2 bg-sky-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-sky-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500"
                            >
                                {copyText === 'Copied!' ? <CheckIcon className="w-5 h-5"/> : <CopyIcon className="w-5 h-5" />}
                                {copyText}
                             </button>
                         )}
                    </div>
                )}
            </div>
        </main>
        
        <footer className="text-center text-slate-500 text-sm p-4 z-10">
            <p>Designed to make your conversations effortless.</p>
        </footer>
    </div>
  );
}

export default App;