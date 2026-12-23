import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/features/legal/components/legal-page";

export const metadata: Metadata = { title: "Terms & Conditions" };

const sections: LegalSection[] = [
  { title: "Acceptance of Terms", blocks: [
    "By using our website or services, you confirm that you are at least 18 years old and agree to comply with these Terms & Conditions.",
  ] },
  { title: "Services Provided", blocks: [
    "Atmo Code offers the following services:",
    ["UI/UX Design", "Frontend Development", "Backend Development", "Full Stack Web Development", "Website Maintenance & Support", "API Development & Integration", "E-Commerce Development", "Software Consulting"],
    "We reserve the right to update, suspend, or modify any service at any time without prior notice.",
  ] },
  { title: "Project Engagement", blocks: [
    "Projects begin only after approval of the proposal, quotation, contract, or payment agreement. Any work requested outside the agreed project scope may require additional charges and revised delivery timelines.",
  ] },
  { title: "Payments & Refunds", blocks: [
    ["All prices are listed in INR or USD (where applicable).", "Payment terms will be defined in the project proposal or invoice.", "Refunds are governed by our Refund Policy.", "Once project work has commenced, payments made are generally non-refundable unless otherwise agreed in writing."],
  ] },
  { title: "Client Responsibilities", blocks: [
    "Clients agree to:",
    ["Provide accurate project requirements.", "Submit necessary content, assets, and credentials on time.", "Review deliverables promptly and provide feedback.", "Cooperate throughout the project lifecycle."],
    "Delays caused by the client may affect delivery schedules.",
  ] },
  { title: "Intellectual Property", blocks: [
    "All content, visuals, designs, code, and materials created by Atmo Code remain our property until full payment has been received.",
    "Upon full payment, ownership of the final approved deliverables shall transfer to the client unless otherwise agreed in writing.",
    "Atmo Code reserves the right to showcase completed projects in its portfolio and marketing materials.",
  ] },
  { title: "Third-Party Services", blocks: [
    "Projects may include third-party services such as hosting providers, domain registrars, payment gateways, APIs, plugins, or cloud services.",
    "Atmo Code is not responsible for interruptions, security incidents, pricing changes, or operational failures caused by third-party providers.",
  ] },
  { title: "Limitation of Liability", blocks: [
    "Atmo Code is not liable for:",
    ["Any indirect or incidental damages.", "Data loss or system failures.", "Business interruptions.", "Third-party services or hosting issues."],
    "Our total liability for any claim shall not exceed the amount paid for the specific service in dispute.",
  ] },
  { title: "Disclaimer", blocks: [
    "While we strive to provide high-quality services, we do not guarantee:",
    ["Specific business results.", "Search engine rankings.", "Revenue growth.", "Lead generation.", "Uninterrupted website performance."],
    "All services are provided on an \"as-is\" and \"as-available\" basis.",
  ] },
  { title: "Termination", blocks: [
    "We may suspend or terminate services without prior notice if:",
    ["You breach these Terms.", "Fraudulent activity is detected.", "Payment obligations are not fulfilled.", "Misuse of our services occurs."],
  ] },
  { title: "Force Majeure", blocks: [
    "Atmo Code shall not be liable for delays or failures caused by events beyond our reasonable control, including natural disasters, internet outages, cyberattacks, government actions, pandemics, or third-party service failures.",
  ] },
  { title: "International Access", blocks: [
    "We serve clients globally. By accessing our services from outside India, you agree to:",
    ["Have your data processed under Indian laws.", "Accept that disputes shall be governed by the laws of India."],
  ] },
  { title: "Governing Law & Jurisdiction", blocks: [
    "These Terms & Conditions are governed by the laws of India.",
    "Any disputes shall be subject to the exclusive jurisdiction of the courts of Hisar, Haryana, India.",
  ] },
  { title: "Changes to Terms", blocks: [
    "Atmo Code may revise these Terms & Conditions at any time.",
    "We may notify users of significant changes through email or website notices.",
  ] },
];

export default function TermsConditionsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      intro={[
        "These Terms & Conditions govern your access to and use of the Atmo Code website and services. By accessing https://atmocode.com or purchasing our services, you agree to be legally bound by these Terms & Conditions.",
      ]}
      sections={sections}
      contactIntro="For any concerns or clarifications, contact us at:"
    />
  );
}