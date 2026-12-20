export default function PrivacyPolicy() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12 text-gray-800 space-y-6">
      <h1 className="text-3xl font-bold">Privacy Policy for Tbilisi 360</h1>
      <p className="text-sm text-gray-500">Last updated: December 20, 2026</p>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">1. Introduction</h2>
        <p>
          Welcome to <strong>Tbilisi 360</strong> (
          <a
            href="https://citizen-issue-tracker-seven.vercel.app"
            className="text-blue-600 underline"
          >
            citizen-issue-tracker-seven.vercel.app
          </a>
          ). This Privacy Policy explains how we collect, use, and protect your
          information when you use our application.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">2. Information We Collect</h2>
        <p>
          When you sign in using Google OAuth, we only access basic profile
          information provided by Google:
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>Your full name</li>
          <li>Your email address</li>
          <li>Your profile picture</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">3. How We Use Your Information</h2>
        <p>We use this information solely to:</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>Authenticate and identify your account within Tbilisi 360</li>
          <li>Display your profile name and avatar on issues or reports you submit</li>
          <li>Maintain the security and functionality of the platform</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">4. Data Sharing and Security</h2>
        <p>
          We do not sell, trade, or share your personal information with third
          parties. Your Google account data is used strictly for authentication
          purposes through our authentication provider and is not used for
          advertising.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">5. Data Deletion & Contact</h2>
        <p>
          If you wish to delete your account or have any questions about this
          Privacy Policy, please contact us at:{" "}
          <a
            href="mailto:nikushachimchiuri@gmail.com"
            className="text-blue-600 underline"
          >
            nikushachimchiuri@gmail.com
          </a>
        </p>
      </section>
    </main>
  );
}