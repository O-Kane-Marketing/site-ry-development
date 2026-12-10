/**
 * Privacy Policy copy (end-user content, English). The policy is Ry Development's; contact data
 * matches the site (office in Jersey City, NJ). Update `effective` whenever the text changes.
 */
export type PolicyBlock = { title: string; body: (string | string[])[] }

export const privacy = {
  company: 'Ry Development',
  effective: 'December 10, 2026',
  governingLaw: 'New Jersey',
  contact: {
    email: 'contact@rydev.com',
    phone: '(201) 000-0000',
    phoneHref: 'tel:+12010000000',
    address: '15 Central Ave, Suite 202, Jersey City, NJ 07306',
  },
  blocks: [
    {
      title: 'Introduction',
      body: [
        'Welcome to Ry Development (“we,” “our,” or “us”). We are committed to protecting your privacy and keeping your personal information secure. This Privacy Policy explains how we collect, use, disclose and safeguard your information when you visit our website and use our services.',
        'By using our website, you agree to the collection and use of information in accordance with this policy. This policy is governed by the laws of the State of New Jersey.',
      ],
    },
    {
      title: 'Information we collect',
      body: [
        'We collect personal information that you voluntarily provide to us when you:',
        [
          'Send us a message through our contact form',
          'Ask for a first look at a home through one of our “First Look” forms',
          'Request information about our homes, projects or investment opportunities',
          'Otherwise interact with our website',
        ],
        'The types of information we may collect include:',
        [
          'Name and contact information (email address, phone number)',
          'Home preferences and inquiry details, such as the number of bedrooms and your timeline',
          'Any other information you choose to provide',
        ],
        'We also automatically collect certain information when you visit our website, including:',
        [
          'IP address and browser type',
          'Pages visited and time spent on our site',
          'Referring website addresses',
          'Device information and operating system',
        ],
      ],
    },
    {
      title: 'How we use your information',
      body: [
        'We use the information we collect to:',
        [
          'Respond to your inquiries and provide the information you request',
          'Communicate with you about our homes, projects, services and updates',
          'Improve our website and services',
          'Analyze website usage and trends',
          'Comply with legal obligations',
          'Protect against fraud and abuse',
        ],
      ],
    },
    {
      title: 'Meta (Facebook) Pixel',
      body: [
        'We may use the Meta Pixel (Facebook Pixel) to measure the effectiveness of our advertising campaigns and to show you relevant ads on Facebook and Instagram. The Meta Pixel collects information about your visit to our website, including pages viewed and actions taken.',
      ],
    },
    {
      title: 'Your privacy choices (California residents)',
      body: [
        'If you are a California resident, you have the right to opt out of the “sale” or “sharing” of your personal information for targeted advertising purposes. To opt out, you can:',
        [
          'Use the Global Privacy Control (GPC) signal in your browser, if enabled',
          'Contact us using the information provided below',
        ],
        'We do not sell your personal information in the traditional sense, but sharing data with advertising partners like Meta may be considered a “sale” under California law.',
      ],
    },
    {
      title: 'Global Privacy Control (GPC)',
      body: [
        'We honor Global Privacy Control (GPC) signals. If your browser sends a GPC signal, we will treat it as a request to opt out of the sharing of your personal information for targeted advertising purposes.',
      ],
    },
    {
      title: 'Data retention',
      body: [
        'We keep inquiry data only as long as needed for the purposes described above or as required by law, and delete it sooner if you ask us to.',
      ],
    },
    {
      title: 'Your rights',
      body: [
        'You have the following rights regarding your personal information:',
        [
          'Access: request a copy of the personal information we hold about you',
          'Correction: request correction of inaccurate or incomplete information',
          'Deletion: request deletion of your personal information',
          'Opt-out: opt out of marketing communications at any time',
        ],
        'To exercise any of these rights, please contact us using the information provided below.',
      ],
    },
    {
      title: 'Data security',
      body: [
        'We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure or destruction. However, no method of transmission over the internet or electronic storage is 100% secure, and we cannot guarantee absolute security.',
      ],
    },
    {
      title: 'Third-party links',
      body: [
        'Our website may contain links to third-party websites. We are not responsible for the privacy practices or content of these external sites. We encourage you to review the privacy policies of any third-party sites you visit.',
      ],
    },
    {
      title: 'Children’s privacy',
      body: [
        'Our services are not intended for children under the age of 13. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe your child has provided us with personal information, please contact us immediately.',
      ],
    },
    {
      title: 'Changes to this Privacy Policy',
      body: [
        'We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the effective date at the top of this policy. You are advised to review this Privacy Policy periodically for any changes.',
      ],
    },
  ] satisfies PolicyBlock[],
}
