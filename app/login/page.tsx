import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
            <span className="text-white font-bold">IP</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">Inteligencia Política</h1>
            <p className="text-gray-500 text-xs">Plataforma Integral</p>
          </div>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
