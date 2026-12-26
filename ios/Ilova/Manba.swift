import Foundation
import WebKit

/// Sahifa fayllarini ilova ichidan beradi. Internetga chiqmaydi, topilmasa 404.
final class Manba: NSObject, WKURLSchemeHandler {
    static let sxema = "yxilova"
    static let xost = "xor"
    static let boshi = "\(sxema)://\(xost)/ilova/index.html"

    private static let tur: [String: String] = [
        "html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8",
        "json": "application/json; charset=utf-8", "png": "image/png", "jpg": "image/jpeg", "webp": "image/webp",
        "svg": "image/svg+xml", "woff2": "font/woff2", "mp3": "audio/mpeg",
    ]

    static func bizniki(_ u: URL?) -> Bool { u?.scheme == sxema && u?.host == xost }

    static func fayl(_ u: URL, ildiz: URL = Bundle.main.bundleURL.appendingPathComponent("assets")) -> URL? {
        var y = u.path
        if y.isEmpty || y.hasSuffix("/") { y += "index.html" }
        guard !y.contains("..") else { return nil }
        let f = ildiz.appendingPathComponent(y)
        return FileManager.default.fileExists(atPath: f.path) ? f : nil
    }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let u = task.request.url else { return }
        let f = Manba.fayl(u)
        let m = f.flatMap { try? Data(contentsOf: $0) }
        let bosh = ["Content-Type": f.flatMap { Manba.tur[$0.pathExtension] } ?? "application/octet-stream",
                    "Content-Length": String(m?.count ?? 0), "Cache-Control": "no-store"]
        task.didReceive(HTTPURLResponse(url: u, statusCode: m == nil ? 404 : 200, httpVersion: "HTTP/1.1", headerFields: bosh)!)
        task.didReceive(m ?? Data())
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
