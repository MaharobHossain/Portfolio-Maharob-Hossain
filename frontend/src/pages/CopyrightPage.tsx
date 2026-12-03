import { PolicyPageTemplate } from '../components/PolicyPageTemplate';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function CopyrightPage() {
  useDocumentTitle('Copyright Reserved — Maharob Hossain');

  return (
    <PolicyPageTemplate
      eyebrow="Intellectual Property"
      title="Copyright Reserved"
      description="Official ownership notice and intellectual property protection for Maharob Hossain’s portfolio."
      lastUpdated="December 2026"
      sections={[
        {
          heading: '1. Exclusive Ownership',
          body: [
            'All original content on this website — including but not limited to Maharob Hossain’s portrait photographs, 1080p hero video sequence frames, written biographies, project case studies, custom 3D WebGL compositions, UI architecture, and backend/frontend code — is the exclusive intellectual property of Maharob Hossain.',
          ],
        },
        {
          heading: '2. No Reproduction Without Permission',
          body: [
            'Nobody is permitted to download, redistribute, modify, mirror, or commercially exploit any image, video frame, text, design system, or project asset from this site without explicit written permission from Maharob Hossain.',
          ],
        },
        {
          heading: '3. Third-Party Trademarks',
          body: [
            'Technology names and logos mentioned in skill matrices or project stacks (such as React, Next.js, Django, PostgreSQL, and Shopify) belong to their respective owners and are used solely to accurately describe technical capabilities.',
          ],
        },
        {
          heading: '4. Reporting Copyright Infringement',
          body: [
            'If you observe unauthorized use of Maharob Hossain’s personal media or portfolio work elsewhere, or wish to request licensing permission, please email devmaharob@gmail.com.',
          ],
        },
      ]}
    />
  );
}
