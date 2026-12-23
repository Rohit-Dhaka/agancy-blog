import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/features/legal/components/legal-page";

export const metadata: Metadata = { title: "Privacy Policy" };

const sections: LegalSection[] = [
  { title: "Information We Collect", blocks: [
    "Personal Information - We may collect personal information including:",
    ["Full Name", "Project Requirements", "Company Name", "Billing Information", "Phone Number", "Email Address", "Any information voluntarily submitted through contact forms or inquiries"],
    "Technical Information - We may automatically collect:",
    ["IP Address", "Browser Type", "Device Information", "Operating System", "Website Usage Data", "Referral Sources", "Cookies and Analytics Data"],
  ] },
  { title: "How We Use Your Information", blocks: [
    "We use your information to:",
    ["Respond to inquiries and project requests", "Provide and manage our services", "Communicate regarding projects and support", "Process invoices and payments", "Improve our website, services, and user experience", "Send updates, newsletters, or promotional content (where permitted)", "Comply with legal obligations"],
  ] },
  { title: "Cookies & Analytics", blocks: [
    "We use cookies and similar technologies to:",
    ["Remember user preferences", "Analyze website traffic", "Improve website functionality", "Enhance user experience"],
    "You may disable cookies through your browser settings, although some website features may not function properly.",
  ] },
  { title: "Sharing of Information", blocks: [
    "We do not sell, rent, or trade your personal information.",
    "We may share information with:",
    ["Hosting Providers", "Payment Processors", "Analytics Providers", "Cloud Service Providers", "Legal or Regulatory Authorities when required by law"],
    "All third-party providers are expected to maintain appropriate security measures.",
  ] },
  { title: "Data Retention", blocks: [
    "We retain personal information only for as long as necessary to:",
    ["Deliver our services", "Maintain business records", "Resolve disputes", "Comply with legal obligations"],
    "You may request deletion of your personal information, subject to legal and contractual requirements.",
  ] },
  { title: "Data Security", blocks: [
    "We implement reasonable technical and organizational measures to protect your information, including:",
    ["Secure Website Connections (SSL)", "Access Controls", "Data Encryption Where Applicable", "Security Monitoring"],
    "While we strive to protect your data, no internet transmission or storage method can be guaranteed as completely secure.",
  ] },
  { title: "International Users", blocks: [
    "Although Atmo Code is based in India, our services may be accessed worldwide.",
    "If you access our website from outside India:",
    ["Your information may be stored and processed in India.", "You consent to such transfer and processing.", "Your data will be handled in accordance with applicable Indian laws."],
  ] },
  { title: "Your Rights", blocks: [
    "Depending on your location, you may have the right to:",
    ["Access your personal data", "Correct inaccurate information", "Request deletion of your data", "Withdraw consent where applicable", "Request restrictions on data processing"],
    "To exercise these rights, please contact us using the information provided below.",
  ] },
  { title: "Third-Party Links", blocks: [
    "Our website may contain links to third-party websites.",
    "We are not responsible for the privacy practices, content, or policies of external websites and encourage users to review their privacy policies separately.",
  ] },
  { title: "Children's Privacy", blocks: [
    "Our services are not intended for children under the age of 13.",
    "We do not knowingly collect personal information from children without parental consent.",
  ] },
  { title: "Updates to This Privacy Policy", blocks: [
    "We may update this Privacy Policy from time to time. Any changes will be posted on this page along with an updated \"Last Updated\" date. Continued use of our website after updates constitutes acceptance of the revised Privacy Policy.",
  ] },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="June 18, 2026"
      intro={[
        "At Atmo Code, we value your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, and protect your information when you visit our website, contact us, or use our services.",
        "By accessing https://atmocode.com you agree to the practices described in this Privacy Policy.",
      ]}
      sections={sections}
      contactIntro="If you have any questions regarding this Privacy Policy or how we handle your information, please contact us:"
    />
  );
}