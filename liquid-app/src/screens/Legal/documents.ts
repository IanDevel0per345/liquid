/*
 * Liquid's legal documents, kept as plain data so the same text renders in the
 * in-app screens and in the sheets opened from the sign-in screen. They are
 * maintained here in English; change them here and nowhere else.
 *
 * These are a working draft written for the product as it is built today. They
 * must be reviewed by a lawyer, and the company details completed, before the
 * app is released to the public.
 */

export type LegalSection = {
  heading: string
  paragraphs?: string[]
  bullets?: string[]
}

export type LegalDoc = {
  title: string
  updated: string
  intro: string
  sections: LegalSection[]
}

const COMPANY = 'Abstraction'
const UPDATED = 'November 30, 2026'

/**
 * How to reach the company. Set EXPO_PUBLIC_LIQUID_LEGAL_EMAIL at build time to
 * show a real address; until then the documents point to the in-app tools.
 */
const CONTACT = process.env.EXPO_PUBLIC_LIQUID_LEGAL_EMAIL
  ? `at ${process.env.EXPO_PUBLIC_LIQUID_LEGAL_EMAIL}`
  : 'through the report and support options inside the app'

export const termsOfService: LegalDoc = {
  title: 'Terms of Service',
  updated: UPDATED,
  intro: `These terms govern your use of Liquid, a social network operated by ${COMPANY} (“we”, “us”). By creating an account or using Liquid you agree to them. If you do not agree, please do not use the app.`,
  sections: [
    {
      heading: '1. What Liquid is',
      paragraphs: [
        'Liquid combines two experiences in one account: Posts, a microblog for text, images and video, and Reels, a feed of short vertical videos. Both share the same profile, notifications and social connections.',
        'Liquid is built on the AT Protocol, an open protocol for social networking. Your account is hosted by an account host, and what you publish can be copied across the network. Section 5 explains what that means for you.',
      ],
    },
    {
      heading: '2. Who can use Liquid',
      paragraphs: [
        'You must be at least 13 years old, or older if the law where you live requires a higher age to use a service like this. In some regions we may ask you to confirm your age.',
        'If you use Liquid for an organization, you confirm you are allowed to accept these terms on its behalf.',
      ],
    },
    {
      heading: '3. Your account',
      bullets: [
        'Give accurate information and keep your password private. You are responsible for what happens under your account.',
        'Tell us if you think someone else is using your account.',
        'You can delete your account at any time from Settings. Some content may remain on other services, as described below.',
      ],
    },
    {
      heading: '4. Your content',
      paragraphs: [
        'You own the content you post. By posting it, you give us a worldwide, non-exclusive, royalty-free license to host, store, display, reproduce, adapt for formatting and distribute it as needed to run and improve Liquid, including through the open network.',
        'You are responsible for your content. You confirm you have the rights to post it, and that it does not break the law or the rights of others.',
      ],
    },
    {
      heading: '5. Public by design',
      paragraphs: [
        'Posts, replies, likes, reposts, follows, blocks and your profile are public by default and can be read by people and services outside Liquid. Mutes and private settings are not.',
        'When you delete content we remove it from Liquid and ask the account host to delete it. Copies already shared or stored by other services on the network may remain, and we cannot control them.',
      ],
    },
    {
      heading: '6. Acceptable use',
      paragraphs: [
        'You agree to follow our Community Guidelines. In particular, you will not:',
      ],
      bullets: [
        'harass, threaten, or incite violence or hatred against people or groups;',
        'post sexual content involving minors, or any content that is illegal where it is posted;',
        'impersonate others, spread scams or malware, or send spam;',
        'collect other people’s data without permission, or try to break, overload or reverse-engineer the service;',
        'use automated means to create accounts or to post at scale without our permission.',
      ],
    },
    {
      heading: '7. Reels and video',
      paragraphs: [
        'Upload only videos you have the right to share. Videos are processed and delivered by video services so they can play on different devices. Do not upload content that shows other people in a way that violates their privacy or rights.',
      ],
    },
    {
      heading: '8. Moderation and enforcement',
      paragraphs: [
        'We and other moderation services may label, limit, hide or remove content, and may suspend or end accounts that break these terms or the Community Guidelines, or that put others at risk. Where we can, we will tell you why.',
        'You can report content or accounts from the menu on any post or profile.',
      ],
    },
    {
      heading: '9. Third-party services',
      paragraphs: [
        'Liquid works with services we do not control, such as account hosts, video and image delivery, link previews and push notification providers. Their terms and privacy practices apply to what they do.',
      ],
    },
    {
      heading: '10. Our rights',
      paragraphs: [
        `The Liquid name, logo, design and app are the property of ${COMPANY} and its licensors. Liquid includes open-source software under its own licenses; see Settings > About > Copyright and open license.`,
        'Nothing in these terms transfers any of our intellectual property to you, except the limited right to use the app as intended.',
      ],
    },
    {
      heading: '11. Disclaimers',
      paragraphs: [
        'Liquid is provided “as is” and “as available”. We do not promise that it will always work, be error-free or be secure, or that content from other people is accurate or safe. To the extent the law allows, we disclaim all implied warranties.',
      ],
    },
    {
      heading: '12. Limit of liability',
      paragraphs: [
        'To the extent the law allows, we are not liable for indirect or consequential losses, or for loss of data, profit or goodwill. Nothing in these terms limits liability that cannot be limited by law, or rights you have as a consumer that cannot be waived.',
      ],
    },
    {
      heading: '13. Changes and ending',
      paragraphs: [
        'We may update these terms. When changes matter, we will tell you in the app before they apply. Continuing to use Liquid after that means you accept them.',
        'You may stop using Liquid at any time. We may suspend or end the service or your access for the reasons in section 8, or if the law requires it.',
      ],
    },
    {
      heading: '14. Governing law',
      paragraphs: [
        `These terms are governed by the laws that apply where ${COMPANY} is established, without affecting any mandatory consumer rights you have where you live.`,
      ],
    },
    {
      heading: '15. Contact',
      paragraphs: [`Questions about these terms? Reach us ${CONTACT}.`],
    },
  ],
}

export const privacyPolicy: LegalDoc = {
  title: 'Privacy Policy',
  updated: UPDATED,
  intro: `This policy explains what information ${COMPANY} (“we”, “us”) handles when you use Liquid, why, and the choices you have.`,
  sections: [
    {
      heading: '1. Information you give us',
      bullets: [
        'Account details: your handle, email address, date of birth and password. Your password is handled by your account host and is never shown to other users.',
        'Profile: display name, bio, avatar and banner.',
        'Content: posts, replies, images, videos and Reels, and your likes, reposts, follows, lists and blocks.',
        'Messages: the chats you send and receive.',
        'Reports and support requests you send us.',
      ],
    },
    {
      heading: '2. Information from your device',
      bullets: [
        'Technical data such as app version, operating system, language and crash information, used to keep the app working.',
        'A push notification token, if you allow notifications.',
        'Approximate location, only if you allow it, used to apply rules and features that depend on your region.',
        'Contacts, only if you choose to import them to find friends.',
        'Usage analytics are off unless we turn them on for a Liquid service, and we will say so in this policy if we do.',
      ],
    },
    {
      heading: '3. Public by design',
      paragraphs: [
        'Liquid is built on an open network. Your profile, posts, replies, likes, reposts, follows and blocks are public and can be seen, copied and indexed by others, including outside Liquid. Think before you post. Mutes, drafts and private settings are not public.',
      ],
    },
    {
      heading: '4. How we use information',
      bullets: [
        'To provide the app: show your feed, deliver messages and notifications, and play videos.',
        'To keep people safe: detect spam and abuse, enforce our terms, and act on reports.',
        'To check your age where the law requires it.',
        'To improve and secure Liquid, and to communicate with you about your account.',
        'To comply with the law.',
      ],
    },
    {
      heading: '5. Who we share it with',
      paragraphs: [
        'We do not sell your personal information. We share it only as needed with:',
      ],
      bullets: [
        'your account host and the open network, which carry the content you publish;',
        'providers that help us run Liquid, such as video and image delivery, push notifications, hosting, security and moderation services, who may use it only for those purposes;',
        'authorities, when the law requires it or to protect people’s safety;',
        'a buyer or successor, if the business changes hands, with the same protections.',
      ],
    },
    {
      heading: '6. How long we keep it',
      paragraphs: [
        'We keep your information while your account is active. When you delete your account we delete or anonymize the data we hold, except what we must keep for legal, safety or fraud-prevention reasons. Copies already on other services in the network may remain.',
      ],
    },
    {
      heading: '7. Your rights',
      paragraphs: [
        'Depending on where you live, including under Brazil’s LGPD and the EU’s GDPR, you may have the right to access, correct, delete, export or restrict the use of your information, to object to some uses, and to withdraw consent. You can export and move your account from Settings. To use a right we cannot offer in the app, contact us.',
      ],
    },
    {
      heading: '8. Children',
      paragraphs: [
        'Liquid is not for children under 13, or the higher age required where you live. If we learn that a child has an account, we will remove it.',
      ],
    },
    {
      heading: '9. Security',
      paragraphs: [
        'We use reasonable technical and organizational measures to protect information, but no service is completely secure. Keep your password private and tell us if you suspect misuse.',
      ],
    },
    {
      heading: '10. International transfers',
      paragraphs: [
        'Liquid and the network operate across countries, so your information may be processed outside the one where you live. Where required, we use safeguards recognized by law.',
      ],
    },
    {
      heading: '11. Changes',
      paragraphs: [
        'We may update this policy. If the changes are significant we will tell you in the app before they apply.',
      ],
    },
    {
      heading: '12. Contact',
      paragraphs: [
        `${COMPANY} is responsible for the information described here. For privacy questions or requests, reach us ${CONTACT}.`,
      ],
    },
  ],
}

export const communityGuidelines: LegalDoc = {
  title: 'Community Guidelines',
  updated: UPDATED,
  intro:
    'Liquid is a place to say things and to show things. These guidelines keep it safe and welcoming for everyone.',
  sections: [
    {
      heading: 'Be respectful',
      bullets: [
        'Disagree with ideas, not with people. No harassment, bullying, threats or targeted abuse.',
        'No hate toward people for who they are, including race, ethnicity, religion, gender, sexual orientation, disability or origin.',
      ],
    },
    {
      heading: 'Keep people safe',
      bullets: [
        'No violence, or content that encourages it, or glorifies serious harm.',
        'No sexual content involving minors, ever. We report it.',
        'Do not share other people’s private information, or intimate images without consent.',
        'If you are in crisis, please reach out to local emergency services or a helpline.',
      ],
    },
    {
      heading: 'Be honest',
      bullets: [
        'No impersonation, scams, fraud or malware.',
        'No spam, fake engagement or mass automated posting.',
        'Do not mislead people in ways that could cause real harm.',
      ],
    },
    {
      heading: 'Mind what you share',
      bullets: [
        'Mark adult or sensitive media with the right content label so people can choose.',
        'Post only content you have the right to share, including music and video in Reels.',
      ],
    },
    {
      heading: 'Reporting and enforcement',
      paragraphs: [
        'Use the menu on a post, profile or message to report something. We review reports and may label, limit or remove content, or suspend accounts, depending on how serious and how repeated the problem is. You can appeal a decision when the app offers it.',
      ],
    },
  ],
}

export const copyrightAndLicense: LegalDoc = {
  title: 'Copyright and open license',
  updated: UPDATED,
  intro: `Liquid is © ${COMPANY}. It is built on open-source software, and the licenses that require us to show their notices are collected here.`,
  sections: [
    {
      heading: 'Liquid',
      paragraphs: [
        `The Liquid name, logo, illustrations and the parts of the app written by ${COMPANY} are ${COMPANY}’s property, except where an open-source license says otherwise.`,
      ],
    },
    {
      heading: 'Based on the Bluesky Social app',
      paragraphs: [
        'Liquid is built on the Bluesky Social app and the AT Protocol, which are open source under the MIT License. As that license requires, its copyright notice and permission notice are included below.',
        'Copyright 2023–2026 Bluesky Social PBC',
        'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:',
        'The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.',
        'THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
        'The Bluesky name and butterfly logo are trademarks of Bluesky Social PBC and are not part of the license.',
      ],
    },
    {
      heading: 'Other open-source components',
      bullets: [
        'Material Icons, © 2018 Google, Inc., under the Apache License, Version 2.0.',
        'Inter, © 2016 The Inter Project Authors, under the SIL Open Font License, Version 1.1.',
        'Noto Sans, © The Noto Project Authors, under the SIL Open Font License, Version 1.1.',
        'React, React Native, Expo and the other libraries the app uses, each under its own open-source license.',
      ],
      paragraphs: [
        'The full texts of these licenses are in the source code of the app, in the NOTICE.md file and the licenses folder.',
      ],
    },
    {
      heading: 'Reporting copyright infringement',
      paragraphs: [
        `If you believe content on Liquid infringes your copyright, report it from the menu on the post or profile and choose copyright as the reason, or contact ${COMPANY} ${CONTACT}. Include what was infringed and where to find it. We review reports and remove infringing content where appropriate.`,
      ],
    },
  ],
}
