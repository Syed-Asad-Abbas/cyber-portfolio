import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  AlertTriangle,
  Wrench,
  ListChecks,
  Code2,
  Camera,
  Copy,
  Check,
  ShieldAlert,
  ExternalLink,
  Layers
} from 'lucide-react';

const ProjectModal = ({ project, onClose }) => {
  const dialogRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
      }
      document.body.style.overflow = 'hidden';
    } else if (dialog.open) {
      dialog.close();
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [project]);

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  const handleCopyCode = async () => {
    if (!project?.codeSnippet?.code) return;
    try {
      await navigator.clipboard.writeText(project.codeSnippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (!project) return null;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="modal-project-title"
      className="backdrop:bg-slate-950/85 backdrop:backdrop-blur-sm bg-transparent p-0 m-auto max-w-4xl w-[calc(100%-2rem)] max-h-[90vh] rounded-xl text-slate-200 font-mono open:flex open:flex-col shadow-2xl border border-slate-700/80"
    >
      <div className="bg-slate-900 flex flex-col max-h-[90vh] rounded-xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="sticky top-0 z-20 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-6 py-4 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded">
                {project.badge}
              </span>
              {project.supportingLabel && (
                <span className="text-[11px] uppercase tracking-wider text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded">
                  {project.supportingLabel}
                </span>
              )}
            </div>
            <h2 id="modal-project-title" className="text-xl md:text-2xl font-bold text-slate-100 leading-snug">
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study modal"
            className="p-2 rounded-lg border border-slate-700 bg-slate-800/80 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-8">
          {/* Cover Image & Tags */}
          {project.thumbnail && (
            <div className="rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
              <img
                src={project.thumbnail}
                alt={project.title}
                className="w-full max-h-80 object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-slate-800 text-emerald-400 px-2.5 py-1 rounded border border-slate-700 uppercase tracking-wider"
                >
                  {tag}
                </span>
              ))}
            </div>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
              >
                LIVE DASHBOARD <ExternalLink size={13} />
              </a>
            )}
          </div>

          {project.highlights?.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.highlights.map((item) => (
                <div
                  key={item.label}
                  className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5 space-y-1"
                >
                  <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                    <Layers size={12} /> {item.label}
                  </div>
                  <div className="text-xs text-slate-300 leading-relaxed">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Problem & How I Fixed It */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-950/70 border border-rose-500/20 rounded-lg p-5 space-y-2.5">
              <h3 className="text-sm font-bold uppercase tracking-widest text-rose-400 flex items-center gap-2">
                <AlertTriangle size={16} /> The Problem
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {project.problem}
              </p>
            </div>

            <div className="bg-slate-950/70 border border-emerald-500/20 rounded-lg p-5 space-y-2.5">
              <h3 className="text-sm font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                <Wrench size={16} /> How I Fixed It
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {project.howFixed}
              </p>
            </div>
          </div>

          {/* Steps Taken */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
              <ListChecks size={16} /> Steps Taken
            </h3>
            <ol className="space-y-3">
              {project.steps.map((step, index) => (
                <li
                  key={index}
                  className="flex gap-3.5 bg-slate-950/50 border border-slate-800/80 rounded-lg p-4 text-sm text-slate-300 leading-relaxed"
                >
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded px-2 py-0.5 h-fit shrink-0">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Detection Rule / Code Snippet */}
          {project.codeSnippet && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                  <Code2 size={16} /> {project.codeSnippet.title}
                </h3>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="flex items-center gap-1.5 text-xs px-3 py-1 rounded border border-slate-700 bg-slate-800 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors"
                >
                  {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="bg-slate-950 border border-slate-800 rounded-lg p-4 overflow-x-auto text-xs text-emerald-300/90 leading-relaxed">
                <code>{project.codeSnippet.code}</code>
              </pre>
            </div>
          )}

          {/* Screenshots / Evidence Placeholders */}
          {project.screenshots?.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-sm font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                  <Camera size={16} /> Evidence &amp; Screenshots
                </h3>
                {project.screenshotNote && (
                  <span className="text-[11px] text-amber-300/90 flex items-center gap-1.5">
                    <ShieldAlert size={13} className="shrink-0" />
                    {project.screenshotNote}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.screenshots.map((shot, idx) => (
                  <div
                    key={idx}
                    className="border border-dashed border-slate-700 bg-slate-950/60 rounded-lg p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-200">
                        {shot.title}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 border border-slate-800 px-1.5 py-0.5 rounded">
                        Artifact {idx + 1}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {shot.caption}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};

export default ProjectModal;
