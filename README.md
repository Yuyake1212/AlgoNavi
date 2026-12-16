# AlgoNavi

AtCoder・競技プログラミングの学習、実績管理、コード開発を支援するWebアプリです。

## 実装状況
- Firebase Authentication（メール/パスワード登録・ログイン・パスワード再設定）
- Cloud Firestoreによるユーザー別データ同期
- AtCoderのレーティング履歴・コンテスト結果の表示
- AtCoder Problems APIによる直近提出データの集計（非公式API）
- コード・標準入力・テーマ・AtCoderユーザー名の同期

## Firebase設定
設定手順は FIREBASE_SETUP.md を参照してください。Firebase Webアプリの設定は js/firebase-config.js に入力します。Firestore Rulesは firestore.rules を使用します。

Sparkプランで利用できる機能だけを使います。Cloud Firestoreには無料枠がありますが、上限超過時はSparkプランでは月末まで利用停止となる場合があります。Blazeへのアップグレードや請求先登録は不要な設計にします。

## AtCoderデータ
- レーティング履歴：AtCoder公開履歴JSON
- 提出データ：AtCoder Problems API v3（非公式）
- 提出データは直近90日・最大500件を対象にしています。全期間の精進数を保証するものではありません。
- APIの仕様変更・アクセス制限・ブラウザからの通信制限により取得できない場合があります。頻繁な更新は避けてください。

## 公開
GitHub Pagesを main ブランチ / (root) から公開します。
