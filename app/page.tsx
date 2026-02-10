import SignInButton from "@/components/auth/SignInButton";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center max-w-2xl px-4">
        <h1 className="text-6xl font-bold text-gray-800 dark:text-white mb-4">
          Konnyaku
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
          首都圏のイベント情報をキュレーション
        </p>

        <div className="mb-8 flex justify-center">
          <SignInButton />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Link
            href="/events"
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 text-center"
          >
            <div className="text-3xl mb-2">📅</div>
            <div className="font-semibold text-gray-800 dark:text-white">イベント一覧</div>
            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">6件のイベント</div>
          </Link>

          <Link
            href="/admin"
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 text-center"
          >
            <div className="text-3xl mb-2">⚙️</div>
            <div className="font-semibold text-gray-800 dark:text-white">管理画面</div>
            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">イベント管理</div>
          </Link>

          <Link
            href="/setup"
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 text-center"
          >
            <div className="text-3xl mb-2">🔧</div>
            <div className="font-semibold text-gray-800 dark:text-white">セットアップ</div>
            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">設定ガイド</div>
          </Link>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400">
          Agent Team により開発 | サンプルデータ追加済み
        </p>
      </div>
    </div>
  );
}
