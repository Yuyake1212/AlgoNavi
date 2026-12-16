# AlgoNavi

AtCoder・競技プログラミングの学習、実績管理、コード開発を支援するWebアプリです。

## Current features
- アルゴリズム診断・コード実行UI・アルゴリズム図鑑（機能は段階的に実装）
- Firebase Authentication（メール/パスワード）
- Cloud Firestoreによるユーザープロフィール同期
- AtCoderの公開レーティング履歴取得
- AtCoder Problems APIによる直近提出データの取得（非公式API）
- LocalStorageによるコード・設定・AtCoderユーザー名の保存

## Firebase setup (Spark plan)
1. Firebase Consoleで新しいプロジェクトを作成し、Webアプリを追加します。
2. Authentication > Sign-in methodで「メール/パスワード」を有効にします。
3. Firestore Databaseを作成します（Standard edition / production mode）。
4. js/firebase.js の firebaseConfig を自分のプロジェクトのWebアプリ設定に置き換えます。
5. Firestore Rulesに以下を設定します。

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, create, update, delete: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

6. Authentication > Settings > Authorized domainsにGitHub Pagesのドメイン（yuyake1212.github.io）が含まれていることを確認します。

Firebaseのメール/パスワード認証はSparkで利用できます。Firestoreには無料枠がありますが、上限を超えるとSparkではそのサービスが月末まで停止する場合があります。Blazeへの変更や請求先登録は行わないでください。

## AtCoder data
- Rating history: https://atcoder.jp/users/{username}/history/json
- Recent submissions: AtCoder Problems API v3
- AtCoder Problems APIは非公式で、仕様変更やアクセス制限の可能性があります。短時間に何度も更新しないでください。
- 現在の提出集計は直近90日・最大500件の範囲です。全期間の精進数を保証するものではありません。

## Deploy
GitHub Pages: Settings > Pages > Deploy from a branch > main / /(root).

## Important
Firebase Web config isクライアント側設定で、サーバー秘密鍵ではありません。データ保護はFirestore Rulesで行います。サービスアカウントの秘密鍵をリポジトリに置かないでください。
