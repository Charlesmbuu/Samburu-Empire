'use client';

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-accent-500 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-2xl p-8 text-center">
          <div className="text-6xl mb-4">📧</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Verify Your Email</h1>
          <p className="text-gray-600 mb-6">
            We've sent a verification link to your email address. Please click the link in the email to activate your account.
          </p>
          <p className="text-sm text-gray-500">
            If you don't see the email, please check your spam folder or{' '}
            <button className="text-primary-600 hover:underline">resend it</button>.
          </p>
        </div>
      </div>
    </div>
  );
}
