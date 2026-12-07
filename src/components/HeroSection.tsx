import { useEffect, useRef, useState } from 'react';
import { useTypewriter } from '../hooks/useTypewriter';

export type ActionPillId = 'projects' | 'about' | 'skills' | 'resume';

interface HeroSectionProps {
  message: string;
  startDelay: number;
  onSelectAction: (action: ActionPillId) => void;
}

const WHITE_PILLS: Array<{ id: ActionPillId; label: string }> = [
  { id: 'projects', label: 'See my projects' },
  { id: 'about', label: 'About me' },
  { id: 'skills', label: 'Skills & stack' },
  { id: 'resume', label: 'Download resume' },
];

const CONTACT_EMAIL = 'rajaryan.gupta05@gmail.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/raj-aryan-gupta';

function CopyIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="4"
        y="4"
        width="6.5"
        height="6.5"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M8 4V2.5C8 1.94772 7.55228 1.5 7 1.5H2.5C1.94772 1.5 1.5 1.94772 1.5 2.5V7C1.5 7.55228 1.94772 8 2.5 8H4"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M2.25 6.25L4.75 8.75L9.75 3.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5ZM.5 8.5h4V23h-4V8.5Zm7.5 0h3.83v1.98h.05c.53-1.01 1.84-2.08 3.79-2.08 4.05 0 4.8 2.67 4.8 6.14V23h-4v-7.48c0-1.78-.03-4.08-2.48-4.08-2.49 0-2.87 1.94-2.87 3.95V23h-4V8.5Z" />
    </svg>
  );
}

export function HeroSection({
  message,
  startDelay,
  onSelectAction,
}: HeroSectionProps) {
  const { displayed, done } = useTypewriter(message, 38, startDelay);
  const [pillsVisible, setPillsVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPillsVisible(true);
    }, 400);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = CONTACT_EMAIL;
      textarea.setAttribute('readonly', '');
      textarea.className = 'fixed opacity-0 pointer-events-none';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (copyTimerRef.current !== undefined) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <main className="relative z-[1] h-[100dvh] w-full flex flex-col justify-end pt-20 pb-[calc(env(safe-area-inset-bottom,0px)+2.5rem)] md:justify-center md:pt-0 md:pb-0 px-5 sm:px-8 md:px-10 overflow-hidden">
      <div className="max-w-xl relative z-10">
        {/* 1. Blurred intro label */}
        <p className="pointer-events-none select-none mb-5 sm:mb-6 text-[clamp(18px,4vw,26px)] leading-[1.3] font-normal text-white blur-[4px]">
          Hey, I&apos;m Raj Aryan Gupta,
          <br />
          Creative Developer &amp; Designer
        </p>

        {/* 2. Typewriter text */}
        <p
          aria-live="polite"
          className="text-white mb-5 sm:mb-6 text-[clamp(18px,4vw,26px)] leading-[1.35] font-normal min-h-[54px]"
        >
          {displayed}
          {!done && (
            <span
              aria-hidden="true"
              className="inline-block w-[2px] h-[1.1em] bg-white align-middle ml-[2px] animate-[blink_1s_step-end_infinite]"
            />
          )}
        </p>

        {/* 3. Action pill buttons */}
        <div
          className={`flex flex-wrap gap-y-1 transition-[opacity,transform] duration-[400ms] ease-[ease] ${
            pillsVisible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-2'
          }`}
        >
          {WHITE_PILLS.map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => onSelectAction(pill.id)}
              className="inline-flex items-center justify-center bg-white text-black border border-black/10 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {pill.label}
            </button>
          ))}

          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={
              copied
                ? `Copied ${CONTACT_EMAIL} to clipboard`
                : `Copy ${CONTACT_EMAIL} to clipboard`
            }
            className="inline-flex items-center justify-center gap-2 sm:gap-3 text-white bg-transparent border border-white rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>
              Reach me:{' '}
              <span className="underline underline-offset-1">
                {CONTACT_EMAIL}
              </span>
            </span>
            {copied ? <CheckIcon /> : <CopyIcon />}
          </button>

          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Raj Aryan Gupta on LinkedIn"
            className="inline-flex items-center justify-center gap-2 text-white bg-transparent border border-white rounded-full text-[13px] sm:text-[15px] px-3.5 sm:px-4 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <LinkedInIcon />
            <span className="sr-only">LinkedIn</span>
          </a>
        </div>
      </div>
    </main>
  );
}
