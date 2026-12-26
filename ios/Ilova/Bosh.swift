import UIKit
import WebKit

/// Yagona oyna: sahifalar ilova ichidan ochiladi, tashqi havolalar oʻz ilovasiga ketadi.
final class Bosh: UIViewController, WKNavigationDelegate, WKUIDelegate {
    var boshYol = ""
    private(set) var veb: WKWebView!
    private let ustki = UIView()
    private var yorugUst = false
    private var tayyor = false
    private lazy var koprik = Koprik(self)

    override var preferredStatusBarStyle: UIStatusBarStyle { yorugUst ? .darkContent : .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        let qizil = UIColor(named: "Parda") ?? .black
        view.backgroundColor = qizil
        ustki.backgroundColor = qizil

        let s = WKWebViewConfiguration()
        s.setURLSchemeHandler(Manba(), forURLScheme: Manba.sxema)
        s.allowsInlineMediaPlayback = true
        s.mediaTypesRequiringUserActionForPlayback = []
        s.userContentController.addUserScript(WKUserScript(source: Koprik.kod, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        s.userContentController.add(koprik, name: "yx")
        veb = WKWebView(frame: .zero, configuration: s)
        veb.navigationDelegate = self
        veb.uiDelegate = self
        veb.isOpaque = false
        veb.backgroundColor = qizil
        veb.scrollView.backgroundColor = qizil
        veb.scrollView.contentInsetAdjustmentBehavior = .never
        veb.allowsBackForwardNavigationGestures = true
        veb.allowsLinkPreview = false
        #if DEBUG
        if #available(iOS 16.4, *) { veb.isInspectable = true }
        #endif

        for v in [veb!, ustki] {
            v.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(v)
        }
        NSLayoutConstraint.activate([
            ustki.topAnchor.constraint(equalTo: view.topAnchor),
            ustki.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            ustki.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            ustki.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            veb.topAnchor.constraint(equalTo: ustki.bottomAnchor),
            veb.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            veb.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor),
            veb.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        ])
        veb.load(URLRequest(url: URL(string: Manba.boshi + Bosh.belgi(boshYol))!))
    }

    /// Faqat ilovaning oʻz boʻlimlariga oʻxshagan yoʻl qabul qilinadi
    static func belgi(_ y: String) -> String {
        y.range(of: "^[a-z]{2,12}(/[a-z0-9]{1,12})?$", options: .regularExpression) == nil ? "" : "#/" + y
    }

    func ochilsin(_ y: String) {
        let b = Bosh.belgi(y)
        guard !b.isEmpty else { return }
        guard tayyor else { boshYol = y; return }
        veb.evaluateJavaScript("location.hash='\(b)'")
    }

    func rang(_ ust: String, _ past: String) {
        guard let u = UIColor(hex: ust), let p = UIColor(hex: past) else { return }
        ustki.backgroundColor = u
        view.backgroundColor = p
        veb.backgroundColor = p
        veb.scrollView.backgroundColor = p
        yorugUst = u.yorug
        setNeedsStatusBarAppearanceUpdate()
    }

    private func tashqariga(_ u: URL) {
        guard ["https", "http", "tg", "tel", "mailto", "maps"].contains(u.scheme?.lowercased() ?? "") else { return }
        UIApplication.shared.open(u)
    }

    // MARK: WKNavigationDelegate
    func webView(_ webView: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if Manba.bizniki(a.request.url) { return decisionHandler(.allow) }
        decisionHandler(.cancel)
        if let u = a.request.url, a.navigationType == .linkActivated { tashqariga(u) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        let kechikkan = !tayyor && !boshYol.isEmpty
        tayyor = true
        if kechikkan { ochilsin(boshYol) }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        tayyor = false
        webView.load(URLRequest(url: URL(string: Manba.boshi)!))
    }

    // MARK: WKUIDelegate
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url { tashqariga(u) }
        return nil
    }

    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(origin.protocol == Manba.sxema && type == .microphone ? .grant : .deny)
    }
}

extension UIColor {
    convenience init?(hex: String) {
        guard hex.count == 7, hex.hasPrefix("#"), let n = Int(hex.dropFirst(), radix: 16) else { return nil }
        self.init(red: CGFloat(n >> 16) / 255, green: CGFloat(n >> 8 & 255) / 255, blue: CGFloat(n & 255) / 255, alpha: 1)
    }

    var yorug: Bool {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0
        getRed(&r, green: &g, blue: &b, alpha: nil)
        return 0.299 * r + 0.587 * g + 0.114 * b > 0.59
    }
}
