import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

function LegalPageLayout({ children, title, lastUpdated }: { children: React.ReactNode; title: string; lastUpdated: string }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <h1 className="text-4xl font-bold mb-4">{title}</h1>
              <p className="text-sm text-muted-foreground mb-8">Last updated: {lastUpdated}</p>
              <div className="prose prose-neutral dark:prose-invert max-w-none">
                {children}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export function TermsOfService() {
  return (
    <LegalPageLayout title="Terms of Service" lastUpdated="December 9, 2024">
      <div className="space-y-6 text-foreground/90" data-testid="terms-content">
        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
          <p className="text-muted-foreground leading-relaxed">
            By accessing and using MeetMuse BLR ("the Platform"), you accept and agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Eligibility</h2>
          <p className="text-muted-foreground leading-relaxed">
            You must be at least 18 years of age to use this Platform. By using MeetMuse, you represent and warrant that you are at least 18 years old and have the legal capacity to enter into a binding agreement.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">3. Account Registration</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            To access certain features of the Platform, you must register for an account. You agree to:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Provide accurate, current, and complete information during registration</li>
            <li>Maintain and promptly update your account information</li>
            <li>Maintain the security of your account credentials</li>
            <li>Accept responsibility for all activities under your account</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">4. Platform Services</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            MeetMuse provides a platform connecting verified companions with clients seeking companionship services. The Platform:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Facilitates connections between users</li>
            <li>Provides messaging and booking tools</li>
            <li>Does not employ companions or guarantee specific outcomes</li>
            <li>Does not process payments between users</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">5. User Conduct</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            You agree not to:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Use the Platform for any unlawful purpose</li>
            <li>Harass, abuse, or harm other users</li>
            <li>Post false, misleading, or fraudulent content</li>
            <li>Impersonate any person or entity</li>
            <li>Violate any applicable laws or regulations</li>
            <li>Attempt to circumvent Platform security measures</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Companion Verification</h2>
          <p className="text-muted-foreground leading-relaxed">
            Companions undergo a verification process. However, MeetMuse does not guarantee the accuracy of all information provided by users. Users are encouraged to exercise their own judgment when interacting with others on the Platform.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">7. Payments and Fees</h2>
          <p className="text-muted-foreground leading-relaxed">
            All payments for services are conducted directly between companions and clients. MeetMuse does not process, hold, or guarantee any payments. Users are responsible for their own financial arrangements and any applicable tax obligations.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">8. Limitation of Liability</h2>
          <p className="text-muted-foreground leading-relaxed">
            MeetMuse is not liable for any direct, indirect, incidental, special, or consequential damages arising from your use of the Platform or interactions with other users. We do not guarantee uninterrupted or error-free service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">9. Termination</h2>
          <p className="text-muted-foreground leading-relaxed">
            We reserve the right to suspend or terminate your account at any time for violations of these Terms or for any other reason at our sole discretion. You may also terminate your account at any time by contacting support.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">10. Changes to Terms</h2>
          <p className="text-muted-foreground leading-relaxed">
            We may modify these Terms at any time. Continued use of the Platform after changes constitutes acceptance of the modified Terms. We encourage you to review these Terms periodically.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">11. Contact</h2>
          <p className="text-muted-foreground leading-relaxed">
            For questions about these Terms, please contact us at legal@meetmuse.in
          </p>
        </section>
      </div>
    </LegalPageLayout>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalPageLayout title="Privacy Policy" lastUpdated="December 9, 2024">
      <div className="space-y-6 text-foreground/90" data-testid="privacy-content">
        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
          <p className="text-muted-foreground leading-relaxed">
            MeetMuse BLR ("we", "our", "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Platform.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Information We Collect</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            We collect information that you provide directly to us:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Account Information:</strong> Name, email address, phone number</li>
            <li><strong>Profile Information:</strong> Photos, bio, preferences</li>
            <li><strong>Communications:</strong> Messages sent through the Platform</li>
            <li><strong>Verification Data:</strong> Identity documents for companion verification</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">3. Automatically Collected Information</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            When you access the Platform, we automatically collect:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Device information (browser type, operating system)</li>
            <li>IP address and location data</li>
            <li>Usage data (pages visited, features used)</li>
            <li>Cookies and similar tracking technologies</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">4. How We Use Your Information</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            We use collected information to:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Provide, maintain, and improve our services</li>
            <li>Process companion verification applications</li>
            <li>Facilitate communications between users</li>
            <li>Send service-related notifications</li>
            <li>Detect and prevent fraud and abuse</li>
            <li>Comply with legal obligations</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">5. Information Sharing</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            We may share your information with:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Other Users:</strong> Profile information visible to other Platform users</li>
            <li><strong>Service Providers:</strong> Third parties who assist in operating the Platform</li>
            <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed mt-3">
            We do not sell your personal information to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Data Security</h2>
          <p className="text-muted-foreground leading-relaxed">
            We implement appropriate technical and organizational measures to protect your personal information. However, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">7. Data Retention</h2>
          <p className="text-muted-foreground leading-relaxed">
            We retain your personal information for as long as your account is active or as needed to provide services. You may request deletion of your account and associated data at any time.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">8. Your Rights</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            You have the right to:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Access your personal information</li>
            <li>Correct inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Object to processing of your data</li>
            <li>Export your data in a portable format</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">9. Children's Privacy</h2>
          <p className="text-muted-foreground leading-relaxed">
            The Platform is not intended for individuals under 18 years of age. We do not knowingly collect personal information from children under 18. If we become aware of such collection, we will delete the information immediately.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">10. Changes to This Policy</h2>
          <p className="text-muted-foreground leading-relaxed">
            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">11. Contact Us</h2>
          <p className="text-muted-foreground leading-relaxed">
            If you have questions about this Privacy Policy, please contact us at privacy@meetmuse.in
          </p>
        </section>
      </div>
    </LegalPageLayout>
  );
}

export function CookiePolicy() {
  return (
    <LegalPageLayout title="Cookie Policy" lastUpdated="December 9, 2024">
      <div className="space-y-6 text-foreground/90" data-testid="cookies-content">
        <section>
          <h2 className="text-2xl font-semibold mb-4">1. What Are Cookies</h2>
          <p className="text-muted-foreground leading-relaxed">
            Cookies are small text files stored on your device when you visit a website. They help websites remember information about your visit, making your next visit easier and the site more useful to you.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">2. How We Use Cookies</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            MeetMuse uses cookies for the following purposes:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Essential Cookies:</strong> Required for the Platform to function properly, including authentication and security</li>
            <li><strong>Preference Cookies:</strong> Remember your settings and preferences (e.g., dark mode)</li>
            <li><strong>Analytics Cookies:</strong> Help us understand how visitors interact with the Platform</li>
            <li><strong>Session Cookies:</strong> Maintain your session while browsing</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">3. Types of Cookies We Use</h2>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-card border">
              <h3 className="font-semibold mb-2">Essential Cookies</h3>
              <p className="text-sm text-muted-foreground">
                These cookies are necessary for the Platform to function and cannot be switched off. They are usually set in response to actions you take, such as logging in or filling in forms.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-card border">
              <h3 className="font-semibold mb-2">Preference Cookies</h3>
              <p className="text-sm text-muted-foreground">
                These cookies allow the Platform to remember choices you make (such as your preferred theme) and provide enhanced, personalized features.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-card border">
              <h3 className="font-semibold mb-2">Analytics Cookies</h3>
              <p className="text-sm text-muted-foreground">
                These cookies help us understand how visitors interact with the Platform by collecting and reporting information anonymously.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">4. Third-Party Cookies</h2>
          <p className="text-muted-foreground leading-relaxed">
            Some cookies are placed by third-party services that appear on our pages. We use these services to enhance your experience and analyze Platform usage. Third parties have their own privacy policies governing their use of cookies.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">5. Managing Cookies</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            You can control and manage cookies in several ways:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Browser Settings:</strong> Most browsers allow you to block or delete cookies through their settings</li>
            <li><strong>Opt-Out:</strong> You can opt out of analytics cookies through your browser settings</li>
            <li><strong>Device Settings:</strong> Mobile devices may have settings that limit ad tracking</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed mt-3">
            Please note that blocking certain cookies may affect the functionality of the Platform.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Cookie Duration</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            Cookies can be either:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Session Cookies:</strong> Deleted when you close your browser</li>
            <li><strong>Persistent Cookies:</strong> Remain on your device for a set period or until you delete them</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">7. Updates to This Policy</h2>
          <p className="text-muted-foreground leading-relaxed">
            We may update this Cookie Policy from time to time to reflect changes in our practices or for legal, operational, or regulatory reasons. Please revisit this page periodically to stay informed about our use of cookies.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">8. Contact Us</h2>
          <p className="text-muted-foreground leading-relaxed">
            If you have questions about our use of cookies, please contact us at privacy@meetmuse.in
          </p>
        </section>
      </div>
    </LegalPageLayout>
  );
}
