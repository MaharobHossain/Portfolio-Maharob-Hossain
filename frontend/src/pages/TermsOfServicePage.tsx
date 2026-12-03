import { PolicyPageTemplate } from '../components/PolicyPageTemplate';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function TermsOfServicePage() {
  useDocumentTitle('Terms & Service — Maharob Hossain');

  return (
    <PolicyPageTemplate
      eyebrow="Terms & Conditions"
      title="Terms & Service"
      description="Terms governing the use of Maharob Hossain’s portfolio website, showcase materials, and development services."
      lastUpdated="December 2026"
      sections={[
        {
          heading: '1. Acceptance of Terms',
          body: [
            'By accessing and browsing this website operated by Maharob Hossain, you agree to comply with these Terms & Service and all applicable laws.',
          ],
        },
        {
          heading: '2. Strict Prohibition of Unauthorized Use',
          body: [
            'No person, agency, or organization may copy, scrape, clone, republish, sell, or reuse Maharob Hossain’s personal photographs, video frames, branding, project descriptions, UI/UX layouts, or source assets without prior written permission from Maharob Hossain.',
            'Impersonating Maharob Hossain or presenting any work displayed on this portfolio as your own is strictly prohibited.',
          ],
        },
        {
          heading: '3. Project & Service Engagements',
          body: [
            'Submitting a contact inquiry or chatting through the AI assistant does not create an automatic client contract. Official project scopes, timelines, and deliverables are agreed upon separately in writing between the client and Maharob Hossain.',
          ],
        },
        {
          heading: '4. Acceptable Use of Interactive Features',
          body: [
            'Visitors agree not to abuse the contact form or AI chatbox with spam, automated scraping, malicious payloads, or unauthorized attempts to access protected administrative endpoints.',
          ],
        },
        {
          heading: '5. Inquiries & Permissions',
          body: [
            'To request permission for referencing any material or to discuss service terms, contact Maharob Hossain at devmaharob@gmail.com.',
          ],
        },
      ]}
    />
  );
}
