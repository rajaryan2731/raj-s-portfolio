import { useState } from 'react';
import { ActionPillId, HeroSection } from './components/HeroSection';
import { NavDestination, Navbar } from './components/Navbar';
import { ScrubVideoBackground } from './components/ScrubVideoBackground';

const INITIAL_MESSAGE =
  'Glad you stopped by. Good work tends to speak for itself. What would you like to explore?';

const RESPONSES: Record<ActionPillId | NavDestination, string> = {
  projects:
    'I build interactive web experiences, design systems, and full-stack products with sharp motion and precision engineering.',
  work:
    'Selected work spans creative frontends, interactive product launches, and responsive design systems crafted end to end.',
  about:
    "I'm Raj Aryan Gupta—a creative developer and designer focused on bridging editorial aesthetics with fast, tactile interfaces.",
  skills:
    'React, TypeScript, Next.js, Tailwind CSS, Canvas & motion engineering, Node.js, and Figma—built for speed and craft.',
  resume:
    'Downloading my resume now—feel free to reach out at rajaryan.gupta05@gmail.com to chat about roles or collaborations.',
  contact:
    'Open to full-time roles, freelance projects, and ambitious ideas—click my email below to copy it straight to your clipboard.',
};

const RESUME_CONTENT = [
  'RAJ ARYAN GUPTA',
  'Creative Developer & Designer',
  'Email: rajaryan.gupta05@gmail.com',
  'LinkedIn: https://www.linkedin.com/in/raj-aryan-gupta',
  '',
  'SUMMARY',
  'Creative developer and designer focused on interactive web experiences,',
  'high-craft user interfaces, motion engineering, and full-stack products.',
  '',
  'CORE SKILLS & STACK',
  '- Frontend: React, TypeScript, Next.js, Vite, Tailwind CSS, HTML5 Canvas',
  '- Design & Motion: Figma, Design Systems, Micro-interactions, Prototyping',
  '- Backend & Tooling: Node.js, Express, REST APIs, Git',
].join('\n');

function triggerResumeDownload() {
  const blob = new Blob([RESUME_CONTENT], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Raj_Aryan_Gupta_Resume.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

interface DialogueState {
  message: string;
  startDelay: number;
}

export default function App() {
  const [dialogue, setDialogue] = useState<DialogueState>({
    message: INITIAL_MESSAGE,
    startDelay: 600,
  });

  const handleSelectAction = (action: ActionPillId) => {
    if (action === 'resume') {
      triggerResumeDownload();
    }
    setDialogue({
      message: RESPONSES[action],
      startDelay: 80,
    });
  };

  const handleSelectDestination = (destination: NavDestination) => {
    if (destination === 'resume') {
      triggerResumeDownload();
    }
    setDialogue({
      message: RESPONSES[destination],
      startDelay: 80,
    });
  };

  const handleResetHome = () => {
    setDialogue({
      message: INITIAL_MESSAGE,
      startDelay: 80,
    });
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ScrubVideoBackground />
      <Navbar
        onSelectDestination={handleSelectDestination}
        onResetHome={handleResetHome}
      />
      <HeroSection
        message={dialogue.message}
        startDelay={dialogue.startDelay}
        onSelectAction={handleSelectAction}
      />
    </div>
  );
}
