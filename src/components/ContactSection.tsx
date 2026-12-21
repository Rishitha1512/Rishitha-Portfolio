import { ArrowRight, Check, Copy, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PORTFOLIO_PROFILE } from '../data/portfolio';
import {
  validateContactForm,
  type ContactFormErrors,
} from '../scene/metamorphosisMath';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submittedData, setSubmittedData] = useState<{
    name: string;
    email: string;
    message: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validateContactForm({ name, email, message });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmittedData({
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    });
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
    setSubmittedData(null);
  };

  return (
    <section
      id="flight"
      aria-labelledby="heading-flight"
      className="relative z-10 min-h-[100vh] flex items-center px-6 pt-20 pb-28 md:px-12"
    >
      <div className="mx-auto w-full max-w-[1360px]">
        {/* Open-sky minimalist correspondence — zero enclosing boxes */}
        <div className="max-w-[520px]">
          <div className="flex items-center gap-3 text-xs font-medium tracking-wide text-[#466284]">
            <span className="tabular-nums">05</span>
            <span className="h-px w-8 bg-[#2b6cb0]/35" aria-hidden="true" />
            <span>Flight</span>
          </div>

          <h2
            id="heading-flight"
            className="font-display mt-4 text-5xl sm:text-[3.5rem] font-semibold leading-[1.04] tracking-tight text-[#132640] text-balance"
          >
            Let’s create something light and lasting together
          </h2>

          <p className="mt-4 text-[15px] leading-relaxed text-[#2d4868] max-w-[46ch]">
            {PORTFOLIO_PROFILE.availability}. Write for engineering roles, freelance collaborations, or simply to say hello.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-5 pb-6 border-b border-[#2b6cb0]/18">
            <a
              href={`mailto:${PORTFOLIO_PROFILE.email}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#1f5590] underline decoration-[#2b6cb0]/35 underline-offset-4 transition-colors hover:text-[#132640] hover:decoration-[#132640]"
            >
              <Mail className="h-4 w-4 shrink-0" />
              <span>{PORTFOLIO_PROFILE.email}</span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#466284] transition-colors hover:text-[#132640] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2b6cb0] cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2b6cb0]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy email</span>
                </>
              )}
            </button>
          </div>

          {submittedData ? (
            <div className="mt-8 space-y-5" role="status" aria-live="polite">
              <div className="border-b border-[#2b6cb0]/18 pb-6">
                <p className="font-display text-3xl font-semibold text-[#132640]">
                  Message ready to send
                </p>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#2d4868]">
                  Thank you, <span className="font-semibold text-[#132640]">{submittedData.name}</span>. Your note from{' '}
                  <span className="font-medium text-[#132640]">{submittedData.email}</span> has been captured locally. Connect this form to your preferred email service when you publish.
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="text-sm font-medium text-[#1f5590] underline decoration-[#2b6cb0]/40 underline-offset-4 transition-colors hover:text-[#132640] cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-medium text-[#466284] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Alex Morgan"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  className="w-full rounded-none border-0 border-b border-[#2b6cb0]/30 bg-transparent px-0 py-2 text-[15px] text-[#132640] placeholder:text-[#6f89a8] transition-colors focus:border-[#1f5590] focus:outline-none"
                />
                {errors.name && (
                  <p id="contact-name-error" className="mt-1.5 text-xs text-[#9b2c2c]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-medium text-[#466284] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="alex@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  className="w-full rounded-none border-0 border-b border-[#2b6cb0]/30 bg-transparent px-0 py-2 text-[15px] text-[#132640] placeholder:text-[#6f89a8] transition-colors focus:border-[#1f5590] focus:outline-none"
                />
                {errors.email && (
                  <p id="contact-email-error" className="mt-1.5 text-xs text-[#9b2c2c]">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[#466284] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={2}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder="Tell me about your role, project, or idea..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="w-full rounded-none border-0 border-b border-[#2b6cb0]/30 bg-transparent px-0 py-2 text-[15px] text-[#132640] placeholder:text-[#6f89a8] transition-colors focus:border-[#1f5590] focus:outline-none resize-y"
                />
                {errors.message && (
                  <p id="contact-message-error" className="mt-1.5 text-xs text-[#9b2c2c]">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#1f5590] px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-[#174070] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b6cb0] cursor-pointer whitespace-nowrap"
                >
                  <span>Send Message</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
                <p className="text-xs text-[#466284]">
                  Replies usually within 1–2 days
                </p>
              </div>
            </form>
          )}

          <footer className="mt-12 pt-5 border-t border-[#2b6cb0]/14 flex flex-wrap items-center justify-between gap-4 text-xs text-[#466284]">
            <span>© {new Date().getFullYear()} {PORTFOLIO_PROFILE.name}</span>
            <div className="flex items-center gap-5">
              {PORTFOLIO_PROFILE.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  className="transition-colors hover:text-[#132640]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
