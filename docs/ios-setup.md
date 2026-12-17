# iOSアプリのセットアップ

iPhone/iPad版は、アプリに含まれるSwiftUI画面を直接起動します。タイムライン、投稿、プロフィール、地図、通知、設定などの画面は `NativeViews.swift` に実装されています。GitHub Pagesは共有リンク、利用規約、プライバシーポリシーなどのWebページに使用します。アプリの画面や機能を更新するには、再ビルドして新しいアプリを配布してください。

認証は `SupabaseService.swift` と `KeychainStore.swift` が扱います。以前のWeb画面でログインしていた場合は、ネイティブ画面でログインし直す必要があります。SupabaseのURL・publishable key・RLSはWeb版と共通です。ネットワークに接続できないときは、取得済みデータの範囲で表示されます。新しい投稿や未取得情報の表示は通信が必要です。

## 起動

1. Xcodeで `ios/App/App.xcodeproj` を開く
2. AppターゲットのSigning & CapabilitiesでTeamを選ぶ
3. iOS 15以降の実機またはSimulatorを選び、Runする

コマンドラインでSimulator用アプリを作る場合:

```sh
bash ios/build.sh preview
```

実機向けArchiveは `bash ios/build.sh archive` で作成できます。App Store配布にはApple Developer Programと配布署名が必要です。

## 主な構成

- `AppDelegate.swift` — SwiftUIの起動点。iPhone/iPadとMac Catalystで `RootView` を表示
- `NativeViews.swift` — タイムライン、投稿、Repos、地図、通知、プロフィール、設定
- `AppModel.swift` — 認証と画面状態
- `SupabaseService.swift` — Auth・REST・GitHub API
- `KeychainStore.swift` — access/refresh token保存

`npm run cap:sync`、`pod install`、Webサイトの公開は、このXcodeアプリのビルドには不要です。
