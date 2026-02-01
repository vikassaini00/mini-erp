import SuperAdminLoginForm from './_components/SuperAdminLoginForm'; // We'll create this

export default function SuperAdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-md p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Platform Management</h1>
          <p className="text-muted-foreground">Superadmin Sign In</p>
        </div>
        <SuperAdminLoginForm />
      </div>
    </div>
  );
}