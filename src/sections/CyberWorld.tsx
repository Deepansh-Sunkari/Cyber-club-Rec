'use client';

import { useState } from 'react';
import { Globe2, ArrowUpRight } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';

const domains = [
  ['Network Security', 'Understand the protocols and defenses that keep systems connected safely.', 'Start with TCP/IP, DNS, and packet analysis.'],
  ['Web Security', 'Explore how websites work and how developers prevent common security mistakes.', 'Start with HTTP, browser tools, and OWASP learning labs.'],
  ['Cryptography', 'Discover the mathematics of secrets, integrity, and trust.', 'Start with encodings, classical ciphers, and hashing.'],
  ['Digital Forensics', 'Reconstruct a story from evidence in controlled training data.', 'Start with file signatures, metadata, and evidence handling.'],
  ['OSINT', 'Learn to verify information using public, non-sensitive training sources.', 'Start with source evaluation and ethical research practices.'],
  ['Malware Analysis', 'Study malicious behavior safely through reports and isolated training environments.', 'Start with operating systems and static analysis concepts.'],
  ['Cloud Security', 'Understand identities, permissions, and defensive architecture in the cloud.', 'Start with least privilege and shared responsibility.'],
  ['Reverse Engineering', 'Learn how programs behave by inspecting purpose-built exercises.', 'Start with programming fundamentals and assembly concepts.'],
  ['Incident Response', 'Practice the decisions teams make when something goes wrong.', 'Start with preparation, detection, containment, and recovery.']
];

// Rich shades of cyber green for spokes and node highlights
const GREEN_SHADES = [
  '#00ff66', // Electric Neon Green
  '#a3ff12', // Toxic Bright Lime
  '#39ff88', // Cyber Mint Green
  '#22c55e', // Emerald Cyber Green
  '#76ff03', // Acid Laser Green
  '#00e676', // Spring Neon Green
  '#b2ff59', // Bright Chartreuse
  '#10b981', // Quantum Teal Green
  '#69f0ae'  // Neon Foam Green
];

export function CyberWorld() {
  const [active, setActive] = useState(0);

  return (
    <section id="cyberworld" className="content-section cyberworld-section">
      <SectionTitle
        node="03"
        label="CONNECTED KNOWLEDGE"
        title="Enter CyberWorld."
        description="Nine domains. Infinite questions. Choose a node and find where your curiosity leads."
      />
      <div className="network-layout">
        <div className="network-map">
          <svg className="network-lines" viewBox="0 0 600 600" aria-hidden="true">
            <defs>
              <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a3ff12" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#00ff66" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
              </linearGradient>
            </defs>

            {/* Inner Concentric Decorative Rings */}
            <circle cx="300" cy="300" r="95" fill="none" stroke="#00ff66" strokeWidth="1" strokeDasharray="3 6" opacity="0.35" />
            <circle cx="300" cy="300" r="160" fill="none" stroke="#a3ff12" strokeWidth="1.2" strokeDasharray="4 8" opacity="0.45" />

            {/* Main Glowing Outer Ring */}
            <circle cx="300" cy="300" r="228" fill="none" stroke="url(#ring-gradient)" strokeWidth="2.5" filter="url(#neon-glow)" />
            <circle cx="300" cy="300" r="228" fill="none" stroke="#39ff88" strokeWidth="1" strokeDasharray="6 12" opacity="0.7" />

            {/* Spokes to domain nodes */}
            {domains.map((_, i) => {
              const a = (i * 2 * Math.PI) / domains.length - Math.PI / 2;
              const x2 = 300 + 228 * Math.cos(a);
              const y2 = 300 + 228 * Math.sin(a);
              const isActive = i === active;
              const shade = GREEN_SHADES[i % GREEN_SHADES.length];

              return (
                <g key={i}>
                  <line
                    x1="300"
                    y1="300"
                    x2={x2}
                    y2={y2}
                    stroke={isActive ? '#00ff66' : shade}
                    strokeWidth={isActive ? '3' : '1.8'}
                    strokeOpacity={isActive ? '1' : '0.6'}
                    strokeDasharray={isActive ? '0' : '5 5'}
                    filter={isActive ? 'url(#neon-glow)' : undefined}
                  />
                  {/* Glowing node connection joint */}
                  <circle
                    cx={x2}
                    cy={y2}
                    r={isActive ? '6' : '4'}
                    fill={isActive ? '#00ff66' : shade}
                    filter="url(#neon-glow)"
                  />
                </g>
              );
            })}
          </svg>

          {/* Central Cyber World Core */}
          <div className="network-core">
            <Globe2 />
            <span>
              CYBER
              <br />
              WORLD
            </span>
          </div>

          {/* Domain Node Buttons around the circle */}
          {domains.map(([name], i) => {
            const a = (i * 2 * Math.PI) / domains.length - Math.PI / 2;
            const shade = GREEN_SHADES[i % GREEN_SHADES.length];
            const isActive = i === active;

            return (
              <button
                key={name}
                className={'domain-node ' + (isActive ? 'active' : '')}
                style={{
                  left: `${50 + 38 * Math.cos(a)}%`,
                  top: `${50 + 38 * Math.sin(a)}%`,
                  borderColor: isActive ? '#00ff66' : `${shade}66`,
                  color: isActive ? '#39ff88' : '#c3d5c5',
                }}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                aria-pressed={isActive}
              >
                <span style={{ color: shade }}>{String(i + 1).padStart(2, '0')}</span>
                {name}
              </button>
            );
          })}
        </div>

        {/* Selected Domain Node Details */}
        <aside className="domain-detail" aria-live="polite">
          <span className="eyebrow" style={{ color: GREEN_SHADES[active % GREEN_SHADES.length] }}>
            SELECTED NODE / {String(active + 1).padStart(2, '0')}
          </span>
          <h3>{domains[active][0]}</h3>
          <p>{domains[active][1]}</p>
          <div className="learning-path">
            <small style={{ color: GREEN_SHADES[active % GREEN_SHADES.length] }}>YOUR FIRST STEP</small>
            <p>{domains[active][2]}</p>
          </div>
          <a className="text-link" href="#tools">
            EXPLORE THE ARSENAL <ArrowUpRight size={16} />
          </a>
        </aside>
      </div>
    </section>
  );
}
