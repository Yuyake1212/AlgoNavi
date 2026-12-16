# AlgoNavi Firebase セットアップ

Firebaseの無料Sparkプランで利用する構成です。Blazeへのアップグレードは不要です（無料枠・各サービスの制限内で利用）。

## 1. Firebaseプロジェクトを作る

1. https://console.firebase.google.com/ を開く
2. 「プロジェクトを作成」
3. Google Analyticsは不要ならオフでOK
4. プロジェクトができたら「ウェブアプリを追加」し、アプリ名を AlgoNavi にする
5. 表示されたFirebase設定の `apiKey`、`authDomain`、`projectId`、`appId` を控える

## 2. メール/パスワード認証を有効にする

1. Firebase Console → Authentication → 始める
2. Sign-in method（ログイン方法）
3. 「メール/パスワード」を有効にして保存

## 3. Firestoreを作成する

1. Firebase Console → Firestore Database → データベースを作成
2. ロケーションは利用者に近い地域を選ぶ（後から変更できません）
3. 作成後、「ルール」タブを開く
4. リポジトリの `firestore.rules` の内容を貼り付けて公開

## 4. Webアプリ設定を登録する

GitHubで `js/firebase-config.js` を開き、次の値を自分のFirebase Webアプリ設定に置き換えて保存します。

- YOUR_API_KEY → apiKey
- YOUR_PROJECT_ID → projectId
- YOUR_APP_ID → appId
- authDomainもFirebaseが表示した値にする

このファイルにはFirebaseのWebアプリ設定を置きます。Web APIキーはブラウザに配布される公開設定値ですが、FirestoreのセキュリティルールとAuthenticationを必ず有効にしてください。秘密鍵やサービスアカウントJSONは絶対に置かないでください。

## 5. GitHub Pagesのドメインを承認する

Firebase Console → Authentication → Settings → Authorized domains に、GitHub Pagesのホスト名 `yuyake1212.github.io` を追加します（すでに存在すれば不要）。

## 6. 動作確認

1. GitHub PagesのAlgoNaviを開く
2. 右上の「ログイン」からアカウント登録
3. ログアウトして再ログイン
4. 別の端末・ブラウザでもログインし、テーマ・コード・入力欄が同期されることを確認

## 保存されるデータ

ユーザーごとに `users/{uid}/private/appData` に、テーマ・エディタのコード・標準入力・AtCoderユーザー名などを保存します。各ユーザーは自分のUID配下しか読み書きできません。

## 無料枠について

Firebase Authentication（メール/パスワード）とCloud FirestoreはSparkプランで開始できます。Firestoreには無料枠の読み書き・保存容量の上限があります。上限を超える使い方や、Blazeが必要な追加サービスは導入しません。無料枠内での継続を保証するものではないため、Firebase Consoleの使用量を確認してください。
