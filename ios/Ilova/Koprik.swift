import EventKit
import EventKitUI
import UIKit
import UserNotifications
import WebKit

/// Sahifadagi window.YXKoprik: Android ilovadagi bilan bir xil nomlar.
final class Koprik: NSObject, WKScriptMessageHandler, EKEventEditViewDelegate {
    private weak var b: Bosh?
    private let taqvim = EKEventStore()

    init(_ b: Bosh) { self.b = b }

    static var kod: String {
        let v = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? ""
        return """
        window.YXKoprik=(()=>{const y=n=>(...a)=>{window.webkit.messageHandlers.yx.postMessage([n,...a])};
        const k={tur:()=>'ios',versiya:()=>'\(v)'};
        for(const n of ['tebran','ekran','rang','ulash','kalendar','eslatma','fayl'])k[n]=y(n);return Object.freeze(k)})();
        """
    }

    func userContentController(_ c: WKUserContentController, didReceive x: WKScriptMessage) {
        guard x.frameInfo.isMainFrame, x.frameInfo.securityOrigin.protocol == Manba.sxema,
              let a = x.body as? [Any], let nom = a.first as? String else { return }
        let s = a.dropFirst().map { $0 as? String ?? "" }
        switch (nom, a.count) {
        case ("tebran", 2): tebran((a[1] as? NSNumber)?.intValue ?? 10)
        case ("ekran", 2): UIApplication.shared.isIdleTimerDisabled = (a[1] as? NSNumber)?.boolValue ?? false
        case ("rang", 3): b?.rang(s[0], s[1])
        case ("ulash", 2): ulash([s[0]])
        case ("kalendar", 6): kalendar(s[0], s[1], s[2], s[3], s[4])
        case ("eslatma", 2): eslatma(s[0])
        case ("fayl", 4): fayl(s[0], s[2])
        default: break
        }
    }

    private func tebran(_ ms: Int) {
        if ms >= 30 { UINotificationFeedbackGenerator().notificationOccurred(.success) }
        else { UIImpactFeedbackGenerator(style: ms >= 18 ? .medium : .light).impactOccurred() }
    }

    private func ulash(_ n: [Any]) {
        guard let b, b.presentedViewController == nil else { return }
        let o = UIActivityViewController(activityItems: n, applicationActivities: nil)
        o.popoverPresentationController?.sourceView = b.view
        o.popoverPresentationController?.sourceRect = CGRect(x: b.view.bounds.midX, y: b.view.bounds.maxY - 60, width: 1, height: 1)
        b.present(o, animated: true)
    }

    private func fayl(_ nom: String, _ base64: String) {
        let toza = nom.replacingOccurrences(of: "[^A-Za-z0-9._-]", with: "_", options: .regularExpression)
        let p = FileManager.default.temporaryDirectory.appendingPathComponent("ulashish", isDirectory: true)
        try? FileManager.default.removeItem(at: p)
        guard let m = Data(base64Encoded: base64), !m.isEmpty,
              (try? FileManager.default.createDirectory(at: p, withIntermediateDirectories: true)) != nil,
              (try? m.write(to: p.appendingPathComponent(toza))) != nil
        else { return ayt("Faylni tayyorlab boʻlmadi", "Telefonda joy borligini tekshiring.") }
        ulash([p.appendingPathComponent(toza)])
    }

    private func kalendar(_ nomi: String, _ boshi: String, _ oxiri: String, _ joy: String, _ izoh: String) {
        guard let t1 = Double(boshi), let t2 = Double(oxiri) else { return ayt("Konsert vaqti notoʻgʻri yozilgan", "") }
        let ochish = { [weak self] in
            guard let self, let b = self.b, b.presentedViewController == nil else { return }
            let e = EKEvent(eventStore: self.taqvim)
            e.title = nomi
            e.startDate = Date(timeIntervalSince1970: t1 / 1000)
            e.endDate = Date(timeIntervalSince1970: t2 / 1000)
            e.location = joy
            e.notes = izoh
            let o = EKEventEditViewController()
            o.eventStore = self.taqvim
            o.event = e
            o.editViewDelegate = self
            b.present(o, animated: true)
        }
        if #available(iOS 17.0, *) { return ochish() }
        taqvim.requestAccess(to: .event) { ha, _ in
            DispatchQueue.main.async {
                if ha { ochish() } else { self.ayt("Kalendarga ruxsat yoʻq", "Sozlamalarda Yoshlar Xori uchun kalendar ruxsatini yoqing.", sozlama: true) }
            }
        }
    }

    func eventEditViewController(_ controller: EKEventEditViewController, didCompleteWith action: EKEventEditViewAction) {
        controller.dismiss(animated: true)
    }

    /// "19:30" -> soat va daqiqa
    static func vaqt(_ s: String) -> DateComponents? {
        guard s.range(of: "^([01][0-9]|2[0-3]):[0-5][0-9]$", options: .regularExpression) != nil else { return nil }
        let q = s.split(separator: ":").compactMap { Int($0) }
        return DateComponents(hour: q[0], minute: q[1])
    }

    private func eslatma(_ s: String) {
        let m = UNUserNotificationCenter.current()
        m.removePendingNotificationRequests(withIdentifiers: ["mashq"])
        guard let v = Koprik.vaqt(s) else { return }
        m.requestAuthorization(options: [.alert, .sound]) { ha, _ in
            guard ha else {
                return DispatchQueue.main.async { self.ayt("Bildirishnomaga ruxsat yoʻq", "Eslatma chiqishi uchun Sozlamalarda bildirishnomani yoqing.", sozlama: true) }
            }
            let x = UNMutableNotificationContent()
            x.title = "Bugungi mashq vaqti"
            x.body = "Nafas, ovoz qizdirish va quloq mashqi sizni kutyapti."
            x.sound = .default
            m.add(UNNotificationRequest(identifier: "mashq", content: x, trigger: UNCalendarNotificationTrigger(dateMatching: v, repeats: true)))
        }
    }

    private func ayt(_ t: String, _ m: String, sozlama: Bool = false) {
        guard let b, b.presentedViewController == nil else { return }
        let o = UIAlertController(title: t, message: m, preferredStyle: .alert)
        o.addAction(UIAlertAction(title: "Yopish", style: .cancel))
        if sozlama {
            o.addAction(UIAlertAction(title: "Sozlamalar", style: .default) { _ in
                if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
            })
        }
        b.present(o, animated: true)
    }
}
