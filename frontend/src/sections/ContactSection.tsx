import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { SocialLinksRow } from '../components/ui/SocialLinksRow';
import { contactService } from '../services/contactService';
import { extractApiError } from '../utils/format';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters).'),
  email: z.string().trim().email('Please enter a valid email address.'),
  subject: z.string().trim().min(3, 'Please enter a subject (at least 3 characters).'),
  message: z.string().trim().min(10, 'Please enter a message (at least 10 characters).'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactSection() {
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitSuccess(false);
    setSubmitError(null);
    try {
      await contactService.submit(values);
      setSubmitSuccess(true);
      reset();
    } catch (err) {
      setSubmitError(extractApiError(err, 'Unable to send message right now.'));
    }
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeading
                eyebrow="Get In Touch"
                title="Let's build something reliable."
                description="Have a full-stack web project, Shopify customization, or engineering opportunity in mind? Submit the form and it goes directly to my inbox and CMS dashboard."
              />

              <div className="mt-8 space-y-4">
                <a
                  href="mailto:devmaharob@gmail.com"
                  className="flex items-center gap-4 rounded-2xl border border-[#24242b] bg-[#141418] p-4 transition-colors hover:border-[#ff5a1f]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ff5a1f] text-white">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                      Email
                    </p>
                    <p className="truncate text-sm font-semibold text-white">
                      devmaharob@gmail.com
                    </p>
                  </div>
                </a>

                <a
                  href="tel:01817850177"
                  className="flex items-center gap-4 rounded-2xl border border-[#24242b] bg-[#141418] p-4 transition-colors hover:border-[#ff5a1f]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ff5a1f] text-white">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                      Phone
                    </p>
                    <p className="text-sm font-semibold text-white">01817850177</p>
                  </div>
                </a>

                <div className="flex items-center gap-4 rounded-2xl border border-[#24242b] bg-[#141418] p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ff5a1f] text-white">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                      Location
                    </p>
                    <p className="text-sm font-semibold text-white">
                      Mohakhali, Dhaka, Bangladesh
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <p className="mb-3 font-mono text-xs uppercase tracking-[0.16em] text-neutral-400">
                  Connect With Me
                </p>
                <SocialLinksRow showLabels />
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <ParallaxCard parallaxOffset={10} tiltStrength={2}>
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="rounded-3xl border border-[#24242b] bg-[#141418] p-6 sm:p-8 lg:p-10"
                >
                  <h2 className="font-display text-3xl text-white sm:text-4xl">
                    Send a Message
                  </h2>
                  <p className="mt-1 text-sm text-neutral-400">
                    Your inquiry is saved securely in the CMS dashboard and emailed directly to
                    Maharob Hossain.
                  </p>

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-300"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        placeholder="Your name"
                        {...register('name')}
                        className="w-full rounded-xl border border-[#26262C] bg-[#0e0e12] px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff5a1f] focus:outline-none"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-red-400">{errors.name.message}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-300"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        placeholder="you@example.com"
                        {...register('email')}
                        className="w-full rounded-xl border border-[#26262C] bg-[#0e0e12] px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff5a1f] focus:outline-none"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="contact-subject"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-300"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      placeholder="Project discussion, Shopify customization, or inquiry"
                      {...register('subject')}
                      className="w-full rounded-xl border border-[#26262C] bg-[#0e0e12] px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff5a1f] focus:outline-none"
                    />
                    {errors.subject && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.subject.message}</p>
                    )}
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-300"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      placeholder="Tell me a little about your project or question..."
                      {...register('message')}
                      className="w-full rounded-xl border border-[#26262C] bg-[#0e0e12] px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff5a1f] focus:outline-none"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.message.message}</p>
                    )}
                  </div>

                  {submitSuccess && (
                    <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>
                        Thank you! Your message has been received, saved in the dashboard, and
                        dispatched via email.
                      </span>
                    </div>
                  )}

                  {submitError && (
                    <div className="mt-5 rounded-xl border border-red-500/30 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                      {submitError}
                    </div>
                  )}

                  <div className="mt-6">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ff5a1f] px-7 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B] disabled:opacity-50 sm:w-auto"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </ParallaxCard>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
