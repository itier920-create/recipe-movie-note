// プライバシーポリシー。Google ログインの公開に必要なので、ログインしていなくても開けるようにする
export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-bold">プライバシーポリシー</h1>
      <section className="space-y-2">
        <h2 className="text-lg font-bold">取得する情報</h2>
        <p>
          Google
          でログインすると、名前・メールアドレス・プロフィール画像と、ログインに必要な情報を受け取り、保存します。
        </p>
        <p>
          登録したレシピ、タグ、買い物リストと、AI
          がレシピを抜き出した結果の控えも保存します。
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold">利用目的</h2>
        <p>
          ログインした本人を確かめ、本人のレシピと買い物リストを表示するために使います。AI
          の抜き出しの回数を数えるためにも使います。広告には使いません。
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold">第三者への提供</h2>
        <p>
          法令で必要な場合を除き、本人の同意なく個人情報を第三者に提供しません。
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold">外部サービス</h2>
        <p>
          動画の情報の取得と再生に、YouTube API サービスなどの YouTube
          の機能を使います。
          <a href="https://www.youtube.com/t/terms" className="underline">
            YouTube 利用規約
          </a>
          と
          <a href="https://policies.google.com/privacy" className="underline">
            Google のプライバシーポリシー
          </a>
          もご覧ください。
        </p>
        <p>
          レシピの抜き出しに Claude API を使います。Claude API
          に送るのは動画の概要欄の文章だけで、名前やメールアドレスは送りません。
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold">Cookie</h2>
        <p>ログインの状態を保つために使います。</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold">保存期間</h2>
        <p>
          アカウントの情報、レシピ、タグ、買い物リストは、削除するまで保存します。同じ動画をもう一度抜き出すときのために、AI
          が抜き出した結果の控えも保存し、7日を過ぎたものから順に削除します。控えが消えても、登録したレシピは消えません。
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold">情報の削除・お問い合わせ</h2>
        <p>
          アカウントの情報の削除やご質問は、
          <a
            href="https://github.com/itier920-create/recipe-movie-note/issues"
            className="underline"
          >
            GitHub の Issues
          </a>
          で受け付けます。誰でも読める場所なので、名前やメールアドレスなどの個人情報は書かないでください。削除を希望する場合は、本人を確かめる方法をご案内します。
        </p>
      </section>
      <p className="text-sm text-muted-foreground">
        運営者：レシピムービー帳 開発者
        <br />
        制定日：2026年12月19日
      </p>
    </main>
  );
}
