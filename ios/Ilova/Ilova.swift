import UIKit
import UserNotifications

@main
final class Ilova: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.banner, .sound])
    }
}

final class Sahna: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private let bosh = Bosh()

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let s = scene as? UIWindowScene else { return }
        var yol = options.shortcutItem?.type ?? options.urlContexts.first.map { Sahna.yol($0.url) } ?? ""
        #if DEBUG
        yol = UserDefaults.standard.string(forKey: "yol") ?? yol
        #endif
        bosh.boshYol = yol
        let w = UIWindow(windowScene: s)
        w.tintColor = UIColor(named: "Qizil")
        w.rootViewController = bosh
        w.makeKeyAndVisible()
        window = w
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        if let u = URLContexts.first?.url { bosh.ochilsin(Sahna.yol(u)) }
    }

    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {
        bosh.ochilsin(shortcutItem.type)
        completionHandler(true)
    }

    /// yoshlarxori://mashq/pianino -> "mashq/pianino"
    static func yol(_ u: URL) -> String {
        (u.host ?? "") + u.path
    }
}
