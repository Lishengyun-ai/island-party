import SwiftUI
import WebKit
import UniformTypeIdentifiers

@main
struct PlanetApp: App {
    var body: some Scene {
        WindowGroup {
            GameView().background(Color.cyan.ignoresSafeArea()).persistentSystemOverlays(.hidden)
        }
    }
}

struct GameView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> GameController { GameController() }
    func updateUIViewController(_ controller: GameController, context: Context) {}
}

final class GameController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private var web: WKWebView!
    private let bridge = MessageBridge()
    private let home = URL(string: "https://lishengyun-ai.github.io/island-party/")!
    private let folder = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
    private var saveFile: URL { folder.appendingPathComponent("profiles.json") }

    override func viewDidLoad() {
        super.viewDidLoad()
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        bridge.owner = self
        config.userContentController.add(bridge, name: "planet")
        web = WKWebView(frame: .zero, configuration: config)
        web.uiDelegate = self
        web.navigationDelegate = self
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        NSLayoutConstraint.activate([
            web.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            web.topAnchor.constraint(equalTo: view.topAnchor),
            web.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
        NotificationCenter.default.addObserver(self, selector: #selector(pauseGame),
            name: UIApplication.willResignActiveNotification, object: nil)
        loadGame()
    }

    private func loadGame() {
        do {
            guard let url = Bundle.main.url(forResource: "Game", withExtension: "html") else {
                throw CocoaError(.fileNoSuchFile)
            }
            let html = try String(contentsOf: url, encoding: .utf8)
            let saved = FileManager.default.fileExists(atPath: saveFile.path)
                ? try Data(contentsOf: saveFile) : Data("{}".utf8)
            let content = web.configuration.userContentController
            content.removeAllUserScripts()
            let code = "window.initialData=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('\(saved.base64EncodedString())'),c=>c.charCodeAt(0))))"
            content.addUserScript(WKUserScript(source: code, injectionTime: .atDocumentStart, forMainFrameOnly: true))
            web.loadHTMLString(html, baseURL: home)
        } catch {
            let label = UILabel(frame: view.bounds)
            label.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            label.text = "游戏资源或本机存档无法读取"
            label.textAlignment = .center
            view.addSubview(label)
        }
    }

    @objc private func pauseGame() {
        web.evaluateJavaScript("window.pausePlanet?.()")
    }

    func receive(_ event: [String: Any]) {
        switch event["action"] as? String {
        case "save":
            guard let values = event["values"] as? [String: String] else { return }
            do {
                try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
                try JSONEncoder().encode(values).write(to: saveFile, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
            } catch { web.evaluateJavaScript("alert('本机保存失败，请检查剩余空间并导出存档。')") }
        case "reload": loadGame()
        case "reward": UINotificationFeedbackGenerator().notificationOccurred(.success)
        case "share":
            let sheet = UIActivityViewController(activityItems: ["团团星球 · 一起来星球，快乐滚不停！",home], applicationActivities: nil)
            sheet.popoverPresentationController?.sourceView = view
            sheet.popoverPresentationController?.sourceRect = CGRect(x:view.bounds.midX,y:45,width:1,height:1)
            present(sheet, animated:true)
        case "export":
            guard let json = event["json"] as? String, json.utf8.count <= 50000 else { return }
            let target = FileManager.default.temporaryDirectory.appendingPathComponent("团团星球-存档.json")
            do {
                try Data(json.utf8).write(to: target, options: .atomic)
                present(UIDocumentPickerViewController(forExporting: [target], asCopy: true), animated: true)
            } catch { web.evaluateJavaScript("alert('存档导出失败')") }
        default: break
        }
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { loadGame() }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = navigationAction.request.url
        let local = url?.absoluteString == "about:blank" || url == home
        decisionHandler(local && navigationAction.navigationType == .other ? .allow : .cancel)
    }
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        guard presentedViewController == nil else { completionHandler(); return }
        let alert = UIAlertController(title: "团团星球", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "知道了", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }
}

final class MessageBridge: NSObject, WKScriptMessageHandler {
    weak var owner: GameController?
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let event = message.body as? [String:Any] else { return }
        owner?.receive(event)
    }
}
