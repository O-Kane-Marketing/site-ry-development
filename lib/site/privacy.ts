/**
 * Privacy Policy copy (end-user content, English). A generic policy for Ry Development, pending
 * the client's review; contact data matches the site (office in Jersey City, NJ). Update
 * `effective` whenever the text changes.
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
      title: 'About this policy',
      body: [
        'This Privacy Policy describes how Ry Development (“Ry Development,” “we,” “us”) handles personal information collected through this website. It applies only to this website and to the inquiries you send us through it.',
      ],
    },
    {
      title: 'What we collect',
      body: [
        'Information you give us. When you send a message or ask for a first look at a home, we receive what you type or choose in the form: your name, email address, phone number, the subject and content of your message, and home preferences such as the number of bedrooms and your timeline.',
        'Information collected automatically. Like most websites, our hosting and analytics tools record technical data about each visit, such as your IP address, browser and device type, the pages you view and the site that referred you.',
      ],
    },
    {
      title: 'How we use it',
      body: [
        'We use personal information to:',
        [
          'Reply to your inquiry and follow up about the homes or opportunities you asked about',
          'Keep a record of our conversations with you',
          'Understand how the website is used and improve it',
          'Measure our advertising, where we run it',
          'Keep the website secure and meet our legal obligations',
        ],
      ],
    },
    {
      title: 'Cookies and similar technologies',
      body: [
        'We use cookies and similar technologies that the website needs to work, and we may use analytics and advertising tools (for example, Google Analytics or the Meta Pixel) to understand visits and measure campaigns. You can block or delete cookies in your browser settings; some parts of the site may then work differently.',
      ],
    },
    {
      title: 'Who we share it with',
      body: [
        'We do not sell your personal information. We share it only with service providers that help us run the website and answer you, such as our website host, email delivery and analytics providers, and only for those purposes. We may also disclose information when the law requires it or to protect our rights.',
      ],
    },
    {
      title: 'How long we keep it',
      body: [
        'We keep inquiry information for as long as we need it to respond to you and follow up, and for any longer period the law requires. You can ask us to delete it sooner.',
      ],
    },
    {
      title: 'Your choices',
      body: [
        'You can ask us to access, correct or delete the personal information we hold about you, and you can ask us to stop contacting you at any time. Depending on where you live, you may have additional rights under local law. To make a request, contact us using the details below.',
      ],
    },
    {
      title: 'Security',
      body: [
        'We take reasonable measures to protect personal information. No website or method of transmission is completely secure, so we cannot guarantee absolute security.',
      ],
    },
    {
      title: 'Links to other websites',
      body: [
        'This website may link to websites we do not control. Their privacy practices are their own, and we encourage you to read their policies.',
      ],
    },
    {
      title: 'Children',
      body: [
        'This website is not directed to children under 13, and we do not knowingly collect their personal information.',
      ],
    },
    {
      title: 'Changes to this policy',
      body: [
        'We may update this policy from time to time. The effective date at the top shows when it last changed.',
      ],
    },
  ] satisfies PolicyBlock[],
}
