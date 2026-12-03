import { PolicyPageTemplate } from '../components/PolicyPageTemplate';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function PrivacyPolicyPage() {
  useDocumentTitle('Privacy Policy — Maharob Hossain');

  return (
    <PolicyPageTemplate
      eyebrow="Legal & Privacy"
      title="Privacy Policy"
      description="How Maharob Hossain collects, uses, and protects information submitted through this portfolio website."
      lastUpdated="December 2026"
      sections={[
        {
          heading: '1. Owner & Controller',
          body: [
            'This portfolio website is owned, operated, and maintained by Maharob Hossain (Full-Stack Developer & Shopify Expert, based in Mohakhali, Dhaka, Bangladesh).',
            'Protecting your privacy and keeping your inquiry data secure is taken seriously across both the frontend application and the Django REST backend.',
          ],
        },
        {
          heading: '2. Information You Provide',
          body: [
            'When you submit the Contact Form on the Contact page, we collect your Name, Email address, Subject, and Message solely to respond to your inquiry and notify Maharob Hossain via email and the protected Admin Dashboard.',
            'When you interact with the built-in AI Chat Assistant, your conversation messages (and optional name/email if provided) are stored securely in the PostgreSQL database so the AI can answer immediately and Maharob Hossain can follow up with a manual reply.',
          ],
        },
        {
          heading: '3. Data Usage & Confidentiality',
          body: [
            'Your contact details and messages are never sold, rented, or shared with third-party marketers or unauthorized individuals.',
            'Only Maharob Hossain can access submitted contact inquiries and chat transcripts through the authenticated Admin CMS.',
          ],
        },
        {
          heading: '4. Cookies & Authentication',
          body: [
            'Public portfolio browsing does not require user accounts or invasive tracking cookies. The chat widget stores only a local session ID in your browser so you can resume your conversation.',
            'Administrative authentication uses HttpOnly JWT cookies exclusively for the site owner.',
          ],
        },
        {
          heading: '5. Contact for Data Requests',
          body: [
            'If you would like a previously submitted message or chat conversation updated or deleted, please contact Maharob Hossain directly at devmaharob@gmail.com.',
          ],
        },
      ]}
    />
  );
}
