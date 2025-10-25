import React from 'react';
import AuthForm from '../components/AuthForm';

function PublicPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-sm border border-gray-200">
        <h2 className="text-2xl font-semibold text-center text-gray-800 mb-4">
          Welcome to Supabase CRUD
        </h2>
        <p className="text-center text-gray-500 mb-6 text-sm">
          Sign in or create an account to get started
        </p>
        <AuthForm />
      </div>
    </div>
  );
}

export default PublicPage;
